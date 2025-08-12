import { Response } from 'express';
import { ObjectId } from 'mongodb';
import { AppDataSource } from '../config/database';

import { AuthRequest, generateToken } from '../middleware/auth';
import { asyncHandler, CustomError } from '../middleware/errorhandler';
import { loginSchema, registerSchema, userListSchema, nameSearchSchema } from '../validation/uservalidation';
import { User, UserRole } from '../entities/user';



class UserController {
  private userRepository = AppDataSource.getMongoRepository(User);

  register = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    // Validate input
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const { name, email, password, role, phone, city, country } = value;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email }
    });

    if (existingUser) {
      throw new CustomError('User with this email already exists', 409);
    }

    // Create new user
    const user = new User();
    user.name = name;
    user.email = email;
    user.password = password; // Will be hashed by @BeforeInsert
    user.role = role;
    user.phone = phone;
    user.city = city;
    user.country = country;

    await this.userRepository.save(user);

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        token
      }
    });
  });

  login = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    // Validate input
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const { email, password } = value;

    // Find user by email
    const user = await this.userRepository.findOne({
      where: { email }
    });

    if (!user) {
      throw new CustomError('Invalid email or password', 401);
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new CustomError('Invalid email or password', 401);
    }

    // Generate token
    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });
  });
  listUsers = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    // Validate query parameters
    const { error, value } = userListSchema.validate(req.query);

    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const { search, country, city, role, page, limit } = value;
    const skip = (page - 1) * limit;

    // Build simple query conditions that work with TypeORM MongoDB
    const whereConditions: any = {};
    
    // Add filter conditions
    if (country && country.trim()) {
      whereConditions.country = { $regex: country.trim(), $options: 'i' };
    }
    
    if (city && city.trim()) {
      whereConditions.city = { $regex: city.trim(), $options: 'i' };
    }
    
    if (role && role.trim()) {
      whereConditions.role = role.trim();
    }
    
    // Handle search separately to avoid complex $and/$or operations
    let users: User[] = [];
    let total = 0;
    
    if (search && search.trim()) {
      const searchTerm = search.trim();
      
      // Search in each field separately and combine results
      const searchQueries = [
        { name: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { email: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { phone: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { city: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { country: { $regex: searchTerm, $options: 'i' }, ...whereConditions }
      ];
      
      // Get results from each search query
      const searchResults = await Promise.all(
        searchQueries.map(query => 
          this.userRepository.find({
            where: query,
            skip,
            take: limit,
            order: { createdAt: -1 }
          })
        )
      );
      
      // Combine and deduplicate results
      const allUsers = searchResults.flat();
      const uniqueUsers = allUsers.filter((user, index, self) => 
        index === self.findIndex(u => u.id.toString() === user.id.toString())
      );
      
      users = uniqueUsers.slice(0, limit);
      
      // Count total unique results
      const countResults = await Promise.all(
        searchQueries.map(query => this.userRepository.count({ where: query }))
      );
      total = countResults.reduce((sum, count) => sum + count, 0);
      
    } else {
      // No search term, just use filters
      const query = Object.keys(whereConditions).length > 0 ? whereConditions : {};
      
      [users, total] = await Promise.all([
        this.userRepository.find({
          where: query,
          skip,
          take: limit,
          order: { createdAt: -1 }
        }),
        this.userRepository.count({ where: query })
      ]);
    }

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: {
        users: users.map(user => user.toJSON()),
        filters: {
          search: search || null,
          country: country || null,
          city: city || null,
          role: role || null
        },
        pagination: {
          currentPage: page,
          totalPages,
          totalUsers: total,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          limit
        }
      }
    });
  });
  combinedSearchAndFilter = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    const { error, value } = userListSchema.validate(req.query);
  
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }
  
    const { search, country, city, role, page = 1, limit = 10 } = value;
    const skip = (page - 1) * limit;
  
    // Build simple query conditions that work with TypeORM MongoDB
    const whereConditions: any = {};
    
    // Add filter conditions
    if (country && country.trim()) {
      whereConditions.country = { $regex: country.trim(), $options: 'i' };
    }
    
    if (city && city.trim()) {
      whereConditions.city = { $regex: city.trim(), $options: 'i' };
    }
    
    if (role && role.trim()) {
      whereConditions.role = role.trim();
    }
    
    // Handle search separately to avoid complex $and/$or operations
    let users: User[] = [];
    let total = 0;
    
    if (search && search.trim()) {
      const searchTerm = search.trim();
      
      // Search in each field separately and combine results
      const searchQueries = [
        { name: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { email: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { phone: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { city: { $regex: searchTerm, $options: 'i' }, ...whereConditions },
        { country: { $regex: searchTerm, $options: 'i' }, ...whereConditions }
      ];
      
      // Get results from each search query
      const searchResults = await Promise.all(
        searchQueries.map(query => 
          this.userRepository.find({
            where: query,
            skip,
            take: limit,
            order: { createdAt: -1 }
          })
        )
      );
      
      // Combine and deduplicate results
      const allUsers = searchResults.flat();
      const uniqueUsers = allUsers.filter((user, index, self) => 
        index === self.findIndex(u => u.id.toString() === user.id.toString())
      );
      
      users = uniqueUsers.slice(0, limit);
      
      // Count total unique results
      const countResults = await Promise.all(
        searchQueries.map(query => this.userRepository.count({ where: query }))
      );
      total = countResults.reduce((sum, count) => sum + count, 0);
      
    } else {
      // No search term, just use filters
      const query = Object.keys(whereConditions).length > 0 ? whereConditions : {};
      
      [users, total] = await Promise.all([
        this.userRepository.find({
          where: query,
          skip,
          take: limit,
          order: { createdAt: -1 }
        }),
        this.userRepository.count({ where: query })
      ]);
    }

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Combined search and filter results',
      data: {
        users: users.map(user => user.toJSON()),
        searchAndFilters: { search, country, city, role },
        pagination: {
          currentPage: page,
          totalPages,
          totalUsers: total,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          limit
        },
        queryInfo: {
          searchProvided: !!(search && search.trim()),
          filtersProvided: !!(country || city || role),
          totalFilters: [country, city, role].filter(Boolean).length
        }
      }
    });
  });
  searchUsersByName = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    // Validate query parameters
    const { error, value } = nameSearchSchema.validate(req.query);
    
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const { name, page, limit } = value;
    const skip = (page - 1) * limit;

    // Build query for name search only
    const query = {
      name: { $regex: name.trim(), $options: 'i' }
    };

    // Get users with pagination
    const [users, total] = await Promise.all([
      this.userRepository.find({
        where: query,
        skip,
        take: limit,
        order: { createdAt: -1 }
      }),
      this.userRepository.count({ where: query })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Users found by name search',
      data: {
        users: users.map(user => user.toJSON()),
        searchTerm: name,
        pagination: {
          currentPage: page,
          totalPages,
          totalUsers: total,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });
  });

  getUserDetails = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    const { userId } = req.params;
    const currentUser = req.user!;

    // Validate ObjectId
    if (!ObjectId.isValid(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    // Find the requested user
    const user = await this.userRepository.findOne({
      where: { _id: new ObjectId(userId) }
    });

    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Check permissions
    // Admin can see any user's details
    // Staff can only see their own details
    if (currentUser.role !== UserRole.ADMIN && currentUser.id.toString() !== userId) {
      throw new CustomError('You can only view your own details', 403);
    }

    res.status(200).json({
      success: true,
      message: 'User details retrieved successfully',
      data: {
        user: user.toJSON()
      }
    });
  });

  getProfile = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    const user = req.user!;

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: user.toJSON()
      }
    });
  });
}

export const userController = new UserController();