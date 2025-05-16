import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import fetch from 'node-fetch';
import Pool from './models/Pool.js';
import Bet from './models/Bet.js';
import poolRoutes from './routes/poolRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    console.log('Request body:', req.body);
    next();
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api', poolRoutes);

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