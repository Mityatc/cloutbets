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
    checkUrlAvailability,
    getTwitterMetrics
} from '../controllers/poolController.js';
import Pool from '../models/Pool.js';
import { mapPoolForFrontend, convertPlatform, convertMetric } from '../utils/platformUtils.js';
import Bet from '../models/Bet.js';
import HeartTransaction from '../models/HeartTransaction.js';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

const router = express.Router();

// Pool routes
router.post('/pools/check-url', checkUrlAvailability);
// router.post('/pools', createPool); // Commented out to prevent duplicate route conflict
router.get('/pools', getPools);
router.get('/pools/:id', getPoolById);
router.post('/pools/:id/bet', placeBet);
router.get('/users/:userId/bets', getUserBets);
router.post('/pools/:id/end', endPool);
router.get('/stats', getPoolStats);
router.delete('/pools', deleteAllPools);
router.post('/clear-storage', clearLocalStorage);

// Check for active pools
router.post('/pools/check', async (req, res) => {
    try {
        const { postUrl } = req.body;

        const activePool = await Pool.findOne({
            postUrl,
            status: 'active',
            endTime: { $gt: new Date() }
        });

        res.json({
            hasActivePool: !!activePool,
            activePool
        });
    } catch (error) {
        console.error('Error checking pool:', error);
        res.status(500).json({ error: 'Failed to check pool status' });
    }
});

// Create new pool
router.post('/pools', async (req, res) => {
    try {
        console.log('Received pool creation request:', req.body);

        // Check for active pools first
        const existingPool = await Pool.findOne({
            postUrl: req.body.postUrl,
            status: 'active',
            endTime: { $gt: new Date() }
        });

        if (existingPool) {
            return res.status(400).json({
                error: 'An active pool already exists for this content',
                existingPool
            });
        }

        // Map frontend field names to backend field names
        const poolData = {
            postUrl: req.body.postUrl,
            platform: convertPlatform(req.body.platform), // Convert {Twitter: {}} to 'twitter'
            metricType: convertMetric(req.body.metricType), // Convert {Likes: {}} to 'likes'
            targetValue: parseInt(req.body.targetValue),
            endTime: new Date(req.body.endTime * 1000), // Convert Unix timestamp to Date
            creatorWallet: req.body.creatorWallet,
            title: req.body.title,
            description: req.body.description,
            initialBet: req.body.initialBet,
            favorAmount: 0,
            againstAmount: 0,
            status: 'active',
            createdAt: new Date()
        };

        // Initialize bet amounts if there's an initial bet
        if (req.body.initialBet && req.body.initialBet.amount > 0) {
            // Convert SOL to lamports for storage (1 SOL = 1,000,000,000 lamports)
            const amountInLamports = req.body.initialBet.amount * 1000000000;

            if (req.body.initialBet.side === 'favor') {
                poolData.favorAmount = amountInLamports;
            } else {
                poolData.againstAmount = amountInLamports;
            }

            console.log('Initial bet processed:', {
                side: req.body.initialBet.side,
                amountSOL: req.body.initialBet.amount,
                amountLamports: amountInLamports,
                favorAmount: poolData.favorAmount,
                againstAmount: poolData.againstAmount
            });
        }

        // Log the mapped data
        console.log('Mapped pool data:', poolData);

        // Create new pool
        const pool = new Pool(poolData);

        // Add debugging before save
        console.log('Pre-save document:', pool.toObject());

        // Log validation state
        const validationError = pool.validateSync();
        if (validationError) {
            console.error('Validation failed:', {
                errors: Object.keys(validationError.errors).map(key => ({
                    field: key,
                    message: validationError.errors[key].message,
                    value: validationError.errors[key].value
                }))
            });
            return res.status(400).json({
                error: 'Validation failed',
                details: Object.keys(validationError.errors).reduce((acc, key) => {
                    acc[key] = validationError.errors[key].message;
                    return acc;
                }, {})
            });
        }

        // Add a pre-save hook to debug what's being saved
        pool.schema.pre('save', function (next) {
            console.log('Post-modification document:', this.toObject());
            next();
        });

        // Save the pool
        await pool.save();
        console.log('Pool created successfully:', pool);

        // Log what was actually saved to database
        const savedPool = await Pool.findById(pool._id);
        console.log('Pool retrieved from database:', savedPool.toObject());

        // Map backend field names to frontend expected field names using utility function
        const responsePool = mapPoolForFrontend(pool);

        res.status(201).json(responsePool);
    } catch (error) {
        console.error('Error creating pool:', error);

        // Handle different types of errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: 'Validation failed',
                details: Object.keys(error.errors).reduce((acc, key) => {
                    acc[key] = error.errors[key].message;
                    return acc;
                }, {})
            });
        }

        res.status(500).json({
            error: 'Failed to create pool',
            message: error.message
        });
    }
});

