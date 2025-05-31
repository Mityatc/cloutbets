import mongoose from 'mongoose';
import User from './models/User.js';

mongoose.connect('mongodb://localhost/socialbet');

console.log('🔍 Checking fake users...');

const users = await User.find({ walletAddress: { $regex: /^FAKE_/ } }).limit(5);

console.log(`Found ${users.length} fake users`);

for (const user of users) {
    console.log(`\nUser: ${user.displayName}`);
    console.log(`  Wallet: ${user.walletAddress}`);
    console.log(`  Total Bets: ${user.stats?.totalBets || 0}`);
    console.log(`  Total Winnings: ${user.stats?.totalWinnings || 0}`);
    console.log(`  Public Profile: ${user.preferences?.publicProfile}`);
    console.log(`  Win Rate: ${user.stats?.winRate || 0}%`);
}

// Check leaderboard query specifically
console.log('\n🎯 Checking leaderboard query...');
const leaderboardUsers = await User.find({
    'stats.totalBets': { $gte: 5 },
    'preferences.publicProfile': true
}).limit(10);

console.log(`Found ${leaderboardUsers.length} users matching leaderboard criteria`);

for (const user of leaderboardUsers) {
    console.log(`  - ${user.displayName}: ${user.stats.totalBets} bets, ${user.stats.winRate}% win rate`);
}

process.exit(0); 