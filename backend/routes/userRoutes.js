import express from 'express';
import {
    getUserProfile,
    updateUserProfile,
    getUserStats,
    getLeaderboard,
    getPlatformLeaderboard
} from '../controllers/userController.js';

const router = express.Router();

// User profile routes
router.get('/:walletAddress/profile', getUserProfile);
router.put('/:walletAddress/profile', updateUserProfile);

// User statistics routes
router.get('/:walletAddress/stats', getUserStats);

// Leaderboard routes
router.get('/leaderboard', getLeaderboard);
router.get('/leaderboard/:platform', getPlatformLeaderboard);

export default router; 