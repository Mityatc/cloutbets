import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXTwitter, faYoutube, faSpotify, faApple, faRedditAlien } from '@fortawesome/free-brands-svg-icons';
import { faSackDollar, faFire } from '@fortawesome/free-solid-svg-icons';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function Leaderboard() {
    const [allUsers, setAllUsers] = useState([]); // Store all users
    const [displayUsers, setDisplayUsers] = useState([]); // Currently displayed 5 users
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('winnings');
    const [platformTab, setPlatformTab] = useState('all');
    const [currentIndex, setCurrentIndex] = useState(0); // Current starting index for display
    const [animationKey, setAnimationKey] = useState(0); // Force re-animation
    const [animatedChanges, setAnimatedChanges] = useState(new Set());
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchLeaderboard();
        
        // Set up periodic refresh to get latest data
        const interval = setInterval(() => {
            if (!loading) {
                fetchLeaderboard(true); // Silent update
            }
        }, 30000); // Update every 30 seconds

        return () => clearInterval(interval);
    }, [activeTab, platformTab]);

    // Rotation effect - cycle through users every 3 seconds
    useEffect(() => {
        if (allUsers.length <= 5) return; // No rotation needed if 5 or fewer users
        
        const rotationInterval = setInterval(() => {
            setCurrentIndex(prevIndex => {
                // Move one user at a time for flowing effect
                const nextIndex = (prevIndex + 1) % allUsers.length;
                setAnimationKey(prev => prev + 1); // Trigger animation
                return nextIndex;
            });
        }, 1500); // Faster flow for smoother effect

        return () => clearInterval(rotationInterval);
    }, [allUsers.length]);

    // Update displayed users when currentIndex or allUsers change
    useEffect(() => {
        if (allUsers.length > 0) {
            const newDisplayUsers = [];
            // Show 5 users for the visible area
            for (let i = 0; i < 5; i++) {
                const userIndex = (currentIndex + i) % allUsers.length;
                newDisplayUsers.push({
                    ...allUsers[userIndex],
                    displayIndex: i
                });
            }
            setDisplayUsers(newDisplayUsers);
        }
    }, [currentIndex, allUsers]);

    const fetchLeaderboard = async (silent = false) => {
        if (!silent) setLoading(true);
        setError(null);

        const endpoint = platformTab === 'all' 
            ? `${API_URL}/users/leaderboard?type=${activeTab}&limit=50` // Get more users for rotation
            : `${API_URL}/users/leaderboard/${platformTab}?limit=50`;

        console.log('Fetching leaderboard from:', endpoint);

        try {
            const response = await fetch(endpoint);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('Leaderboard response:', data);

            if (data.success && data.leaderboard) {
                setAllUsers(data.leaderboard);
                setCurrentIndex(0); // Reset to start when data changes
                setAnimationKey(prev => prev + 1);
            } else {
                setAllUsers([]);
            }
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
            setError(error.message);
            setAllUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const getPlatformEmoji = (platform) => {
        const emojis = {
            twitter: <FontAwesomeIcon icon={faXTwitter} className="text-current" />,
            youtube: <FontAwesomeIcon icon={faYoutube} className="text-current" />,
            reddit: <FontAwesomeIcon icon={faRedditAlien} className="text-current" />,
            spotify: <FontAwesomeIcon icon={faSpotify} className="text-current" />,
            apple: <FontAwesomeIcon icon={faApple} className="text-current" />
        };
        return emojis[platform] || '🌐';
    };

    const getRankIcon = (rank) => {
        switch (rank) {
            case 1: return '👑';
            case 2: return '🥈';
            case 3: return '🥉';
            default: return `#${rank}`;
        }
    };

    const getRankColor = (rank) => {
        switch (rank) {
            case 1: return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
            case 2: return 'text-gray-300 bg-gray-500/20 border-gray-500/30';
            case 3: return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
            default: return 'text-gray-400 bg-gray-600/20 border-gray-600/30';
        }
    };

    const formatStat = (value, type) => {
        switch (type) {
            case 'winnings':
            case 'netProfit':
                return `${value >= 0 ? '+' : ''}${value?.toFixed(3)} SOL`;
            case 'winRate':
                return `${value}%`;
            default:
                return value;
        }
    };

    const getStatLabel = (type, platformMode = false) => {
        if (platformMode) {
            return 'Net Profit';
        }
        switch (type) {
            case 'winnings': return 'Total Winnings';
            case 'winRate': return 'Win Rate';
            case 'streak': return 'Best Streak';
            case 'totalBets': return 'Total Bets';
            default: return 'Score';
        }
    };

    const getStatValue = (user, type, platformMode = false) => {
        if (platformMode) {
            return user.stats.netProfit;
        }
        switch (type) {
            case 'winnings': return user.stats.totalWinnings;
            case 'winRate': return user.stats.winRate;
            case 'streak': return user.stats.bestStreak;
            case 'totalBets': return user.stats.totalBets;
            default: return 0;
        }
    };

    // Helper function to clean wallet address by removing FAKE_ prefix
    const cleanWalletAddress = (walletAddress) => {
        if (!walletAddress) return '';
        // Remove FAKE_ prefix if it exists
        const cleaned = walletAddress.replace(/^FAKE_/, '');
        return cleaned;
    };

    const tabs = [
        { id: 'winnings', label: 'Top Earners', icon: <FontAwesomeIcon icon={faSackDollar} /> },
        { id: 'winRate', label: 'Best Win Rate', icon: '🎯' },
        { id: 'streak', label: 'Longest Streaks', icon: '🔥' },
        { id: 'totalBets', label: 'Most Active', icon: '⚡' }
    ];

    const platformTabs = [
        { id: 'all', label: 'All Platforms', icon: '🌐' },
        { id: 'twitter', label: 'Twitter', icon: <FontAwesomeIcon icon={faXTwitter} /> },
        { id: 'youtube', label: 'YouTube', icon: <FontAwesomeIcon icon={faYoutube} /> },
        { id: 'reddit', label: 'Reddit', icon: <FontAwesomeIcon icon={faRedditAlien} /> },
        { id: 'spotify', label: 'Spotify', icon: <FontAwesomeIcon icon={faSpotify} /> },
        { id: 'apple', label: 'Music', icon: <><FontAwesomeIcon icon={faApple} /> </> }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pt-20">
            <div className="container mx-auto px-6 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-white mb-4">🏆 Leaderboards</h1>
                    <p className="text-gray-400 text-lg">See who's dominating the CloutBets arena</p>
                    {/* Live indicator */}
                    <div className="flex items-center justify-center gap-2 mt-4">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-green-400 text-sm font-medium">Live Rankings</span>
                    </div>
                </div>

                {/* Platform Tabs */}
                <div className="mb-6">
                    <div className="flex flex-wrap justify-center gap-2">
                        {platformTabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setPlatformTab(tab.id)}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                                    platformTab === tab.id
                                        ? 'bg-cyan-500 text-white shadow-lg transform scale-105'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                <span>{tab.icon}</span>
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Category Tabs - Only show for 'all' platform */}
                {platformTab === 'all' && (
                    <div className="mb-8">
                        <div className="flex flex-wrap justify-center gap-2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
                                        activeTab === tab.id
                                            ? 'bg-gradient-to-r from-cyan-500 to-green-500 text-white shadow-lg transform scale-105'
                                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                    }`}
                                >
                                    <span className="text-xl">{tab.icon}</span>
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Leaderboard Content */}
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8">
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
                            <p className="text-gray-400">Loading leaderboard...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">⚠️</div>
                            <h3 className="text-xl font-semibold text-red-400 mb-4">Connection Error</h3>
                            <p className="text-gray-400 mb-2">
                                Unable to connect to the backend server
                            </p>
                            <p className="text-gray-500 text-sm mb-6">
                                Error: {error}
                            </p>
                            <p className="text-gray-400 mb-6">
                                Make sure the backend server is running on port 3001, or try:
                            </p>
                            <div className="flex flex-wrap justify-center gap-3 mb-4">
                                <button
                                    onClick={() => fetchLeaderboard()}
                                    className="bg-cyan-500 hover:bg-cyan-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                >
                                    🔄 Retry
                                </button>
                            </div>
                            <div className="text-left bg-gray-900/50 rounded-lg p-4 max-w-md mx-auto">
                                <p className="text-gray-300 text-sm mb-2">Backend setup:</p>
                                <code className="text-green-400 text-xs block">cd backend</code>
                                <code className="text-green-400 text-xs block">node scripts/seedUsers.js</code>
                                <code className="text-green-400 text-xs block">node server.js</code>
                            </div>
                        </div>
                    ) : displayUsers.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">🚀</div>
                            <h3 className="text-xl font-semibold text-white mb-4">Ready for Takeoff!</h3>
                            <p className="text-gray-400 mb-6">
                                {platformTab === 'all' 
                                    ? 'The competition is about to begin. Be the first to place some predictions and claim your spot on the leaderboard!'
                                    : `The ${platformTab} arena awaits its first champions. Create a prediction pool and start the competition!`
                                }
                            </p>
                            <div className="flex flex-wrap justify-center gap-3">
                                <a
                                    href="/pools"
                                    className="bg-cyan-500 hover:bg-cyan-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                >
                                    Explore Pools
                                </a>
                                <a
                                    href="/create"
                                    className="bg-green-500 hover:bg-green-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                >
                                    Create First Pool
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                    {platformTab === 'all' ? (
                                        <>
                                            <span className="text-3xl">{tabs.find(t => t.id === activeTab)?.icon}</span>
                                            {tabs.find(t => t.id === activeTab)?.label}
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-3xl">{getPlatformEmoji(platformTab)}</span>
                                            {platformTab.charAt(0).toUpperCase() + platformTab.slice(1)} Leaders
                                        </>
                                    )}
                                </h2>
                                <div className="text-sm text-gray-400">
                                    {displayUsers.length} {displayUsers.length === 1 ? 'competitor' : 'competitors'}
                                </div>
                            </div>

                            {/* Leaderboard List */}
                            <div className="relative overflow-hidden" style={{ height: '420px' }}> {/* Fixed height container */}
                                {/* Flowing indicator */}
                                {allUsers.length > 7  && (
                                    <div className="absolute -top-9 right-0 flex items-center gap-2 text-sm text-cyan-400 z-10">
                                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                                        <span className="animate-pulse">⬆️</span>
                                        <span className="text-xs">Flowing</span>
                                    </div>
                                )}
                                
                                {/* Infinite scroll container */}
                                <div className="flow-container h-full">
                                    <div className={`scroll-content flex flex-col ${allUsers.length > 5 ? 'animate-scroll-up' : ''}`}>
                                        {/* First set of users */}
                                        {displayUsers.map((user, index) => (
                                            <div
                                                key={`first-${user.walletAddress}-${currentIndex}-${index}`}
                                                className={`${getRankColor(user.rank)} flex items-center gap-4 p-4 rounded-xl border hover:scale-[1.02] hover:z-10 mb-4 flex-shrink-0`}
                                                style={{ height: '64px' }}
                                            >
                                                {/* Rank */}
                                                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-black/20 border border-current relative">
                                                    <span className="text-lg font-bold">
                                                        {getRankIcon(user.rank)}
                                                    </span>
                                                    {/* Trending indicator for top 3 */}
                                                    {user.rank <= 3 && (
                                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
                                                    )}
                                                </div>

                                                {/* Avatar */}
                                                <div className="flex-shrink-0">
                                                    {user.avatarUrl ? (
                                                        <img
                                                            src={user.avatarUrl}
                                                            alt={user.displayName}
                                                            className="w-12 h-12 rounded-full border-2 border-current shadow-lg object-cover transition-transform hover:scale-110"
                                                            onError={(e) => {
                                                                e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.walletAddress}`;
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-full border-2 border-current bg-black/20 flex items-center justify-center">
                                                            <span className="text-lg">👤</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* User Info */}
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-white font-semibold truncate flex items-center gap-2">
                                                        {user.displayName}
                                                        {/* Hot streak indicator */}
                                                        {user.stats.currentStreak >= 3 && (
                                                            <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full animate-pulse">
                                                                🔥 {user.stats.currentStreak}
                                                            </span>
                                                        )}
                                                    </h3>
                                                    <p className="text-xs text-gray-400 truncate">
                                                        {(() => {
                                                            const cleaned = cleanWalletAddress(user.walletAddress);
                                                            return `${cleaned.slice(0, 16)}...${cleaned.slice(-8)}`;
                                                        })()}
                                                    </p>
                                                </div>

                                                {/* Stats */}
                                                <div className="flex-shrink-0 text-right">
                                                    <div className="text-xl font-bold text-white">
                                                        {formatStat(getStatValue(user, activeTab, platformTab !== 'all'), activeTab)}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {getStatLabel(activeTab, platformTab !== 'all')}
                                                    </div>
                                                </div>

                                                {/* Additional Stats */}
                                                <div className="hidden md:flex flex-col text-right text-sm gap-1">
                                                    <div className="text-gray-300">
                                                        {user.stats.totalBets} bets
                                                    </div>
                                                    <div className="text-gray-400">
                                                        {user.stats.winRate || 0}% win rate
                                                    </div>
                                                    {user.stats.favoritePlatform && platformTab === 'all' && (
                                                        <div className="text-gray-400 flex items-center gap-1 justify-end">
                                                            <span>{getPlatformEmoji(user.stats.favoritePlatform)}</span>
                                                            <span className="text-xs">{user.stats.favoritePlatform}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Flow direction indicator */}
                                                <div className="flex-shrink-0">
                                                    <div className="text-cyan-400">
                                                        📈
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        
                                        {/* Duplicate set for seamless loop - only show if we have more than 5 users */}
                                        {allUsers.length > 5 && displayUsers.map((user, index) => (
                                            <div
                                                key={`second-${user.walletAddress}-${currentIndex}-${index}`}
                                                className={`${getRankColor(user.rank)} flex items-center gap-4 p-4 rounded-xl border hover:scale-[1.02] hover:z-10 mb-4 flex-shrink-0`}
                                                style={{ height: '64px' }}
                                            >
                                                {/* Rank */}
                                                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-black/20 border border-current relative">
                                                    <span className="text-lg font-bold">
                                                        {getRankIcon(user.rank)}
                                                    </span>
                                                    {/* Trending indicator for top 3 */}
                                                    {user.rank <= 3 && (
                                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
                                                    )}
                                                </div>

                                                {/* Avatar */}
                                                <div className="flex-shrink-0">
                                                    {user.avatarUrl ? (
                                                        <img
                                                            src={user.avatarUrl}
                                                            alt={user.displayName}
                                                            className="w-12 h-12 rounded-full border-2 border-current shadow-lg object-cover transition-transform hover:scale-110"
                                                            onError={(e) => {
                                                                e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.walletAddress}`;
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-full border-2 border-current bg-black/20 flex items-center justify-center">
                                                            <span className="text-lg">👤</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* User Info */}
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-white font-semibold truncate flex items-center gap-2">
                                                        {user.displayName}
                                                        {/* Hot streak indicator */}
                                                        {user.stats.currentStreak >= 3 && (
                                                            <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full animate-pulse">
                                                                🔥 {user.stats.currentStreak}
                                                            </span>
                                                        )}
                                                    </h3>
                                                    <p className="text-xs text-gray-400 truncate">
                                                        {(() => {
                                                            const cleaned = cleanWalletAddress(user.walletAddress);
                                                            return `${cleaned.slice(0, 16)}...${cleaned.slice(-8)}`;
                                                        })()}
                                                    </p>
                                                </div>

                                                {/* Stats */}
                                                <div className="flex-shrink-0 text-right">
                                                    <div className="text-xl font-bold text-white">
                                                        {formatStat(getStatValue(user, activeTab, platformTab !== 'all'), activeTab)}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {getStatLabel(activeTab, platformTab !== 'all')}
                                                    </div>
                                                </div>

                                                {/* Additional Stats */}
                                                <div className="hidden md:flex flex-col text-right text-sm gap-1">
                                                    <div className="text-gray-300">
                                                        {user.stats.totalBets} bets
                                                    </div>
                                                    <div className="text-gray-400">
                                                        {user.stats.winRate || 0}% win rate
                                                    </div>
                                                    {user.stats.favoritePlatform && platformTab === 'all' && (
                                                        <div className="text-gray-400 flex items-center gap-1 justify-end">
                                                            <span>{getPlatformEmoji(user.stats.favoritePlatform)}</span>
                                                            <span className="text-xs">{user.stats.favoritePlatform}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Flow direction indicator */}
                                                <div className="flex-shrink-0">
                                                    <div className="text-cyan-400">
                                                        📈
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* CTA Section */}
                {!loading && displayUsers.length > 0 && (
                    <div className="mt-8 text-center">
                        <div className="bg-gradient-to-r from-cyan-600/20 to-green-600/20 border border-cyan-500/30 rounded-xl p-6">
                            <h3 className="text-xl font-bold text-white mb-2">🎯 Ready to Compete?</h3>
                            <p className="text-gray-300 mb-4">
                                Join the arena and prove your prediction skills. Climb the ranks and become a CloutBets legend!
                            </p>
                            <div className="flex flex-wrap justify-center gap-3">
                                <a
                                    href="/pools"
                                    className="bg-cyan-500 hover:bg-cyan-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                >
                                    Join Competition
                                </a>
                                <a
                                    href="/create"
                                    className="bg-green-500 hover:bg-green-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                >
                                    Create Challenge
                                </a>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* CSS for animations */}
            <style jsx>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                /* Improved mask for smoother fade */
                .flow-container {
                    mask: linear-gradient(to bottom, 
                        transparent 0%, 
                        rgba(0,0,0,0.1) 5%, 
                        black 15%, 
                        black 85%, 
                        rgba(0,0,0,0.1) 95%, 
                        transparent 100%);
                    -webkit-mask: linear-gradient(to bottom, 
                        transparent 0%, 
                        rgba(0,0,0,0.1) 5%, 
                        black 15%, 
                        black 85%, 
                        rgba(0,0,0,0.1) 95%, 
                        transparent 100%);
                }
                
                /* Infinite scroll animation */
                @keyframes scrollUpContinuous {
                    0% {
                        transform: translateY(0);
                    }
                    100% {
                        transform: translateY(-50%);
                    }
                }
                
                .animate-scroll-up {
                    animation: scrollUpContinuous 7.5s linear infinite;
                    will-change: transform;
                    backface-visibility: hidden;
                    transform-style: preserve-3d;
                }
                
                /* Smooth transitions for all elements */
                .transition-transform {
                    transition: transform 0.3s ease;
                }
                
                /* Ensure smooth scrolling and no jank */
                .scroll-content > div {
                    will-change: transform;
                    backface-visibility: hidden;
                }
                
                /* Smooth transitions for rank changes */
                .rank-transition {
                    transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                /* Glowing effect for active users */
                .user-glow {
                    box-shadow: 0 0 20px rgba(6, 182, 212, 0.3);
                }
                
                /* Pulse animation for indicators */
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.7;
                    }
                }
                
                .animate-pulse {
                    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
            `}</style>
        </div>
    );
}

export default Leaderboard; 