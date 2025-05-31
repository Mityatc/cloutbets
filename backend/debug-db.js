import mongoose from 'mongoose';
import User from './models/User.js';
import Bet from './models/Bet.js';
import Pool from './models/Pool.js';

console.log('🔍 Connecting to database...');
await mongoose.connect('mongodb://localhost/socialbet');

console.log('\n📊 DATABASE STATE ANALYSIS\n');

// Check users
const totalUsers = await User.countDocuments();
const fakeUsers = await User.countDocuments({ walletAddress: { $regex: /^FAKE_/ } });
console.log(`👥 Users: ${fakeUsers} fake users out of ${totalUsers} total`);

// Check bets
const totalBets = await Bet.countDocuments();
const fakeBets = await Bet.countDocuments({ user: { $regex: /^FAKE_/ } });
console.log(`🎲 Bets: ${fakeBets} fake bets out of ${totalBets} total`);

// Check pools
const totalPools = await Pool.countDocuments();
const fakePools = await Pool.countDocuments({ creatorWallet: { $regex: /^FAKE_/ } });
console.log(`🏊 Pools: ${fakePools} fake pools out of ${totalPools} total`);

// Analyze users in detail
console.log('\n🔍 USER ANALYSIS:');
const users = await User.find({ walletAddress: { $regex: /^FAKE_/ } }).limit(5);

for (const user of users) {
    console.log(`\n👤 ${user.displayName} (${user.walletAddress})`);
    console.log(`   Stats: ${JSON.stringify(user.stats, null, 2)}`);
    console.log(`   Preferences: ${JSON.stringify(user.preferences, null, 2)}`);

    // Check actual bets
    const userBets = await Bet.find({ user: user.walletAddress });
    console.log(`   Actual bets in DB: ${userBets.length}`);

    if (userBets.length > 0) {
        const wonBets = userBets.filter(b => b.status === 'won');
        const lostBets = userBets.filter(b => b.status === 'lost');
        console.log(`   Bet breakdown: ${wonBets.length} won, ${lostBets.length} lost`);

        // Check if user meets leaderboard criteria
        const meetsMinBets = user.stats.totalBets >= 5;
        const hasPublicProfile = user.preferences.publicProfile === true;
        console.log(`   Meets criteria: minBets(${meetsMinBets}), public(${hasPublicProfile})`);
    }
}

// Check leaderboard query
console.log('\n🏆 LEADERBOARD QUERY TEST:');
const leaderboardUsers = await User.find({
    'stats.totalBets': { $gte: 5 },
    'preferences.publicProfile': true
}).limit(10);

console.log(`Found ${leaderboardUsers.length} users meeting leaderboard criteria:`);
leaderboardUsers.forEach(user => {
    console.log(`  - ${user.displayName}: ${user.stats.totalBets} bets, ${user.stats.winRate}% win rate`);
});

console.log('\n✅ Analysis complete');
await mongoose.disconnect();
process.exit(0); 