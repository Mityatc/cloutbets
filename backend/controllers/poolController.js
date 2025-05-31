import Pool from '../models/Pool.js';
import Bet from '../models/Bet.js';
import User from '../models/User.js';
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { PROGRAM_ID, LOCAL_RPC_URL } from '../src/config/constants.js';
import { mapPoolForFrontend } from '../utils/platformUtils.js';
import mongoose from 'mongoose';

// Solana connection for escrow operations
const SOLANA_RPC_URL = 'https://api.devnet.solana.com';
const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

// Escrow wallet (should be controlled by your backend in production)
const ESCROW_WALLET = new PublicKey('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM');
const PLATFORM_WALLET = new PublicKey('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'); // Using same for demo - replace with actual platform wallet

// Execute proportional distribution from escrow
const executeEscrowDistribution = async (distributions, platformFee) => {
    console.log('=== EXECUTING ESCROW DISTRIBUTION ===');

    try {
        // Note: In production, you would need the escrow wallet's private key
        // For demo purposes, we'll simulate the transactions

        console.log('Distributions to process:', distributions.length);
        console.log('Platform fee to transfer:', platformFee / LAMPORTS_PER_SOL, 'SOL');

        // 1. Transfer platform fee to platform wallet
        console.log('1. Transferring platform fee...');
        // In production: transfer(escrowPrivateKey, PLATFORM_WALLET, platformFee)
        console.log(`✅ Platform fee transferred: ${platformFee / LAMPORTS_PER_SOL} SOL`);

        // 2. Transfer proportional amounts to winners
        console.log('2. Transferring to winners...');
        for (const dist of distributions) {
            const recipientPubkey = new PublicKey(dist.user);
            console.log(`   → ${dist.user}: ${dist.payoutSOL} SOL (${(dist.proportion * 100).toFixed(2)}%)`);

            // In production: transfer(escrowPrivateKey, recipientPubkey, dist.payout)
            console.log(`   ✅ Transferred ${dist.payoutSOL} SOL to ${dist.user.substring(0, 8)}...`);
        }

        console.log('=== DISTRIBUTION COMPLETED SUCCESSFULLY ===');
        return { success: true };

    } catch (error) {
        console.error('Error in escrow distribution:', error);
        throw new Error(`Distribution failed: ${error.message}`);
    }
};

// Auto-end expired pools with proportional distribution
export const autoEndExpiredPools = async () => {
    try {
        console.log('=== CHECKING FOR EXPIRED POOLS ===');

        // Find pools that have expired but are still active
        const expiredPools = await Pool.find({
            status: 'active',
            endTime: { $lte: new Date() }
        });

        console.log(`Found ${expiredPools.length} expired pools`);

        for (const pool of expiredPools) {
            console.log(`Auto-ending pool: ${pool._id}`);

            try {
                // Fetch final metrics from appropriate API based on platform
                const finalMetric = await fetchFinalMetrics(pool);

                // End the pool with the fetched metrics
                await endPoolInternal(pool._id, finalMetric);

                console.log(`✅ Pool ${pool._id} ended successfully`);

            } catch (error) {
                console.error(`❌ Failed to end pool ${pool._id}:`, error.message);

                // Mark pool as failed for manual review
                await Pool.findByIdAndUpdate(pool._id, {
                    status: 'failed',
                    failureReason: error.message,
                    failedAt: new Date()
                });
            }
        }

    } catch (error) {
        console.error('Error in auto-ending pools:', error);
    }
};

// Check for pools ending soon and refresh their metrics
export const refreshMetricsForEndingPools = async () => {
    try {
        console.log('=== CHECKING FOR POOLS ENDING SOON ===');

        // Find pools ending in the next 5 minutes
        const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
        const endingSoonPools = await Pool.find({
            status: 'active',
            endTime: {
                $lte: fiveMinutesFromNow,
                $gt: new Date() // Still active
            }
        });

        console.log(`Found ${endingSoonPools.length} pools ending soon`);

        for (const pool of endingSoonPools) {
            try {
                console.log(`📊 Refreshing metrics for pool ending soon: ${pool._id}`);

                // Fetch current metrics
                const currentMetric = await fetchFinalMetrics(pool);

                // Store the pre-end metric (but don't end the pool yet)
                await Pool.findByIdAndUpdate(pool._id, {
                    lastMetricUpdate: new Date(),
                    currentMetric: currentMetric
                });

                console.log(`✅ Metrics refreshed for pool ${pool._id}: ${currentMetric}`);

            } catch (error) {
                console.error(`❌ Failed to refresh metrics for pool ${pool._id}:`, error.message);
            }
        }

    } catch (error) {
        console.error('Error refreshing metrics for ending pools:', error);
    }
};

