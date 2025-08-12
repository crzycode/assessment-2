import request from 'supertest';
import app from '../app';
import { AppDataSource } from '../config/database';
import { User } from '../entities/user';

describe('User API Tests', () => {
  let adminToken: string;
  let staffToken: string;
  let adminUser: User;
  let staffUser: User;

  beforeAll(async () => {
    // Initialize test database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    // Clear existing test data
    const userRepository = AppDataSource.getMongoRepository(User);
    await userRepository.clear();
  });

  afterAll(async () => {
    // Clean up and close database connection
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

  describe('POST /api/users/register', () => {
    it('should register a new admin user', async () => {
      const userData = {
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'AdminPass123',
        role: 'Admin',
        phone: '+1234567890',
        city: 'San Francisco',
        country: 'USA'
      };

      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.role).toBe('Admin');
      expect(response.body.data.token).toBeDefined();

      adminToken = response.body.data.token;
      adminUser = response.body.data.user;
    });

    it('should register a new staff user', async () => {
      const userData = {
        name: 'Staff User',
        email: 'staff@test.com',
        password: 'StaffPass123',
        role: 'Staff',
        phone: '+1234567891',
        city: 'New York',
        country: 'USA'
      };

      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.role).toBe('Staff');

      staffToken = response.body.data.token;
      staffUser = response.body.data.user;
    });

    it('should return error for duplicate email', async () => {
      const userData = {
        name: 'Duplicate User',
        email: 'admin@test.com', // Same email as admin
        password: 'DuplicatePass123',
        role: 'Staff',
        phone: '+1234567892',
        city: 'Boston',
        country: 'USA'
      };

      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });

    it('should return validation error for invalid data', async () => {
      const userData = {
        name: 'A', // Too short
        email: 'invalid-email', // Invalid email
        password: '123', // Too short and no uppercase/lowercase
        role: 'InvalidRole', // Invalid role
        phone: 'invalid-phone', // Invalid phone
        city: '', // Empty city
        country: '' // Empty country
      };

      const response = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBeDefined();
    });
  });

  describe('POST /api/users/login', () => {
    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'admin@test.com',
        password: 'AdminPass123'
      };

      const response = await request(app)
        .post('/api/users/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });

    it('should return error for invalid credentials', async () => {
      const loginData = {
        email: 'admin@test.com',
        password: 'WrongPassword'
      };

      const response = await request(app)
        .post('/api/users/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid email or password');
    });

    it('should return error for non-existent user', async () => {
      const loginData = {
        email: 'nonexistent@test.com',
        password: 'SomePassword123'
      };

      const response = await request(app)
        .post('/api/users/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid email or password');
    });
  });

  describe('GET /api/users/profile', () => {
    it('should get user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('admin@test.com');
    });

    it('should return error without token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Access token is required');
    });

    it('should return error with invalid token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid token');
    });
  });

  describe('GET /api/users/:userId', () => {
    it('should allow admin to view any user details', async () => {
      const response = await request(app)
        .get(`/api/users/${staffUser.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('staff@test.com');
    });

    it('should allow staff to view own details', async () => {
      const response = await request(app)
        .get(`/api/users/${staffUser.id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('staff@test.com');
    });

    it('should not allow staff to view other user details', async () => {
      const response = await request(app)
        .get(`/api/users/${adminUser.id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('You can only view your own details');
    });

    it('should return error for invalid user ID', async () => {
      const response = await request(app)
        .get('/api/users/invalid-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid user ID');
    });
  });

  describe('GET /api/users (Admin only)', () => {
    it('should allow admin to get all users', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeInstanceOf(Array);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.users.length).toBeGreaterThan(0);
    });

    it('should allow admin to search users', async () => {
      const response = await request(app)
        .get('/api/users?search=admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeInstanceOf(Array);
      expect(response.body.data.users.some((user: any) => user.email.includes('admin'))).toBe(true);
    });

    it('should allow admin to filter users by country', async () => {
      const response = await request(app)
        .get('/api/users?country=USA')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeInstanceOf(Array);
      expect(response.body.data.users.every((user: any) => user.country === 'USA')).toBe(true);
    });

    it('should not allow staff to get all users', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Admin access required');
    });

    it('should handle pagination correctly', async () => {
      const response = await request(app)
        .get('/api/users?page=1&limit=1')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users.length).toBe(1);
      expect(response.body.data.pagination.currentPage).toBe(1);
      expect(response.body.data.pagination.totalUsers).toBeGreaterThanOrEqual(2);
    });
  });

  describe('GET /users - Combined Search and Filter', () => {
    it('should return users with search and country filter', async () => {
      const response = await request(app)
        .get('/users?search=john&country=USA&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.filters).toEqual({
        search: 'john',
        country: 'USA',
        city: null,
        role: null
      });
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should return users with search, country, and city filter', async () => {
      const response = await request(app)
        .get('/users?search=john&country=USA&city=New York&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.filters).toEqual({
        search: 'john',
        country: 'USA',
        city: 'New York',
        role: null
      });
    });

    it('should return users with search and role filter', async () => {
      const response = await request(app)
        .get('/users?search=john&role=Admin&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.filters).toEqual({
        search: 'john',
        country: null,
        city: null,
        role: 'Admin'
      });
    });

    it('should return users with all filters combined', async () => {
      const response = await request(app)
        .get('/users?search=john&country=USA&city=New York&role=Admin&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.filters).toEqual({
        search: 'john',
        country: 'USA',
        city: 'New York',
        role: 'Admin'
      });
    });

    it('should handle case-insensitive search and filters', async () => {
      const response = await request(app)
        .get('/users?search=JOHN&country=usa&city=new york&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.filters).toEqual({
        search: 'JOHN',
        country: 'usa',
        city: 'new york',
        role: null
      });
    });

    it('should handle empty search and filter parameters', async () => {
      const response = await request(app)
        .get('/users?search=&country=&city=&role=&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.filters).toEqual({
        search: null,
        country: null,
        city: null,
        role: null
      });
    });

    it('should validate invalid role parameter', async () => {
      const response = await request(app)
        .get('/users?role=InvalidRole&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Role must be either Admin or Staff');
    });

    it('should validate pagination parameters', async () => {
      const response = await request(app)
        .get('/users?page=0&limit=0')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should limit maximum results per page', async () => {
      const response = await request(app)
        .get('/users?limit=150')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Combined Search and Filter', () => {
    it('should search and filter users by search term and country', async () => {
      const response = await request(app)
        .get('/api/users/search/combined?search=john&country=USA&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Combined search and filter results');
      expect(response.body.data.users).toBeInstanceOf(Array);
      expect(response.body.data.searchAndFilters.search).toBe('john');
      expect(response.body.data.searchAndFilters.country).toBe('USA');
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.queryInfo.searchProvided).toBe(true);
      expect(response.body.data.queryInfo.filtersProvided).toBe(true);
    });

    it('should filter users by multiple criteria without search', async () => {
      const response = await request(app)
        .get('/api/users/search/combined?country=USA&city=New York&role=Staff&page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.searchAndFilters.country).toBe('USA');
      expect(response.body.data.searchAndFilters.city).toBe('New York');
      expect(response.body.data.searchAndFilters.role).toBe('Staff');
      expect(response.body.data.queryInfo.searchProvided).toBe(false);
      expect(response.body.data.queryInfo.filtersProvided).toBe(true);
    });

    it('should search across multiple fields with search term only', async () => {
      const response = await request(app)
        .get('/api/users/search/combined?search=john&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.searchAndFilters.search).toBe('john');
      expect(response.body.data.queryInfo.searchProvided).toBe(true);
      expect(response.body.data.queryInfo.filtersProvided).toBe(false);
    });

    it('should return all users when no search or filters provided', async () => {
      const response = await request(app)
        .get('/api/users/search/combined?page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.queryInfo.searchProvided).toBe(false);
      expect(response.body.data.queryInfo.filtersProvided).toBe(false);
    });

    it('should handle case-insensitive search and filters', async () => {
      const response = await request(app)
        .get('/api/users/search/combined?search=JOHN&country=usa&page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.searchAndFilters.search).toBe('JOHN');
      expect(response.body.data.searchAndFilters.country).toBe('usa');
    });

    it('should validate query parameters', async () => {
      const response = await request(app)
        .get('/api/users/search/combined?page=0&limit=200')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should require admin authentication', async () => {
      await request(app)
        .get('/api/users/search/combined?search=test&page=1&limit=5')
        .expect(401);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Server is running');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});