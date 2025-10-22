import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import fetch from 'node-fetch';
import Pool from './models/Pool.js';
import Bet from './models/Bet.js';
import poolRoutes from './routes/poolRoutes.js';
import userRoutes from './routes/userRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { autoEndExpiredPools, refreshMetricsForEndingPools } from './controllers/poolController.js';
import dotenv from 'dotenv';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:5174',
        'https://cloutbets.vercel.app',
        'https://cloutbets-*.vercel.app', // Allow Vercel preview URLs
        /^https:\/\/cloutbets.*\.vercel\.app$/ // Regex pattern for all Vercel deployments
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: 200 // Some legacy browsers (IE11, various SmartTVs) choke on 204
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Trust proxy for secure cookies behind reverse proxy (Render, Heroku, etc.)
app.set('trust proxy', 1);

// Session configuration for OAuth authentication
app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    // Use memory store for development (will use MongoDB store when MongoDB is available)
    store: process.env.NODE_ENV === 'production' ? MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost/socialbet',
        touchAfter: 24 * 3600 // lazy session update
    }) : undefined, // Use default memory store in development
    cookie: {
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Cross-site for production
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        httpOnly: true // Prevent XSS attacks
    },
    name: 'cloutbets.sid' // Custom session name
}));

// Add request logging middleware for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    console.log('Origin:', req.headers.origin);
    console.log('Request body:', req.body);
    next();
});

// Connect to MongoDB (commented out for OAuth testing)
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/socialbet', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
// })
//     .then(() => console.log('Connected to MongoDB'))
//     .catch(err => console.error('MongoDB connection error:', err));

console.log('MongoDB connection disabled for OAuth testing');

// Routes
app.use('/api', poolRoutes);
app.use('/api/users', userRoutes);
app.use('/api', commentRoutes);
app.use('/api/auth', authRoutes);

// OAuth routes (for backward compatibility with existing OAuth server)
app.use('/auth', authRoutes);

// Helper function to encode credentials
function encodeCredentials(clientId, clientSecret) {
    return Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
}

// Reddit API endpoints
app.post('/api/reddit/token', async (req, res) => {
    try {
        const authHeader = `Basic ${encodeCredentials(process.env.REDDIT_CLIENT_ID, process.env.REDDIT_CLIENT_SECRET)}`;
        const tokenUrl = new URL('https://www.reddit.com/api/v1/access_token');

        const response = await fetch(tokenUrl.toString(), {
            method: 'POST',
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'reddit-metrics-bot/0.1'
            },
            body: 'grant_type=client_credentials',
            signal: AbortSignal.timeout(15000)
        });

        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(`Reddit API responded with status ${response.status}: ${responseText}`);
        }

        const data = JSON.parse(responseText);
        res.json(data);
    } catch (error) {
        res.status(500).json({
            error: 'Failed to get Reddit token',
            details: error.message
        });
    }
});

// Proxy endpoint for Reddit post data
app.get('/api/reddit/post/:postId', async (req, res) => {
    try {
        const token = await getRedditToken();

        if (!token) {
            return res.status(500).json({
                error: 'Failed to get Reddit token',
                details: 'Authentication failed'
            });
        }

        const postUrl = new URL(`https://oauth.reddit.com/comments/${req.params.postId}`);

        const response = await fetch(postUrl.toString(), {
            headers: {
                'Authorization': `Bearer ${token}`,
                'User-Agent': 'reddit-metrics-bot/0.1'
            },
            signal: AbortSignal.timeout(15000)
        });

        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(`Reddit API responded with status ${response.status}: ${responseText}`);
        }

        const data = JSON.parse(responseText);

        if (!data || !data[0]?.data?.children?.[0]?.data) {
            throw new Error('Invalid Reddit post data structure');
        }

        res.json(data);
    } catch (error) {
        res.status(500).json({
            error: 'Failed to fetch Reddit post',
            details: error.message,
            postId: req.params.postId
        });
    }
});

async function getRedditToken() {
    try {
        const authHeader = `Basic ${encodeCredentials(process.env.REDDIT_CLIENT_ID, process.env.REDDIT_CLIENT_SECRET)}`;
        const tokenUrl = new URL('https://www.reddit.com/api/v1/access_token');

        const response = await fetch(tokenUrl.toString(), {
            method: 'POST',
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'reddit-metrics-bot/0.1'
            },
            body: 'grant_type=client_credentials',
            signal: AbortSignal.timeout(15000)
        });

        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(`Reddit API responded with status ${response.status}: ${responseText}`);
        }

        const data = JSON.parse(responseText);
        return data.access_token;
    } catch (error) {
        return null;
    }
}

// Health check endpoint
app.get('/health', (req, res) => {
    const health = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        uptime: process.uptime()
    };
    res.json(health);
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        body: req.body
    });
    res.status(500).json({
        error: 'Something went wrong!',
        message: err.message
    });
});

// Check for active pools
app.post('/api/pools/check', async (req, res) => {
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
app.post('/api/pools', async (req, res) => {
    try {
        // Check for active pools first
        const existingPool = await Pool.findOne({
            postUrl: req.body.postUrl,
            status: 'active',
            endTime: { $gt: new Date() }
        });

        if (existingPool) {
            return res.status(400).json({
                error: 'An active pool already exists for this content'
            });
        }

        const pool = new Pool(req.body);
        await pool.save();

        res.status(201).json(pool);
    } catch (error) {
        console.error('Error creating pool:', error);
        res.status(500).json({ error: 'Failed to create pool' });
    }
});

// Update pool status
app.patch('/api/pools/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const pool = await Pool.findByIdAndUpdate(
            id,
            { status },
            { new: true }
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
app.get('/api/pools/url/:postUrl', async (req, res) => {
    try {
        const { postUrl } = req.params;

        const pool = await Pool.findOne({
            postUrl: decodeURIComponent(postUrl),
            status: 'active'
        });

        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        res.json(pool);
    } catch (error) {
        console.error('Error fetching pool:', error);
        res.status(500).json({ error: 'Failed to fetch pool' });
    }
});

// Automatically end expired pools with proportional distribution
const runPoolCleanup = async () => {
    try {
        console.log('🔄 Running automatic pool cleanup...');

        // First, refresh metrics for pools ending soon (5 minutes before)
        await refreshMetricsForEndingPools();

        // Then, end pools that have actually expired
        await autoEndExpiredPools();

        console.log('✅ Pool cleanup completed');
    } catch (error) {
        console.error('❌ Error in pool cleanup:', error);
    }
};

// Run the cleanup every 2 minutes (check for expired pools)
setInterval(runPoolCleanup, 120000); // 2 minutes

// Run cleanup on startup
setTimeout(runPoolCleanup, 5000); // 5 seconds after startup

// Start server
const startServer = async () => {
    try {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Health check available at http://localhost:${PORT}/health`);
            console.log(`API endpoints available at http://localhost:${PORT}/api`);
        });
    } catch (error) {
        if (error.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use. Please try a different port or kill the process using this port.`);
            process.exit(1);
        } else {
            console.error('Error starting server:', error);
            process.exit(1);
        }
    }
};

startServer(); 