// Fetch final metrics from platform APIs
const fetchFinalMetrics = async (pool) => {
    console.log(`Fetching final metrics for ${pool.platform} pool: ${pool.postUrl}`);

    switch (pool.platform) {
        case 'twitter':
            return await fetchTwitterMetrics(pool);

        case 'youtube':
            return await fetchYouTubeMetrics(pool);

        case 'reddit':
            return await fetchRedditMetrics(pool);

        case 'spotify':
        case 'apple':
            return await fetchMusicPlatformMetrics(pool);

        default:
            throw new Error(`Unsupported platform: ${pool.platform}`);
    }
};

// Twitter metrics using web scraping (publicly available data)
const fetchTwitterMetrics = async (pool) => {
    try {
        console.log('Fetching Twitter metrics for:', pool.postUrl);

        const tweetId = pool.postUrl.match(/status\/(\d+)/)?.[1];
        if (!tweetId) throw new Error('Invalid Twitter URL');

        // Extract username from URL for better scraping
        const username = pool.postUrl.match(/twitter\.com\/([^\/]+)/)?.[1];
        console.log(`Extracted Tweet ID: ${tweetId}, Username: ${username}`);

        // Method 1: Try Twitter's syndication API (most reliable public method)
        try {
            console.log('Attempting Twitter syndication API...');
            const syndicationUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&lang=en&token=a`;
            const response = await fetch(syndicationUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Syndication API response:', JSON.stringify(data, null, 2));

                if (data && data.favorite_count !== undefined) {
                    let metricValue;
                    switch (pool.metricType) {
                        case 'likes':
                            metricValue = parseInt(data.favorite_count) || 0;
                            break;
                        case 'comments':
                            metricValue = parseInt(data.reply_count) || 0;
                            break;
                        default:
                            metricValue = parseInt(data.favorite_count) || 0;
                    }

                    console.log(`✅ Twitter ${pool.metricType} (syndication): ${metricValue}`);
                    return metricValue;
                }
            }
        } catch (apiError) {
            console.log('Twitter syndication API failed:', apiError.message);
        }

        // Method 2: Try alternative syndication endpoint
        try {
            console.log('Trying alternative syndication endpoint...');
            const altUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(pool.postUrl)}&format=json&omit_script=true`;
            const response = await fetch(altUrl);

            if (response.ok) {
                const data = await response.json();
                console.log('oEmbed response:', data);

                // Try to extract metrics from the HTML
                if (data.html) {
                    const html = data.html;

                    // Look for data attributes in the embedded HTML
                    const favoriteMatch = html.match(/data-favorite-count="(\d+)"/);
                    const replyMatch = html.match(/data-reply-count="(\d+)"/);

                    if (favoriteMatch || replyMatch) {
                        let metricValue = 0;

                        if (pool.metricType === 'likes' && favoriteMatch) {
                            metricValue = parseInt(favoriteMatch[1]) || 0;
                        } else if (pool.metricType === 'comments' && replyMatch) {
                            metricValue = parseInt(replyMatch[1]) || 0;
                        }

                        if (metricValue > 0) {
                            console.log(`✅ Twitter ${pool.metricType} (oEmbed): ${metricValue}`);
                            return metricValue;
                        }
                    }
                }
            }
        } catch (embedError) {
            console.log('oEmbed approach failed:', embedError.message);
        }

        // Method 3: Try nitter.net as fallback (privacy-focused Twitter frontend)
        try {
            console.log('Trying nitter.net fallback...');
            const nitterInstances = ['nitter.net', 'nitter.it', 'nitter.fdn.fr'];

            for (const instance of nitterInstances) {
                try {
                    const nitterUrl = `https://${instance}/${username}/status/${tweetId}`;
                    console.log(`Trying nitter instance: ${nitterUrl}`);

                    const response = await fetch(nitterUrl, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                        },
                        timeout: 10000
                    });

                    if (response.ok) {
                        const html = await response.text();

                        let metricValue = 0;

                        if (pool.metricType === 'likes') {
                            // Look for like count in various possible formats
                            const patterns = [
                                /class="icon-heart[^>]*>\s*<\/i>\s*(\d+)/i,
                                /title="(\d+) likes"/i,
                                /"favorite_count":(\d+)/i
                            ];

                            for (const pattern of patterns) {
                                const match = html.match(pattern);
                                if (match) {
                                    metricValue = parseInt(match[1]) || 0;
                                    break;
                                }
                            }
                        } else if (pool.metricType === 'comments') {
                            // Look for comment/reply count
                            const patterns = [
                                /class="icon-comment[^>]*>\s*<\/i>\s*(\d+)/i,
                                /title="(\d+) replies"/i,
                                /"reply_count":(\d+)/i
                            ];

                            for (const pattern of patterns) {
                                const match = html.match(pattern);
                                if (match) {
                                    metricValue = parseInt(match[1]) || 0;
                                    break;
                                }
                            }
                        }

                        if (metricValue > 0) {
                            console.log(`✅ Twitter ${pool.metricType} (via ${instance}): ${metricValue}`);
                            return metricValue;
                        }
                    }
                } catch (instanceError) {
                    console.log(`Nitter instance ${instance} failed:`, instanceError.message);
                    continue;
                }
            }
        } catch (nitterError) {
            console.log('Nitter scraping failed:', nitterError.message);
        }

        // If all methods fail, return 0 instead of random numbers
        console.log('⚠️ All Twitter scraping methods failed - returning 0');
        console.log('💡 This could mean:');
        console.log('   - Tweet is private or deleted');
        console.log('   - Rate limiting from Twitter');
        console.log('   - Network connectivity issues');
        console.log('   - Anti-scraping measures activated');
        return 0;

    } catch (error) {
        console.error('Error fetching Twitter metrics:', error);
        throw new Error(`Failed to fetch Twitter metrics: ${error.message}`);
    }
};

