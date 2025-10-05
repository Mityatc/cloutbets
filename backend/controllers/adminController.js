import User from '../models/User.js';
import Pool from '../models/Pool.js';
import Bet from '../models/Bet.js';
import Comment from '../models/Comment.js';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

// Middleware to verify admin access
export const verifyAdmin = async (req, res, next) => {
    try {
        // For now, we'll use a simple wallet address check
        // In production, you'd want proper JWT authentication
        const { walletAddress } = req.body;
        
        if (!walletAddress) {
            return res.status(401).json({ error: 'Wallet address required' });
        }

        const user = await User.findOne({ walletAddress });
        
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Admin verification error:', error);
        res.status(500).json({ error: 'Failed to verify admin access' });
    }
};

// Get all users with pagination
export const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        const users = await User.find({})
            .select('-__v')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalUsers = await User.countDocuments();

        res.json({
            users,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalUsers / limit),
                totalUsers,
                hasNext: page < Math.ceil(totalUsers / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

// Get user details by wallet address
export const getUserDetails = async (req, res) => {
    try {
        const { walletAddress } = req.params;

        const user = await User.findOne({ walletAddress });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get user's bets
        const userBets = await Bet.find({ user: walletAddress })
            .populate('poolId', 'title platform targetValue')
            .sort({ createdAt: -1 })
            .limit(20);

        // Get user's created pools
        const userPools = await Pool.find({ creatorWallet: walletAddress })
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            user,
            recentBets: userBets,
            createdPools: userPools
        });
    } catch (error) {
        console.error('Error fetching user details:', error);
        res.status(500).json({ error: 'Failed to fetch user details' });
    }
};

// Update user role
export const updateUserRole = async (req, res) => {
    try {
        const { walletAddress } = req.params;
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        const user = await User.findOneAndUpdate(
            { walletAddress },
            { role },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User role updated successfully', user });
    } catch (error) {
        console.error('Error updating user role:', error);
        res.status(500).json({ error: 'Failed to update user role' });
    }
};

// Get all pools with pagination
export const getAllPools = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const status = req.query.status;

        const query = {};
        if (status) {
            query.status = status;
        }

        const pools = await Pool.find(query)
            .select('-__v')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPools = await Pool.countDocuments(query);

        res.json({
            pools,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalPools / limit),
                totalPools,
                hasNext: page < Math.ceil(totalPools / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching pools:', error);
        res.status(500).json({ error: 'Failed to fetch pools' });
    }
};

// Get pool details
export const getPoolDetails = async (req, res) => {
    try {
        const { poolId } = req.params;

        const pool = await Pool.findById(poolId);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        // Get pool bets
        const poolBets = await Bet.find({ poolId })
            .sort({ createdAt: -1 })
            .limit(50);

        // Get pool comments
        const poolComments = await Comment.find({ poolId })
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            pool,
            bets: poolBets,
            comments: poolComments
        });
    } catch (error) {
        console.error('Error fetching pool details:', error);
        res.status(500).json({ error: 'Failed to fetch pool details' });
    }
};

// Update pool status
export const updatePoolStatus = async (req, res) => {
    try {
        const { poolId } = req.params;
        const { status } = req.body;

        const validStatuses = ['active', 'ended', 'closed', 'cancelled', 'failed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const pool = await Pool.findByIdAndUpdate(
            poolId,
            { status },
            { new: true }
        );

        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        res.json({ message: 'Pool status updated successfully', pool });
    } catch (error) {
        console.error('Error updating pool status:', error);
        res.status(500).json({ error: 'Failed to update pool status' });
    }
};

// Get platform analytics
export const getPlatformStats = async (req, res) => {
    try {
        // Basic counts
        const totalUsers = await User.countDocuments();
        const totalPools = await Pool.countDocuments();
        const totalBets = await Bet.countDocuments();
        const activePools = await Pool.countDocuments({ status: 'active' });

        // Platform breakdown
        const platformStats = await Pool.aggregate([
            {
                $group: {
                    _id: '$platform',
                    count: { $sum: 1 },
                    totalVolume: { $sum: { $add: ['$favorAmount', '$againstAmount'] } }
                }
            }
        ]);

        // Status breakdown
        const statusStats = await Pool.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Recent activity (last 7 days)
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const recentPools = await Pool.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
        const recentBets = await Bet.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
        const recentUsers = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

        // Total volume in SOL
        const totalVolumeResult = await Pool.aggregate([
            {
                $group: {
                    _id: null,
                    totalVolume: { $sum: { $add: ['$favorAmount', '$againstAmount'] } }
                }
            }
        ]);

        const totalVolumeSOL = totalVolumeResult.length > 0 
            ? totalVolumeResult[0].totalVolume / LAMPORTS_PER_SOL 
            : 0;

        res.json({
            overview: {
                totalUsers,
                totalPools,
                totalBets,
                activePools,
                totalVolumeSOL: parseFloat(totalVolumeSOL.toFixed(4))
            },
            platformStats,
            statusStats,
            recentActivity: {
                recentPools,
                recentBets,
                recentUsers
            }
        });
    } catch (error) {
        console.error('Error fetching platform stats:', error);
        res.status(500).json({ error: 'Failed to fetch platform stats' });
    }
};

// Get recent activity
export const getRecentActivity = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;

        // Get recent pools
        const recentPools = await Pool.find({})
            .select('title platform status createdAt creatorWallet')
            .sort({ createdAt: -1 })
            .limit(limit);

        // Get recent bets
        const recentBets = await Bet.find({})
            .populate('poolId', 'title platform')
            .select('user amount position status createdAt')
            .sort({ createdAt: -1 })
            .limit(limit);

        // Get recent users
        const recentUsers = await User.find({})
            .select('walletAddress displayName role createdAt')
            .sort({ createdAt: -1 })
            .limit(limit);

        res.json({
            recentPools,
            recentBets,
            recentUsers
        });
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        res.status(500).json({ error: 'Failed to fetch recent activity' });
    }
};

