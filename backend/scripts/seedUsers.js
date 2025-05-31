import mongoose from 'mongoose';
import 'dotenv/config';
import User from '../models/User.js';
import Pool from '../models/Pool.js';
import Bet from '../models/Bet.js';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/socialbet', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// Generate fake wallet address
const generateWalletAddress = () => {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz123456789';
    let result = '';
    for (let i = 0; i < 44; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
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

// Fake user data with diverse personalities
const fakeUsers = [
    {
        displayName: "CryptoKing777",
        bio: "Professional crypto trader with diamond hands, loves DeFi and meme coins",
        platform: "twitter",
        skill: "high"
    },
    {
        displayName: "MoonShotHunter",
        bio: "Always hunting for the next 100x, rocket ship enthusiast",
        platform: "twitter",
        skill: "medium"
    },
    {
        displayName: "DiamondHands",
        bio: "HODL till the moon, never selling, crypto maximalist",
        platform: "twitter",
        skill: "high"
    },
    {
        displayName: "YTCreatorPro",
        bio: "Content creator focusing on tech reviews and gaming",
        platform: "youtube",
        skill: "medium"
    },
    {
        displayName: "StreamerGirl",
        bio: "Gamer girl streaming daily, loves RPGs and indie games",
        platform: "youtube",
        skill: "low"
    },
    {
        displayName: "TechReviewer",
        bio: "Technology enthusiast reviewing the latest gadgets",
        platform: "youtube",
        skill: "high"
    },
    {
        displayName: "RedditLurker",
        bio: "Professional lurker with occasional witty comments",
        platform: "reddit",
        skill: "medium"
    },
    {
        displayName: "MemeLord420",
        bio: "Dank memes and viral content creator, Reddit moderator",
        platform: "reddit",
        skill: "low"
    },
    {
        displayName: "NewsHunter",
        bio: "Always first to spot trending topics and breaking news",
        platform: "reddit",
        skill: "high"
    },
    {
        displayName: "MusicProducer",
        bio: "Electronic music producer and DJ, creating beats daily",
        platform: "spotify",
        skill: "high"
    },
    {
        displayName: "VibesMaster",
        bio: "Curating the perfect playlists for every mood",
        platform: "spotify",
        skill: "medium"
    },
    {
        displayName: "BeatDropper",
        bio: "Bass lover and festival goer, EDM enthusiast",
        platform: "spotify",
        skill: "low"
    },
    {
        displayName: "AppleFanboy",
        bio: "Apple ecosystem evangelist, first in line for every release",
        platform: "apple",
        skill: "medium"
    },
    {
        displayName: "PodcastAddict",
        bio: "Consuming podcasts 24/7, true crime and tech focused",
        platform: "apple",
        skill: "high"
    },
    {
        displayName: "AudiophileX",
        bio: "High-end audio equipment collector and music purist",
        platform: "apple",
        skill: "low"
    },
    // Multi-platform users
    {
        displayName: "OmniTrader",
        bio: "Cross-platform prediction master, analyzing all trends",
        platform: "all",
        skill: "legendary"
    },
    {
        displayName: "ViralHunter",
        bio: "Spotting viral content before it explodes across platforms",
        platform: "all",
        skill: "high"
    },
    {
        displayName: "TrendAnalyst",
        bio: "Data scientist predicting social media trends",
        platform: "all",
        skill: "high"
    },
    {
        displayName: "LuckyNoob",
        bio: "New to crypto but somehow always gets lucky",
        platform: "all",
        skill: "lucky"
    },
    {
        displayName: "YOLO_Trader",
        bio: "All-in on every bet, high risk high reward lifestyle",
        platform: "all",
        skill: "volatile"
    }
];

// Create fake pools and bets for realistic data
const createFakeData = async () => {
    try {
        console.log('🌱 Starting to seed fake user data...');

        // Temporarily disable the endTime validator for seeding
        const originalValidator = Pool.schema.paths.endTime.validators.find(v => v.message === 'End time must be in the future');
        if (originalValidator) {
            Pool.schema.paths.endTime.validators = Pool.schema.paths.endTime.validators.filter(v => v !== originalValidator);
        }

        // Clear existing fake data (keep real users)
        await User.deleteMany({
            walletAddress: { $regex: /^FAKE_/ }
        });
        await Pool.deleteMany({
            creatorWallet: { $regex: /^FAKE_/ }
        });
        await Bet.deleteMany({
            user: { $regex: /^FAKE_/ }
        });

        const platforms = ['twitter', 'youtube', 'reddit', 'spotify', 'apple'];
        const metrics = {
            twitter: ['likes', 'comments'],
            youtube: ['views', 'likes', 'comments'],
            reddit: ['upvotes', 'comments'],
            spotify: ['plays'],
            apple: ['plays']
        };

        const createdUsers = [];
        const createdPools = [];

        // Create users
        for (let i = 0; i < fakeUsers.length; i++) {
            const userData = fakeUsers[i];
            const walletAddress = `FAKE_${generateWalletAddress()}`;

            // DEBUG: Generate and log avatar URL
            const avatarUrl = generateAvatarUrl(userData.bio);
            console.log(`🎨 Generated avatar URL for ${userData.displayName}: ${avatarUrl}`);

            const user = new User({
                walletAddress,
                displayName: userData.displayName,
                bio: userData.bio,
                avatarUrl: avatarUrl,
                avatarPrompt: userData.bio,
                preferences: {
                    publicProfile: true,
                    notifications: true
                }
            });

            await user.save();

            // DEBUG: Verify avatar URL was saved
            const savedUser = await User.findOne({ walletAddress });
            console.log(`✅ Created user: ${userData.displayName} - Avatar saved: ${savedUser.avatarUrl ? 'YES' : 'NO'}`);

            createdUsers.push({ ...userData, user, walletAddress });
        }

        // Create fake pools for each platform
        for (const platform of platforms) {
            const platformUsers = createdUsers.filter(u =>
                u.platform === platform || u.platform === 'all'
            );

            for (let poolIndex = 0; poolIndex < 15; poolIndex++) {
                const creator = platformUsers[Math.floor(Math.random() * platformUsers.length)];
                const metric = metrics[platform][Math.floor(Math.random() * metrics[platform].length)];

                // Create pool that ended in the past (so we can have winners/losers)
                const endTime = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Up to 7 days ago
                const targetValue = Math.floor(Math.random() * 10000) + 1000;
                const finalValue = Math.floor(targetValue * (0.5 + Math.random() * 1.5)); // Random final value

                const pool = new Pool({
                    postUrl: `https://fake-${platform}.com/post/${poolIndex}`,
                    platform,
                    metricType: metric,
                    targetValue,
                    endTime,
                    creatorWallet: creator.walletAddress,
                    title: `Will this ${platform} ${metric} reach ${targetValue.toLocaleString()}?`,
                    description: `Prediction pool for ${platform} content performance`,
                    status: 'ended',
                    winner: finalValue >= targetValue ? 'favor' : 'against',
                    finalMetric: finalValue,
                    endedAt: endTime,
                    favorAmount: 0,
                    againstAmount: 0
                });

                await pool.save();
                createdPools.push(pool);
            }
        }

        console.log(`✅ Created ${createdPools.length} fake pools`);

        // Create fake bets with realistic patterns
        let totalBets = 0;
        for (const pool of createdPools) {
            const participantCount = Math.floor(Math.random() * 8) + 3; // 3-10 participants per pool
            const participants = createdUsers
                .filter(u => u.platform === pool.platform || u.platform === 'all')
                .sort(() => 0.5 - Math.random())
                .slice(0, participantCount);

            let poolFavorAmount = 0;
            let poolAgainstAmount = 0;

            for (const participant of participants) {
                let betAmount = (Math.random() * 2 + 0.1) * LAMPORTS_PER_SOL; // 0.1-2.1 SOL
                const position = Math.random() > 0.5 ? 'favor' : 'against';

                // Adjust position based on user skill level
                let actualPosition = position;
                if (participant.skill === 'legendary' || participant.skill === 'high') {
                    // Skilled users more likely to pick the winning side
                    actualPosition = pool.winner === 'favor' && Math.random() > 0.3 ? 'favor' :
                        pool.winner === 'against' && Math.random() > 0.3 ? 'against' : position;
                } else if (participant.skill === 'lucky') {
                    // Lucky users somehow always win
                    actualPosition = pool.winner;
                } else if (participant.skill === 'volatile') {
                    // Volatile users make bigger bets
                    betAmount = betAmount * (1 + Math.random() * 2); // Up to 3x bigger bets
                }

                const won = actualPosition === pool.winner;
                const bet = new Bet({
                    poolId: pool._id,
                    user: participant.walletAddress,
                    amount: Math.floor(betAmount),
                    position: actualPosition,
                    transactionSignature: `fake_${Date.now()}_${Math.random()}`,
                    status: won ? 'won' : 'lost',
                    payout: won ? Math.floor(betAmount * (1.5 + Math.random() * 0.8)) : null, // 1.5x to 2.3x payout
                    payoutClaimedAt: won ? pool.endedAt : null,
                    createdAt: new Date(pool.endTime.getTime() - Math.random() * 60 * 60 * 1000) // Bet placed within 1 hour before end
                });

                if (actualPosition === 'favor') {
                    poolFavorAmount += Math.floor(betAmount);
                } else {
                    poolAgainstAmount += Math.floor(betAmount);
                }

                await bet.save();
                totalBets++;
            }

            // Update pool amounts
            pool.favorAmount = poolFavorAmount;
            pool.againstAmount = poolAgainstAmount;
            await pool.save();
        }

        console.log(`✅ Created ${totalBets} fake bets`);

        // DEBUG: Check if bets were actually saved
        const actualBetCount = await Bet.countDocuments({ user: { $regex: /^FAKE_/ } });
        console.log(`🔍 DEBUG: Actual bets in database: ${actualBetCount}`);

        // Update all user statistics
        console.log('📊 Starting to update user statistics...');
        for (let i = 0; i < createdUsers.length; i++) {
            const userData = createdUsers[i];
            console.log(`[${i + 1}/${createdUsers.length}] Updating stats for ${userData.displayName}...`);

            // DEBUG: Check bets for this user before updating stats
            const userBets = await Bet.find({ user: userData.walletAddress });
            console.log(`  📊 Found ${userBets.length} bets for ${userData.displayName}`);

            // Update stats
            await userData.user.updateStats();

            // DEBUG: Check stats after update
            const updatedUser = await User.findOne({ walletAddress: userData.walletAddress });
            console.log(`  ✅ Final stats: ${updatedUser.stats.totalBets} bets, ${updatedUser.stats.winRate}% win rate, ${(updatedUser.stats.totalWinnings / LAMPORTS_PER_SOL).toFixed(3)} SOL`);
        }

        console.log('📊 Updated all user statistics');

        // DEBUG: Final verification
        const usersWithStats = await User.find({
            walletAddress: { $regex: /^FAKE_/ },
            'stats.totalBets': { $gte: 5 }
        });
        console.log(`🎯 DEBUG: Users with 5+ bets: ${usersWithStats.length}/${createdUsers.length}`);

        const allUsers = await User.find({ walletAddress: { $regex: /^FAKE_/ } });
        console.log('📋 All user stats summary:');
        allUsers.forEach(user => {
            console.log(`  ${user.displayName}: ${user.stats.totalBets} bets, ${user.stats.winRate}% win rate`);
        });

        // Add some variety in creation dates (simulate users joining over time)
        for (let i = 0; i < createdUsers.length; i++) {
            const user = createdUsers[i].user;
            const daysAgo = Math.floor(Math.random() * 60); // Up to 60 days ago
            user.createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
            await user.save();
        }

        // Restore the original validator
        if (originalValidator) {
            Pool.schema.paths.endTime.validators.push(originalValidator);
        }

        console.log('🎉 Fake data seeding completed successfully!');
        console.log(`Created ${createdUsers.length} users, ${createdPools.length} pools, and ${totalBets} bets`);

        // Show some statistics
        const topUsers = await User.find({
            walletAddress: { $regex: /^FAKE_/ },
            'preferences.publicProfile': true
        })
            .sort({ 'stats.totalWinnings': -1 })
            .limit(5)
            .select('displayName stats.totalWinnings stats.winRate stats.totalBets');

        console.log('\n🏆 Top 5 Fake Users by Winnings:');
        topUsers.forEach((user, index) => {
            console.log(`${index + 1}. ${user.displayName}: ${(user.stats.totalWinnings / LAMPORTS_PER_SOL).toFixed(3)} SOL (${user.stats.winRate}% win rate, ${user.stats.totalBets} bets)`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding fake data:', error);
        process.exit(1);
    }
};

createFakeData(); 