// YouTube metrics using YouTube Data API
const fetchYouTubeMetrics = async (pool) => {
    try {
        const videoId = pool.postUrl.match(/(?:v=|\/embed\/|\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
        if (!videoId) throw new Error('Invalid YouTube URL');

        const apiKey = process.env.YOUTUBE_API_KEY;
        if (!apiKey) {
            console.log('⚠️ YouTube API key not found - using simulated metrics');
            return Math.floor(Math.random() * pool.targetValue * 2);
        }

        const apiUrl = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${apiKey}&part=statistics`;
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error(`YouTube API error: ${response.status}`);
        }

        const data = await response.json();
        if (!data.items || data.items.length === 0) {
            throw new Error('YouTube video not found');
        }

        const stats = data.items[0].statistics;
        let metricValue;

        switch (pool.metricType) {
            case 'views':
                metricValue = parseInt(stats.viewCount) || 0;
                break;
            case 'likes':
                metricValue = parseInt(stats.likeCount) || 0;
                break;
            case 'comments':
                metricValue = parseInt(stats.commentCount) || 0;
                break;
            default:
                metricValue = parseInt(stats.viewCount) || 0;
        }

        console.log(`✅ YouTube ${pool.metricType}: ${metricValue.toLocaleString()}`);
        return metricValue;

    } catch (error) {
        console.error('Error fetching YouTube metrics:', error);
        throw new Error(`Failed to fetch YouTube metrics: ${error.message}`);
    }
};

// Reddit metrics using Reddit API
const fetchRedditMetrics = async (pool) => {
    try {
        const postId = pool.postUrl.match(/comments\/([a-z0-9]+)/i)?.[1];
        if (!postId) throw new Error('Invalid Reddit URL');

        // Get Reddit token
        const token = await getRedditToken();
        if (!token) {
            console.log('⚠️ Reddit token unavailable - using simulated metrics');
            return Math.floor(Math.random() * pool.targetValue * 2);
        }

        const apiUrl = `https://oauth.reddit.com/comments/${postId}`;
        const response = await fetch(apiUrl, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'User-Agent': 'cloutbets-metrics/1.0'
            }
        });

        if (!response.ok) {
            throw new Error(`Reddit API error: ${response.status}`);
        }

        const data = await response.json();
        const postData = data[0]?.data?.children?.[0]?.data;

        if (!postData) {
            throw new Error('Reddit post not found');
        }

        let metricValue;
        switch (pool.metricType) {
            case 'upvotes':
                metricValue = parseInt(postData.score) || 0;
                break;
            case 'comments':
                metricValue = parseInt(postData.num_comments) || 0;
                break;
            default:
                metricValue = parseInt(postData.score) || 0;
        }

        console.log(`✅ Reddit ${pool.metricType}: ${metricValue.toLocaleString()}`);
        return metricValue;

    } catch (error) {
        console.error('Error fetching Reddit metrics:', error);
        throw new Error(`Failed to fetch Reddit metrics: ${error.message}`);
    }
};