// Update pool status
router.patch('/pools/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, transactionSignature } = req.body;

        const updateData = {};
        if (status) updateData.status = status;
        if (transactionSignature) updateData.transactionSignature = transactionSignature;

        const pool = await Pool.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        res.json(pool);
    } catch (error) {
        console.error('Error updating pool:', error);
        res.status(500).json({ error: 'Failed to update pool' });
    }
});

// Get pool by URL
router.get('/pools/url/:postUrl', async (req, res) => {
    try {
        const { postUrl } = req.params;

        const pool = await Pool.findOne({
            postUrl: decodeURIComponent(postUrl),
            status: 'active'
        });

        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        // Map backend field names to frontend expected field names using utility function
        const responsePool = mapPoolForFrontend(pool);

        res.json(responsePool);
    } catch (error) {
        console.error('Error fetching pool:', error);
        res.status(500).json({ error: 'Failed to fetch pool' });
    }
});

// Get all pools with optional filters
router.get('/pools', async (req, res) => {
    try {
        const filters = {};
        if (req.query.status) filters.status = req.query.status;
        if (req.query.creatorWallet) filters.creatorWallet = req.query.creatorWallet;

        const pools = await Pool.find(filters)
            .sort({ createdAt: -1 });

        // Map backend field names to frontend expected field names using utility function
        const mappedPools = pools.map(pool => mapPoolForFrontend(pool));

        res.json(mappedPools);
    } catch (error) {
        console.error('Error fetching pools:', error);
        res.status(500).json({ error: 'Failed to fetch pools' });
    }
});

// Get user's winnings and betting history
router.get('/users/:userWallet/winnings', async (req, res) => {
    try {
        const { userWallet } = req.params;

        // Get all bets for this user
        const userBets = await Bet.find({ user: userWallet })
            .populate('poolId')
            .sort({ createdAt: -1 });

        // Calculate total winnings
        const wonBets = userBets.filter(bet => bet.status === 'won');
        const totalWinnings = wonBets.reduce((sum, bet) => sum + (bet.payout || 0), 0);
        const totalBetAmount = userBets.reduce((sum, bet) => sum + bet.amount, 0);

        // Get pending winnings (won but not yet distributed - should be rare with auto-distribution)
        const pendingBets = userBets.filter(bet => bet.status === 'won' && !bet.payoutClaimedAt);
        const pendingWinnings = pendingBets.reduce((sum, bet) => sum + (bet.payout || 0), 0);

        res.json({
            userWallet,
            summary: {
                totalBets: userBets.length,
                totalBetAmount: totalBetAmount / LAMPORTS_PER_SOL,
                totalWinnings: totalWinnings / LAMPORTS_PER_SOL,
                pendingWinnings: pendingWinnings / LAMPORTS_PER_SOL,
                netProfit: (totalWinnings - totalBetAmount) / LAMPORTS_PER_SOL,
                winRate: userBets.length > 0 ? (wonBets.length / userBets.length * 100).toFixed(1) : 0
            },
            bets: userBets.map(bet => ({
                _id: bet._id,
                poolId: bet.poolId._id,
                poolTitle: bet.poolId.title,
                amount: bet.amount / LAMPORTS_PER_SOL,
                position: bet.position,
                status: bet.status,
                payout: bet.payout ? bet.payout / LAMPORTS_PER_SOL : null,
                profit: bet.payout ? (bet.payout - bet.amount) / LAMPORTS_PER_SOL : bet.status === 'lost' ? -(bet.amount / LAMPORTS_PER_SOL) : null,
                transactionSignature: bet.transactionSignature,
                payoutTransactionSignature: bet.payoutTransactionSignature,
                createdAt: bet.createdAt,
                payoutClaimedAt: bet.payoutClaimedAt
            }))
        });

    } catch (error) {
        console.error('Error fetching user winnings:', error);
        res.status(500).json({ error: 'Failed to fetch user winnings' });
    }
});

