import { Router } from 'express';

import { authenticateToken, requireAdmin } from '../middleware/auth';
import { userController } from '../controller/usercontroller';

const router = Router();

// Public routes
router.post('/register', userController.register);
router.post('/login', userController.login);

// Protected routes (require authentication)
router.use(authenticateToken);

// User profile (accessible to all authenticated users)
router.get('/profile', userController.getProfile);

// User details by ID (Admin can see any user, Staff can see only their own)
router.get('/:userId', userController.getUserDetails);

// Admin only routes
router.get('/search/name', requireAdmin, userController.searchUsersByName);
router.get('/search/combined', requireAdmin, userController.combinedSearchAndFilter);
router.get('/', requireAdmin, userController.listUsers);

export { router as userRoutes };