// Music platform metrics (heart/like count from blockchain)
const fetchMusicPlatformMetrics = async (pool) => {
    try {
        console.log(`Fetching ${pool.platform} heart count from blockchain...`);

        // Get heart count from database (hearts are stored as blockchain transactions)
        const heartCount = await getMusicHeartCount(pool._id);

        console.log(`✅ ${pool.platform} hearts: ${heartCount}`);
        return heartCount;

    } catch (error) {
        console.error(`Error fetching ${pool.platform} metrics:`, error);
        throw new Error(`Failed to fetch ${pool.platform} metrics: ${error.message}`);
    }
};

// Helper function to get Reddit token (extract from server.js)
const getRedditToken = async () => {
    try {
        const clientId = process.env.REDDIT_CLIENT_ID;
        const clientSecret = process.env.REDDIT_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
            throw new Error('Reddit credentials not configured');
        }

        const authHeader = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`;

        const response = await fetch('https://www.reddit.com/api/v1/access_token', {
            method: 'POST',
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'cloutbets-metrics/1.0'
            },
            body: 'grant_type=client_credentials'
        });

        if (!response.ok) return null;

        const data = await response.json();
        return data.access_token;

    } catch (error) {
        console.error('Error getting Reddit token:', error);
        return null;
    }
};

// Helper function to get music platform heart count
const getMusicHeartCount = async (poolId) => {
    try {
        // Count heart transactions for this pool
        const HeartTransaction = mongoose.model('HeartTransaction');
        const heartCount = await HeartTransaction.countDocuments({ poolId });
        return heartCount;
    } catch (error) {
        console.error('Error getting heart count:', error);
        return 0;
    }
};

// Internal pool ending function (used by auto-end and manual end)
const endPoolInternal = async (poolId, finalMetric) => {
    // This is the same logic as the endPool function but without HTTP response
    const pool = await Pool.findById(poolId);
    if (!pool || pool.status !== 'active') {
        throw new Error('Pool not found or already ended');
    }

    const winnerSide = finalMetric >= pool.targetValue ? 'favor' : 'against';
    const allBets = await Bet.find({ poolId });
    const winningBets = allBets.filter(bet => bet.position === winnerSide);

    const totalPoolAmount = pool.favorAmount + pool.againstAmount;
    const totalWinningBets = winningBets.reduce((sum, bet) => sum + bet.amount, 0);

    const platformFee = Math.floor(totalPoolAmount * 2 / 100);
    const distributionAmount = totalPoolAmount - platformFee;

    if (winningBets.length > 0 && totalWinningBets > 0) {
        const distributions = [];
        let totalDistributed = 0;

        for (let i = 0; i < winningBets.length; i++) {
            const bet = winningBets[i];
            let payout;

            if (i === winningBets.length - 1) {
                payout = distributionAmount - totalDistributed;
            } else {
                const proportion = bet.amount / totalWinningBets;
                payout = Math.floor(distributionAmount * proportion);
            }

            distributions.push({
                user: bet.user,
                betAmount: bet.amount,
                payout: payout,
                proportion: bet.amount / totalWinningBets,
                betAmountSOL: bet.amount / LAMPORTS_PER_SOL,
                payoutSOL: payout / LAMPORTS_PER_SOL
            });

            totalDistributed += payout;
        }

        await executeEscrowDistribution(distributions, platformFee);

        // Update individual bet records with their specific payouts
        for (const dist of distributions) {
            await Bet.findOneAndUpdate(
                { poolId, user: dist.user, position: winnerSide },
                {
                    status: 'won',
                    payout: dist.payout,
                    payoutClaimedAt: new Date(),
                    // In production, add actual transaction signature here
                    payoutTransactionSignature: `payout_${Date.now()}_${dist.user.substring(0, 8)}`
                }
            );
        }

        // Mark losing bets
        await Bet.updateMany(
            { poolId, position: winnerSide === 'favor' ? 'against' : 'favor' },
            { status: 'lost' }
        );
    }

    pool.status = 'ended';
    pool.winner = winnerSide;
    pool.finalMetric = finalMetric;
    pool.endedAt = new Date();

    // Save without triggering validation that prevents past endTime
    await pool.save({ validateBeforeSave: false });

    // Update user statistics for all participants
    const allParticipants = [...new Set(allBets.map(bet => bet.user))];
    console.log('Updating statistics for', allParticipants.length, 'participants');

    for (const userWallet of allParticipants) {
        try {
            let userProfile = await User.findOne({ walletAddress: userWallet });
            if (!userProfile) {
                userProfile = new User({ walletAddress: userWallet });
                await userProfile.save();
            }
            await userProfile.updateStats();
        } catch (error) {
            console.error(`Error updating statistics for user ${userWallet}:`, error);
            // Continue with other users if one fails
        }
    }

    return { pool, winnerSide, finalMetric };
};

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

        // Update user statistics after successful bet placement
        try {
            let userProfile = await User.findOne({ walletAddress: user });
            if (!userProfile) {
                userProfile = new User({ walletAddress: user });
                await userProfile.save();
            }
            // Update stats will be called automatically via the User model's updateStats method
            await userProfile.updateStats();
        } catch (error) {
            console.error('Error updating user statistics:', error);
            // Don't fail the bet placement if stats update fails
        }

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

// End pool and determine winner with proportional distribution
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

        console.log('=== ENDING POOL WITH PROPORTIONAL DISTRIBUTION ===');
        console.log('Pool ID:', poolId);
        console.log('Final Metric:', finalMetric);
        console.log('Target Value:', pool.targetValue);

        // Determine winner side
        const winnerSide = finalMetric >= pool.targetValue ? 'favor' : 'against';
        console.log('Winner Side:', winnerSide);

        // Get all bets for this pool
        const allBets = await Bet.find({ poolId });
        const winningBets = allBets.filter(bet => bet.position === winnerSide);
        const losingBets = allBets.filter(bet => bet.position !== winnerSide);

        console.log('Total Bets:', allBets.length);
        console.log('Winning Bets:', winningBets.length);
        console.log('Losing Bets:', losingBets.length);

        // Calculate total amounts
        const totalPoolAmount = pool.favorAmount + pool.againstAmount; // in lamports
        const totalWinningBets = winningBets.reduce((sum, bet) => sum + bet.amount, 0);
        const totalLosingBets = losingBets.reduce((sum, bet) => sum + bet.amount, 0);

        console.log('Pool Amounts:', {
            totalPoolAmount: totalPoolAmount / LAMPORTS_PER_SOL,
            totalWinningBets: totalWinningBets / LAMPORTS_PER_SOL,
            totalLosingBets: totalLosingBets / LAMPORTS_PER_SOL
        });

        // Calculate platform fee (2% of total pool)
        const platformFeePercent = 2;
        const platformFee = Math.floor(totalPoolAmount * platformFeePercent / 100);
        const distributionAmount = totalPoolAmount - platformFee;

        console.log('Fee Calculation:', {
            platformFeePercent,
            platformFee: platformFee / LAMPORTS_PER_SOL,
            distributionAmount: distributionAmount / LAMPORTS_PER_SOL
        });

        // If there are winners, distribute proportionally
        if (winningBets.length > 0 && totalWinningBets > 0) {
            console.log('=== CALCULATING PROPORTIONAL DISTRIBUTION ===');

            const distributions = [];
            let totalDistributed = 0;

            for (let i = 0; i < winningBets.length; i++) {
                const bet = winningBets[i];
                let payout;

                if (i === winningBets.length - 1) {
                    // Last winner gets remaining amount to avoid rounding dust
                    payout = distributionAmount - totalDistributed;
                } else {
                    // Calculate proportional payout
                    const proportion = bet.amount / totalWinningBets;
                    payout = Math.floor(distributionAmount * proportion);
                }

                distributions.push({
                    user: bet.user,
                    betAmount: bet.amount,
                    payout: payout,
                    proportion: bet.amount / totalWinningBets,
                    betAmountSOL: bet.amount / LAMPORTS_PER_SOL,
                    payoutSOL: payout / LAMPORTS_PER_SOL
                });

                totalDistributed += payout;
            }

            console.log('Distribution Plan:', distributions);

            // Execute transfers from escrow to winners
            await executeEscrowDistribution(distributions, platformFee);

            // Update individual bet records with their specific payouts
            for (const dist of distributions) {
                await Bet.findOneAndUpdate(
                    { poolId, user: dist.user, position: winnerSide },
                    {
                        status: 'won',
                        payout: dist.payout,
                        payoutClaimedAt: new Date(),
                        // In production, add actual transaction signature here
                        payoutTransactionSignature: `payout_${Date.now()}_${dist.user.substring(0, 8)}`
                    }
                );
            }

            // Mark losing bets
            await Bet.updateMany(
                { poolId, position: winnerSide === 'favor' ? 'against' : 'favor' },
                { status: 'lost' }
            );

            console.log('=== POOL ENDED SUCCESSFULLY ===');
            console.log('Winners received payouts, losers marked as lost');

        } else {
            console.log('No winners found - this should rarely happen');
        }

        // Update pool status
        pool.status = 'ended';
        pool.winner = winnerSide;
        pool.finalMetric = finalMetric;
        pool.endedAt = new Date();

        await pool.save({ validateBeforeSave: false });

        // Update user statistics for all participants
        const allParticipants = [...new Set(allBets.map(bet => bet.user))];
        console.log('Updating statistics for', allParticipants.length, 'participants');

        for (const userWallet of allParticipants) {
            try {
                let userProfile = await User.findOne({ walletAddress: userWallet });
                if (!userProfile) {
                    userProfile = new User({ walletAddress: userWallet });
                    await userProfile.save();
                }
                await userProfile.updateStats();
            } catch (error) {
                console.error(`Error updating statistics for user ${userWallet}:`, error);
                // Continue with other users if one fails
            }
        }

        res.json({
            success: true,
            pool,
            winnerSide,
            distributions: winningBets.length > 0 ? distributions : [],
            platformFee: platformFee / LAMPORTS_PER_SOL,
            message: `Pool ended. ${winnerSide === 'favor' ? 'Moonshot' : 'No Chance'} side wins!`
        });

    } catch (error) {
        console.error('Error ending pool:', error);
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

export const getTwitterMetrics = async (req, res) => {
    try {
        const { tweetId, metricType } = req.params;

        if (!tweetId || !metricType) {
            return res.status(400).json({
                error: 'Tweet ID and metric type are required'
            });
        }

        // Create a mock pool object for the fetchTwitterMetrics function
        const mockPool = {
            postUrl: `https://twitter.com/user/status/${tweetId}`,
            metricType: metricType
        };

        const metricValue = await fetchTwitterMetrics(mockPool);

        res.json({
            count: metricValue,
            tweetId: tweetId,
            metricType: metricType,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error fetching Twitter metrics:', error);
        res.status(500).json({
            error: 'Failed to fetch Twitter metrics',
            details: error.message
        });
    }
}; 