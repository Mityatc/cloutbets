import mongoose from 'mongoose';
import User from './models/User.js';
import Bet from './models/Bet.js';
import Pool from './models/Pool.js';

mongoose.connect('mongodb://localhost/socialbet');

console.log('🔄 Updating user statistics...');

try {
    const users = await User.find({ walletAddress: { $regex: /^FAKE_/ } });
    console.log(`Found ${users.length} fake users to update`);

    for (let i = 0; i < users.length; i++) {
        const user = users[i];
        console.log(`[${i + 1}/${users.length}] Updating ${user.displayName}...`);

        // Call the updateStats method
        await user.updateStats();

        console.log(`  ✅ ${user.displayName}: ${user.stats.totalBets} bets, ${user.stats.winRate}% win rate, ${(user.stats.totalWinnings / 1000000000).toFixed(3)} SOL winnings`);
    }

    console.log('\n🎉 All user statistics updated successfully!');

    // Now check how many users have 5+ bets
    const activeBettors = await User.countDocuments({ 'stats.totalBets': { $gte: 5 } });
    console.log(`📊 Active bettors (5+ bets): ${activeBettors}`);

    // Show top 5 users
    const topUsers = await User.find({
        walletAddress: { $regex: /^FAKE_/ }
    })
        .sort({ 'stats.totalWinnings': -1 })
        .limit(5)
        .select('displayName stats');

    console.log('\n🏆 Top 5 Users by Winnings:');
    topUsers.forEach((user, index) => {
        console.log(`${index + 1}. ${user.displayName}: ${(user.stats.totalWinnings / 1000000000).toFixed(3)} SOL (${user.stats.winRate}% win rate, ${user.stats.totalBets} bets)`);
    });

} catch (error) {
    console.error('❌ Error updating stats:', error);
}

process.exit(0); 