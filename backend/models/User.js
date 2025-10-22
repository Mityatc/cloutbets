import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    walletAddress: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    displayName: {
        type: String,
        maxlength: [50, 'Display name cannot exceed 50 characters'],
        default: null
    },
    bio: {
        type: String,
        maxlength: [500, 'Bio cannot exceed 500 characters'],
        default: null
    },
    avatarUrl: {
        type: String,
        default: null
    },
    avatarPrompt: {
        type: String,
        default: null
    },

    // X (Twitter) Authentication
    xAuth: {
        userId: {
            type: String,
            default: null
        },
        username: {
            type: String,
            default: null
        },
        name: {
            type: String,
            default: null
        },
        profileImageUrl: {
            type: String,
            default: null
        },
        verified: {
            type: Boolean,
            default: false
        },
        followersCount: {
            type: Number,
            default: 0
        },
        accessToken: {
            type: String,
            default: null
        },
        refreshToken: {
            type: String,
            default: null
        },
        tokenExpiresAt: {
            type: Date,
            default: null
        }
    },

    // Statistics
    stats: {
        totalBets: {
            type: Number,
            default: 0
        },
        totalWinnings: {
            type: Number,
            default: 0
        },
        totalLosses: {
            type: Number,
            default: 0
        },
        winRate: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },
        bestStreak: {
            type: Number,
            default: 0
        },
        currentStreak: {
            type: Number,
            default: 0
        },
        totalPoolsCreated: {
            type: Number,
            default: 0
        },
        favoritePlatform: {
            type: String,
            enum: ['twitter', 'youtube', 'reddit', 'spotify', 'apple'],
            default: null
        }
    },

    // Platform-specific preferences
    preferences: {
        notifications: {
            type: Boolean,
            default: true
        },
        publicProfile: {
            type: Boolean,
            default: true
        }
    },

    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt field before saving
userSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

// Add methods to calculate statistics
userSchema.methods.updateStats = async function () {
    console.log(`🔄 Updating stats for ${this.displayName || this.walletAddress}...`);

    // DEBUG: Check if models are available
    const Bet = mongoose.model('Bet');
    const Pool = mongoose.model('Pool');

    if (!Bet || !Pool) {
        console.error('❌ Models not loaded properly');
        return;
    }

    // Get all bets for this user
    console.log(`🔍 Searching for bets with user: ${this.walletAddress}`);
    const userBets = await Bet.find({ user: this.walletAddress });
    console.log(`  Found ${userBets.length} bets`);

    // DEBUG: Show some sample bets
    if (userBets.length > 0) {
        console.log(`  Sample bet: ${JSON.stringify({
            user: userBets[0].user,
            status: userBets[0].status,
            amount: userBets[0].amount,
            payout: userBets[0].payout
        })}`);
    }

    // Calculate total bets
    this.stats.totalBets = userBets.length;

    // Calculate winnings and losses
    const wonBets = userBets.filter(bet => bet.status === 'won');
    const lostBets = userBets.filter(bet => bet.status === 'lost');

    this.stats.totalWinnings = wonBets.reduce((sum, bet) => sum + (bet.payout || 0), 0);
    this.stats.totalLosses = lostBets.reduce((sum, bet) => sum + bet.amount, 0);

    // Calculate win rate - FIX: Convert to number
    if (this.stats.totalBets > 0) {
        this.stats.winRate = parseFloat(((wonBets.length / this.stats.totalBets) * 100).toFixed(1));
    } else {
        this.stats.winRate = 0;
    }

    // Calculate current and best streak
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;

    // Sort bets by creation date (newest first)
    const sortedBets = userBets
        .filter(bet => bet.status === 'won' || bet.status === 'lost')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    for (let i = 0; i < sortedBets.length; i++) {
        if (sortedBets[i].status === 'won') {
            tempStreak++;
            if (i === 0) currentStreak = tempStreak; // Current streak from newest bets
            bestStreak = Math.max(bestStreak, tempStreak);
        } else {
            if (i === 0) currentStreak = 0; // Current streak broken
            tempStreak = 0;
        }
    }

    this.stats.currentStreak = currentStreak;
    this.stats.bestStreak = bestStreak;

    // Calculate total pools created
    const poolsCreated = await Pool.countDocuments({ creatorWallet: this.walletAddress });
    this.stats.totalPoolsCreated = poolsCreated;

    // Calculate favorite platform (most bet on)
    const platformCounts = {};
    for (const bet of userBets) {
        const pool = await Pool.findById(bet.poolId);
        if (pool) {
            platformCounts[pool.platform] = (platformCounts[pool.platform] || 0) + 1;
        }
    }

    if (Object.keys(platformCounts).length > 0) {
        this.stats.favoritePlatform = Object.keys(platformCounts).reduce((a, b) =>
            platformCounts[a] > platformCounts[b] ? a : b
        );
    }

    console.log(`  ✅ Stats calculated: ${this.stats.totalBets} bets, ${this.stats.winRate}% win rate, ${(this.stats.totalWinnings / 1000000000).toFixed(3)} SOL`);

    // DEBUG: Check stats before saving
    console.log(`  💾 Saving user with stats: ${JSON.stringify({
        totalBets: this.stats.totalBets,
        totalWinnings: this.stats.totalWinnings,
        winRate: this.stats.winRate,
        publicProfile: this.preferences.publicProfile
    })}`);

    await this.save();

    console.log(`  ✅ User saved successfully`);
};

const User = mongoose.model('User', userSchema);

export default User; 