// Heart a music platform pool (Spotify/Apple Music)
router.post('/pools/:id/heart', async (req, res) => {
    try {
        const { id } = req.params;
        const { user, transactionSignature } = req.body;

        if (!user || !transactionSignature) {
            return res.status(400).json({
                error: 'User wallet and transaction signature are required'
            });
        }

        // Get the pool
        const pool = await Pool.findById(id);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        // Verify it's a music platform
        if (pool.platform !== 'spotify' && pool.platform !== 'apple') {
            return res.status(400).json({
                error: 'Hearts are only supported for Spotify and Apple Music pools'
            });
        }

        // Verify pool is active
        if (pool.status !== 'active') {
            return res.status(400).json({ error: 'Pool is not active' });
        }

        // Check if user already hearted this pool
        const existingHeart = await HeartTransaction.findOne({ poolId: id, user });
        if (existingHeart) {
            return res.status(400).json({
                error: 'You have already hearted this pool',
                heartedAt: existingHeart.heartedAt
            });
        }

        // Create heart transaction
        const heartTransaction = new HeartTransaction({
            poolId: id,
            user,
            platform: pool.platform,
            transactionSignature
        });

        await heartTransaction.save();

        // Get updated heart count
        const heartCount = await HeartTransaction.countDocuments({ poolId: id });

        console.log(`❤️ User ${user.substring(0, 8)}... hearted ${pool.platform} pool. Total hearts: ${heartCount}`);

        res.json({
            success: true,
            heartCount,
            heartedAt: heartTransaction.heartedAt,
            message: `Successfully hearted ${pool.platform} track!`
        });

    } catch (error) {
        if (error.code === 11000) {
            // Duplicate key error (user already hearted)
            return res.status(400).json({
                error: 'You have already hearted this pool'
            });
        }

        console.error('Error processing heart:', error);
        res.status(500).json({ error: 'Failed to process heart' });
    }
});

// Get heart count for a music platform pool
router.get('/pools/:id/hearts', async (req, res) => {
    try {
        const { id } = req.params;

        const pool = await Pool.findById(id);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        if (pool.platform !== 'spotify' && pool.platform !== 'apple') {
            return res.status(400).json({
                error: 'Hearts are only supported for Spotify and Apple Music pools'
            });
        }

        const heartCount = await HeartTransaction.countDocuments({ poolId: id });
        const userHearts = await HeartTransaction.find({ poolId: id })
            .select('user heartedAt')
            .sort({ heartedAt: -1 })
            .limit(10); // Latest 10 hearts

        res.json({
            poolId: id,
            platform: pool.platform,
            heartCount,
            recentHearts: userHearts,
            progress: pool.targetValue > 0 ? (heartCount / pool.targetValue * 100).toFixed(1) : 0
        });

    } catch (error) {
        console.error('Error fetching heart count:', error);
        res.status(500).json({ error: 'Failed to fetch heart count' });
    }
});

// Check if user has hearted a pool
router.get('/pools/:id/hearts/:userWallet', async (req, res) => {
    try {
        const { id, userWallet } = req.params;

        const heartTransaction = await HeartTransaction.findOne({
            poolId: id,
            user: userWallet
        });

        res.json({
            hasHearted: !!heartTransaction,
            heartedAt: heartTransaction?.heartedAt || null,
            transactionSignature: heartTransaction?.transactionSignature || null
        });

    } catch (error) {
        console.error('Error checking heart status:', error);
        res.status(500).json({ error: 'Failed to check heart status' });
    }
});

// Twitter metrics route
router.get('/twitter/:tweetId/:metricType', getTwitterMetrics);

export default router; 