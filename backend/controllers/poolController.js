import Pool from '../models/Pool.js';
import Bet from '../models/Bet.js';
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { PROGRAM_ID, LOCAL_RPC_URL } from '../src/config/constants.js';
import { mapPoolForFrontend } from '../utils/platformUtils.js';

// Create a new pool
export const createPool = async (req, res) => {
    try {
        console.log('Received pool creation request:', req.body);

        const {
            title,
            description,
            platform,
            contentUrl,
            target,
            metric,
            endTime,
            creator,
            poolAddress,
            transactionSignature
        } = req.body;

        // Validate required fields
        if (!creator || !contentUrl || !platform || !metric || !target || !endTime) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['creator', 'contentUrl', 'platform', 'metric', 'target', 'endTime']
            });
        }

        // Validate platform
        const validPlatforms = ['twitter', 'youtube', 'reddit', 'spotify', 'apple-music'];
        if (!validPlatforms.includes(platform)) {
            return res.status(400).json({
                error: 'Invalid platform',
                validPlatforms
            });
        }

        // Validate metric
        const validMetrics = ['likes', 'views', 'comments', 'shares', 'plays'];
        if (!validMetrics.includes(metric)) {
            return res.status(400).json({
                error: 'Invalid metric',
                validMetrics
            });
        }

        const pool = new Pool({
            creator,
            title: title || 'Untitled Pool',
            description: description || '',
            platform,
            contentUrl,
            target: Number(target),
            metric,
            endTime: new Date(endTime),
            poolAddress,
            transactionSignature
        });

        await pool.save();
        console.log('Pool created successfully:', pool);
        res.status(201).json(pool);
    } catch (error) {
        console.error('Error creating pool:', error);
        res.status(500).json({
            error: 'Failed to create pool',
            message: error.message
        });
    }
};

// Get all pools
export const getPools = async (req, res) => {
    try {
        const { platform, status } = req.query;
        const query = {};

        if (platform) query.platform = platform;
        if (status) query.status = status;

        const pools = await Pool.find(query).sort({ createdAt: -1 });

        // Map backend field names to frontend expected field names using utility function
        const mappedPools = pools.map(mapPoolForFrontend);

        res.json(mappedPools);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get pool by ID
export const getPoolById = async (req, res) => {
    try {
        const pool = await Pool.findById(req.params.id);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        // Map backend field names to frontend expected field names using utility function
        const responsePool = mapPoolForFrontend(pool);

        res.json(responsePool);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Place a bet
export const placeBet = async (req, res) => {
    try {
        const poolId = req.params.id; // Get poolId from URL parameter
        const { user, amount, position, transactionSignature } = req.body;

        console.log('Placing bet:', { poolId, user, amount, position });

        const pool = await Pool.findById(poolId);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        if (pool.status !== 'active') {
            return res.status(400).json({ error: 'Pool is not active' });
        }

        const bet = new Bet({
            poolId,
            user,
            amount,
            position,
            transactionSignature
        });

        // Update pool amounts (amount is already in lamports from frontend)
        // Keep amounts in lamports for consistency with pool creation
        if (position === 'favor') {
            pool.favorAmount = (pool.favorAmount || 0) + amount;
        } else {
            pool.againstAmount = (pool.againstAmount || 0) + amount;
        }

        console.log('Updated pool amounts:', {
            position,
            betAmountLamports: amount,
            betAmountSOL: amount / LAMPORTS_PER_SOL,
            newFavorAmount: pool.favorAmount,
            newAgainstAmount: pool.againstAmount,
            newFavorSOL: pool.favorAmount / LAMPORTS_PER_SOL,
            newAgainstSOL: pool.againstAmount / LAMPORTS_PER_SOL
        });

        await Promise.all([bet.save(), pool.save()]);

        res.status(201).json(bet);
    } catch (error) {
        console.error('Error placing bet:', error);
        res.status(500).json({ error: error.message });
    }
};

// Get user's bets
export const getUserBets = async (req, res) => {
    try {
        const bets = await Bet.find({ user: req.params.userId })
            .populate('poolId')
            .sort({ createdAt: -1 });
        res.json(bets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// End pool and determine winner
export const endPool = async (req, res) => {
    try {
        const { poolId, finalMetric } = req.body;

        const pool = await Pool.findById(poolId);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        if (pool.status !== 'active') {
            return res.status(400).json({ error: 'Pool is already ended' });
        }

        const winner = finalMetric >= pool.target ? 'favor' : 'against';
        pool.status = 'ended';
        pool.winner = winner;

        // Update bet statuses
        await Bet.updateMany(
            { poolId, status: 'active' },
            { status: winner === 'favor' ? 'won' : 'lost' }
        );

        await pool.save();
        res.json(pool);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get pool statistics
export const getPoolStats = async (req, res) => {
    try {
        const stats = await Pool.aggregate([
            {
                $group: {
                    _id: '$platform',
                    totalPools: { $sum: 1 },
                    totalVolume: { $sum: { $add: ['$favorAmount', '$againstAmount'] } },
                    activePools: {
                        $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                    }
                }
            }
        ]);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete all pools and their bets
export const deleteAllPools = async (req, res) => {
    try {
        // Delete all bets first (to maintain referential integrity)
        await Bet.deleteMany({});

        // Then delete all pools
        await Pool.deleteMany({});

        res.json({
            message: 'All pools and bets have been deleted successfully',
            deletedPools: true,
            deletedBets: true
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Clear local storage data
export const clearLocalStorage = async (req, res) => {
    try {
        res.json({
            message: 'Local storage data cleared successfully',
            clearInstructions: {
                pools: 'localStorage.removeItem("pools")',
                bets: 'localStorage.removeItem("bets")',
                userData: 'localStorage.removeItem("userData")',
                clearAll: 'localStorage.clear()'
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Check URL availability
export const checkUrlAvailability = async (req, res) => {
    try {
        console.log('Checking URL availability:', req.body);
        const { contentUrl } = req.body;

        if (!contentUrl) {
            return res.status(400).json({
                error: 'Content URL is required'
            });
        }

        // Check if there's an active pool with this URL that hasn't ended
        const existingPool = await Pool.findOne({
            contentUrl,
            status: 'active',
            endTime: { $gt: new Date() } // Only consider pools that haven't reached their end time
        });

        // If no active pool found, check if there's an ended pool with this URL
        const endedPool = !existingPool ? await Pool.findOne({
            contentUrl,
            status: 'ended'
        }) : null;

        res.json({
            exists: !!(existingPool || endedPool),
            isActive: !!existingPool,
            pool: existingPool ? {
                id: existingPool._id,
                creator: existingPool.creator,
                endTime: existingPool.endTime,
                status: existingPool.status
            } : endedPool ? {
                id: endedPool._id,
                creator: endedPool.creator,
                endTime: endedPool.endTime,
                status: endedPool.status
            } : null
        });
    } catch (error) {
        console.error('Error checking URL availability:', error);
        res.status(500).json({
            error: 'Failed to check URL availability',
            message: error.message
        });
    }
}; 