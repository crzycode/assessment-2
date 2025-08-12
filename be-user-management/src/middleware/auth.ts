import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/user';


export interface AuthRequest extends Request {
  user?: User;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export const generateToken = (user: User): string => {
    const payload: JWTPayload = {
      userId: user.id.toString(),
      email: user.email,
      role: user.role,
    };
  
    const secret: string = process.env.JWT_SECRET!;
    const expiresIn: any = process.env.JWT_EXPIRES_IN || '24h';
  
    return jwt.sign(payload, secret, { expiresIn });
  };

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

    if (!token) {
      res.status(401).json({ 
        success: false, 
        message: 'Access token is required' 
      });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    
    const userRepository = AppDataSource.getMongoRepository(User);
    const user = await userRepository.findOne({
      where: { _id: new ObjectId(decoded.userId) }
    });

    if (!user) {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid token - user not found' 
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    } else if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        message: 'Authentication error' 
      });
    }
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ 
      success: false, 
      message: 'Authentication required' 
    });
    return;
  }

  if (req.user.role !== UserRole.ADMIN) {
    res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
    return;
  }

  next();
};