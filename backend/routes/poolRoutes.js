import express from 'express';
import {
    createPool,
    getPools,
    getPoolById,
    placeBet,
    getUserBets,
    endPool,
    getPoolStats,
    deleteAllPools,
    clearLocalStorage,
    checkUrlAvailability
} from '../controllers/poolController.js';

const router = express.Router();

// Pool routes
router.post('/pools/check-url', checkUrlAvailability);
router.post('/pools', createPool);
router.get('/pools', getPools);
router.get('/pools/:id', getPoolById);
router.post('/pools/:id/bet', placeBet);
router.get('/users/:userId/bets', getUserBets);
router.post('/pools/:id/end', endPool);
router.get('/stats', getPoolStats);
router.delete('/pools', deleteAllPools);
router.post('/clear-storage', clearLocalStorage);

export default router; 