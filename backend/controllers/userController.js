import User from '../models/User.js';
import Bet from '../models/Bet.js';
import Pool from '../models/Pool.js';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

// Generate avatar prompt using Gemini API
const generateAvatarPrompt = async (bio) => {
    try {
        // Fallback for when Gemini is not available
        if (!genAI) {
            return `GTA style character portrait representing: ${bio}`;
        }

        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = {
            contents: [{
                parts: [{
                    text: `Create a detailed, artistic prompt for generating a GTA-style avatar image based on this user bio: "${bio}". The prompt should be suitable for an AI image generator and create a stylish, Grand Theft Auto-inspired character portrait. Focus on video game character design elements, urban style, and GTA aesthetic. Include visual elements like art style and mood. Keep it under 100 words and make it creative but appropriate for a profile picture. Don't include any inappropriate content. Start with "GTA style character portrait" and emphasize the video game aesthetic.`
                }]
            }],
        };

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const generatedPrompt = response.text();

        console.log('🤖 Gemini generated GTA avatar prompt:', generatedPrompt);

        return generatedPrompt;
    } catch (error) {
        console.error('Error generating avatar prompt with Gemini:', error);
        return `GTA style character portrait representing: ${bio}`;
    }
};

// Generate avatar URL using Pollinations API
const generateAvatarUrl = (prompt) => {
    console.log('🔧 Input prompt for avatar:', prompt);

    // Clean and enhance the prompt for better avatar generation
    const cleanPrompt = prompt
        .replace(/[^\w\s,.-]/g, '') // Remove special characters except common punctuation
        .replace(/\s+/g, ' ') // Normalize spaces
        .trim();

    // Extract key visual descriptors for avatar generation
    const descriptors = cleanPrompt.toLowerCase();

    // Add GTA-style avatar context for cool, stylized look
    const gtaAvatarPrompt = `GTA style character portrait, ${cleanPrompt}, professional avatar, digital art style, video game character design, Grand Theft Auto aesthetic, urban style, clean background, high quality, detailed character art`;

    console.log('🎨 Enhanced GTA avatar prompt:', gtaAvatarPrompt);

    const encodedPrompt = encodeURIComponent(gtaAvatarPrompt);
    const avatarUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}`;

    console.log('🔗 Final avatar URL:', avatarUrl);

    return avatarUrl;
};

// Get or create user profile
export const getUserProfile = async (req, res) => {
    try {
        const { walletAddress } = req.params;

        let user = await User.findOne({ walletAddress });

        if (!user) {
            // Create new user profile
            user = new User({ walletAddress });
            await user.save();
        }

        // Update statistics
        await user.updateStats();

        res.json({
            success: true,
            user: {
                walletAddress: user.walletAddress,
                displayName: user.displayName,
                bio: user.bio,
                avatarUrl: user.avatarUrl,
                stats: user.stats,
                preferences: user.preferences,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ error: 'Failed to fetch user profile' });
    }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
    try {
        const { walletAddress } = req.params;
        const { displayName, bio, regenerateAvatar } = req.body;

        let user = await User.findOne({ walletAddress });

        if (!user) {
            user = new User({ walletAddress });
        }

        // Update basic info
        if (displayName !== undefined) {
            user.displayName = displayName;
        }

        if (bio !== undefined) {
            user.bio = bio;

            // Generate new avatar if bio changed or regenerateAvatar is requested
            if (bio && (regenerateAvatar || !user.avatarUrl)) {
                try {
                    console.log('🎨 Starting avatar generation process...');
                    console.log('📝 Original bio:', bio);

                    const avatarPrompt = await generateAvatarPrompt(bio);
                    console.log('🤖 Generated avatar prompt:', avatarPrompt);

                    user.avatarPrompt = avatarPrompt;
                    const avatarUrl = generateAvatarUrl(avatarPrompt);
                    user.avatarUrl = avatarUrl;

                    console.log('🔗 Generated avatar URL:', avatarUrl);

                    // Test if the URL is accessible
                    try {
                        const testResponse = await fetch(avatarUrl, { method: 'HEAD' });
                        console.log('✅ Avatar URL test response status:', testResponse.status);
                    } catch (testError) {
                        console.log('⚠️ Avatar URL test failed:', testError.message);
                    }
                } catch (error) {
                    console.error('❌ Error generating avatar:', error);
                    // Continue without avatar generation
                }
            }
        }

        await user.save();
        await user.updateStats();

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                walletAddress: user.walletAddress,
                displayName: user.displayName,
                bio: user.bio,
                avatarUrl: user.avatarUrl,
                avatarPrompt: user.avatarPrompt,
                stats: user.stats,
                preferences: user.preferences,
                updatedAt: user.updatedAt
            }
        });
    } catch (error) {
        console.error('Error updating user profile:', error);
        res.status(500).json({ error: 'Failed to update user profile' });
    }
};

// Get user statistics
export const getUserStats = async (req, res) => {
    try {
        const { walletAddress } = req.params;

        let user = await User.findOne({ walletAddress });

        if (!user) {
            user = new User({ walletAddress });
            await user.save();
        }

        // Update statistics
        await user.updateStats();

        // Get detailed betting history
        const userBets = await Bet.find({ user: walletAddress })
            .populate('poolId')
            .sort({ createdAt: -1 })
            .limit(20); // Last 20 bets

        // Calculate additional stats
        const totalAmountBet = userBets.reduce((sum, bet) => sum + bet.amount, 0);
        const netProfit = user.stats.totalWinnings - user.stats.totalLosses;

        // Platform breakdown
        const platformStats = {};
        for (const bet of userBets) {
            if (bet.poolId) {
                const platform = bet.poolId.platform;
                if (!platformStats[platform]) {
                    platformStats[platform] = { bets: 0, wins: 0, losses: 0 };
                }
                platformStats[platform].bets++;
                if (bet.status === 'won') platformStats[platform].wins++;
                if (bet.status === 'lost') platformStats[platform].losses++;
            }
        }

        res.json({
            success: true,
            stats: {
                ...user.stats,
                totalAmountBet: totalAmountBet / LAMPORTS_PER_SOL,
                netProfit: netProfit / LAMPORTS_PER_SOL,
                platformBreakdown: platformStats
            },
            recentBets: userBets.map(bet => ({
                poolId: bet.poolId?._id,
                poolTitle: bet.poolId?.title,
                platform: bet.poolId?.platform,
                amount: bet.amount / LAMPORTS_PER_SOL,
                position: bet.position,
                status: bet.status,
                payout: bet.payout ? bet.payout / LAMPORTS_PER_SOL : null,
                profit: bet.payout ? (bet.payout - bet.amount) / LAMPORTS_PER_SOL :
                    bet.status === 'lost' ? -(bet.amount / LAMPORTS_PER_SOL) : null,
                createdAt: bet.createdAt
            }))
        });
    } catch (error) {
        console.error('Error fetching user stats:', error);
        res.status(500).json({ error: 'Failed to fetch user statistics' });
    }
};

// Get leaderboard
export const getLeaderboard = async (req, res) => {
    try {
        const { type = 'winnings', limit = 20 } = req.query;

        console.log(`🎯 Leaderboard request: type=${type}, limit=${limit}`);

        let sortField;
        switch (type) {
            case 'winnings':
                sortField = 'stats.totalWinnings';
                break;
            case 'winRate':
                sortField = 'stats.winRate';
                break;
            case 'streak':
                sortField = 'stats.bestStreak';
                break;
            case 'totalBets':
                sortField = 'stats.totalBets';
                break;
            default:
                sortField = 'stats.totalWinnings';
        }

        // First, let's see how many users we have total
        const totalUsers = await User.countDocuments({});
        const fakeUsers = await User.countDocuments({ walletAddress: { $regex: /^FAKE_/ } });
        const publicProfileUsers = await User.countDocuments({ 'preferences.publicProfile': true });
        const activeBettors = await User.countDocuments({ 'stats.totalBets': { $gte: 5 } });

        console.log(`📊 Database stats:`);
        console.log(`  Total users: ${totalUsers}`);
        console.log(`  Fake users: ${fakeUsers}`);
        console.log(`  Public profile users: ${publicProfileUsers}`);
        console.log(`  Active bettors (5+ bets): ${activeBettors}`);

        // Get users with minimum activity (at least 5 bets for meaningful stats)
        const users = await User.find({
            'stats.totalBets': { $gte: 5 },
            'preferences.publicProfile': true
        })
            .sort({ [sortField]: -1 })
            .limit(parseInt(limit))
            .select('walletAddress displayName avatarUrl stats createdAt');

        console.log(`🔍 Found ${users.length} users matching leaderboard criteria`);

        // Debug: Sample users and their detailed stats
        const sampleUsers = await User.find({
            walletAddress: { $regex: /^FAKE_/ }
        }).limit(3);

        console.log('💡 Sample user details:');
        for (const user of sampleUsers) {
            console.log(`  ${user.displayName}:`);
            console.log(`    - totalBets: ${user.stats.totalBets} (type: ${typeof user.stats.totalBets})`);
            console.log(`    - totalWinnings: ${user.stats.totalWinnings} (type: ${typeof user.stats.totalWinnings})`);
            console.log(`    - winRate: ${user.stats.winRate} (type: ${typeof user.stats.winRate})`);
            console.log(`    - publicProfile: ${user.preferences.publicProfile} (type: ${typeof user.preferences.publicProfile})`);

            // Check the actual query that would match this user
            const matchesQuery = user.stats.totalBets >= 5 && user.preferences.publicProfile === true;
            console.log(`    - Matches leaderboard query: ${matchesQuery}`);

            // Show actual bets for this user
            const userBets = await Bet.find({ user: user.walletAddress });
            console.log(`    - Actual bets in DB: ${userBets.length}`);
        }

        const leaderboard = users.map((user, index) => ({
            rank: index + 1,
            walletAddress: user.walletAddress.replace(/^FAKE_/, ''),
            displayName: user.displayName || `Player ${user.walletAddress.slice(0, 8)}...`,
            avatarUrl: user.avatarUrl,
            stats: {
                totalBets: user.stats.totalBets,
                totalWinnings: user.stats.totalWinnings / LAMPORTS_PER_SOL,
                winRate: user.stats.winRate,
                bestStreak: user.stats.bestStreak,
                currentStreak: user.stats.currentStreak,
                favoritePlatform: user.stats.favoritePlatform
            },
            joinedAt: user.createdAt
        }));

        // DEBUG: Log first few users' avatar URLs
        console.log('🖼️ Avatar URLs in leaderboard:');
        leaderboard.slice(0, 3).forEach(user => {
            console.log(`  ${user.displayName}: ${user.avatarUrl || 'NO AVATAR'}`);
        });

        console.log(`✅ Returning ${leaderboard.length} users in leaderboard`);

        res.json({
            success: true,
            type,
            leaderboard,
            total: leaderboard.length
        });
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
};

// Get platform-specific leaderboard
export const getPlatformLeaderboard = async (req, res) => {
    try {
        const { platform } = req.params;
        const { limit = 10 } = req.query;

        // Get all bets for the specific platform
        const pools = await Pool.find({ platform });
        const poolIds = pools.map(pool => pool._id);

        // Get bets for these pools and group by user
        const bets = await Bet.find({ poolId: { $in: poolIds } });

        // Calculate platform-specific stats for each user
        const userStats = {};

        for (const bet of bets) {
            const user = bet.user;
            if (!userStats[user]) {
                userStats[user] = {
                    totalBets: 0,
                    wins: 0,
                    totalWinnings: 0,
                    totalLosses: 0
                };
            }

            userStats[user].totalBets++;
            if (bet.status === 'won') {
                userStats[user].wins++;
                userStats[user].totalWinnings += bet.payout || 0;
            } else if (bet.status === 'lost') {
                userStats[user].totalLosses += bet.amount;
            }
        }

        // Get user profiles and combine with stats
        const userProfiles = await User.find({
            walletAddress: { $in: Object.keys(userStats) },
            'preferences.publicProfile': true
        }).select('walletAddress displayName avatarUrl');

        const leaderboard = userProfiles
            .map(user => {
                const stats = userStats[user.walletAddress];
                const winRate = stats.totalBets > 0 ? (stats.wins / stats.totalBets * 100).toFixed(1) : 0;
                const netProfit = (stats.totalWinnings - stats.totalLosses) / LAMPORTS_PER_SOL;

                return {
                    walletAddress: user.walletAddress,
                    displayName: user.displayName || `Player ${user.walletAddress.slice(0, 8)}...`,
                    avatarUrl: user.avatarUrl,
                    stats: {
                        totalBets: stats.totalBets,
                        wins: stats.wins,
                        winRate: parseFloat(winRate),
                        totalWinnings: stats.totalWinnings / LAMPORTS_PER_SOL,
                        netProfit
                    }
                };
            })
            .filter(user => user.stats.totalBets >= 3) // Minimum 3 bets on this platform
            .sort((a, b) => b.stats.netProfit - a.stats.netProfit) // Sort by net profit
            .slice(0, parseInt(limit))
            .map((user, index) => ({ ...user, rank: index + 1 }));

        res.json({
            success: true,
            platform,
            leaderboard,
            total: leaderboard.length
        });
    } catch (error) {
        console.error('Error fetching platform leaderboard:', error);
        res.status(500).json({ error: 'Failed to fetch platform leaderboard' });
    }
}; 