import express from 'express';
import {
    verifyAdmin,
    getAllUsers,
    getUserDetails,
    updateUserRole,
    getAllPools,
    getPoolDetails,
    updatePoolStatus,
    getPlatformStats,
    getRecentActivity
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require admin verification
router.use(verifyAdmin);

// User management routes
router.get('/users', getAllUsers);
router.get('/users/:walletAddress', getUserDetails);
router.patch('/users/:walletAddress/role', updateUserRole);

// Pool management routes
router.get('/pools', getAllPools);
router.get('/pools/:poolId', getPoolDetails);
router.patch('/pools/:poolId/status', updatePoolStatus);

// Analytics and stats routes
router.get('/stats', getPlatformStats);
router.get('/activity', getRecentActivity);

export default router;

