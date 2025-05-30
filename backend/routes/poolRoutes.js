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
import Pool from '../models/Pool.js';
import { mapPoolForFrontend, convertPlatform, convertMetric } from '../utils/platformUtils.js';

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

export default router; 