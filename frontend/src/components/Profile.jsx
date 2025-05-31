import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXTwitter, faYoutube, faSpotify, faApple, faRedditAlien } from '@fortawesome/free-brands-svg-icons';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function Profile() {
    const { publicKey, connected } = useWallet();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editForm, setEditForm] = useState({
        displayName: '',
        bio: ''
    });
    const [stats, setStats] = useState(null);
    const [generatingAvatar, setGeneratingAvatar] = useState(false);

    useEffect(() => {
        if (connected && publicKey) {
            fetchUserProfile();
            fetchUserStats();
        }
    }, [connected, publicKey]);

    const fetchUserProfile = async () => {
        try {
            const response = await fetch(`${API_URL}/users/${publicKey.toString()}/profile`);
            const data = await response.json();
            
            if (data.success) {
                setUser(data.user);
                setEditForm({
                    displayName: data.user.displayName || '',
                    bio: data.user.bio || ''
                });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserStats = async () => {
        try {
            const response = await fetch(`${API_URL}/users/${publicKey.toString()}/stats`);
            const data = await response.json();
            
            if (data.success) {
                setStats(data.stats);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const response = await fetch(`${API_URL}/users/${publicKey.toString()}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(editForm)
            });
            
            const data = await response.json();
            
            if (data.success) {
                setUser(data.user);
                setEditing(false);
                // If avatar was generated, refresh the page to show it
                if (data.user.avatarUrl !== user?.avatarUrl) {
                    setTimeout(() => window.location.reload(), 1000);
                }
            }
        } catch (error) {
            console.error('Error updating profile:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleRegenerateAvatar = async () => {
        if (!editForm.bio.trim()) {
            alert('Please add a bio first to generate an avatar!');
            return;
        }
        
        setGeneratingAvatar(true);
        try {
            const response = await fetch(`${API_URL}/users/${publicKey.toString()}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...editForm,
                    regenerateAvatar: true
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                setUser(data.user);
                // Refresh to show new avatar
                setTimeout(() => window.location.reload(), 2000);
            }
        } catch (error) {
            console.error('Error regenerating avatar:', error);
        } finally {
            setGeneratingAvatar(false);
        }
    };

    const getPlatformEmoji = (platform) => {
        const emojis = {
            twitter: <FontAwesomeIcon icon={faXTwitter} />,
            youtube: <FontAwesomeIcon icon={faYoutube} />,
            reddit: <FontAwesomeIcon icon={faRedditAlien} />,
            spotify: <FontAwesomeIcon icon={faSpotify} />,
            apple: <FontAwesomeIcon icon={faApple} />
        };
        return emojis[platform] || '🌐';
    };

    if (!connected) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pt-20">
                <div className="container mx-auto px-6 py-20 text-center">
                    <h1 className="text-4xl font-bold text-white mb-6">Connect Your Wallet</h1>
                    <p className="text-gray-400 text-lg">Please connect your wallet to view your profile</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pt-20">
                <div className="container mx-auto px-6 py-20 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto"></div>
                    <p className="text-gray-400 mt-4">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pt-20">
            <div className="container mx-auto px-6 py-8">
                {/* Profile Header */}
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8 mb-8">
                    <div className="flex flex-col md:flex-row items-start gap-8">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            <div className="relative">
                                {user?.avatarUrl ? (
                                    <img
                                        src={user.avatarUrl}
                                        alt="Profile Avatar"
                                        className="w-32 h-32 rounded-full border-4 border-cyan-400 shadow-lg object-cover"
                                        onError={(e) => {
                                            e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${publicKey.toString()}`;
                                        }}
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-full border-4 border-gray-600 bg-gray-700 flex items-center justify-center">
                                        <span className="text-4xl">👤</span>
                                    </div>
                                )}
                                
                                {editing && (
                                    <button
                                        onClick={handleRegenerateAvatar}
                                        disabled={generatingAvatar || !editForm.bio.trim()}
                                        className="absolute -bottom-2 -right-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-full p-2 shadow-lg transition-colors"
                                        title="Generate new avatar from bio"
                                    >
                                        {generatingAvatar ? (
                                            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                        ) : (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                            </svg>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Profile Info */}
                        <div className="flex-1 min-w-0">
                            {editing ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
                                        <input
                                            type="text"
                                            value={editForm.displayName}
                                            onChange={(e) => setEditForm({...editForm, displayName: e.target.value})}
                                            placeholder="Enter your display name"
                                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                                            maxLength={50}
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Bio <span className="text-cyan-400">(used to generate your avatar)</span>
                                        </label>
                                        <textarea
                                            value={editForm.bio}
                                            onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                                            placeholder="Tell us about yourself... (e.g., 'I'm a crypto trader who loves gaming and sci-fi')"
                                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                                            rows={3}
                                            maxLength={500}
                                        />
                                        <p className="text-xs text-gray-400 mt-1">{editForm.bio.length}/500 characters</p>
                                    </div>
                                    
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSaveProfile}
                                            disabled={saving}
                                            className="bg-green-500 hover:bg-green-400 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
                                        >
                                            {saving ? (
                                                <>
                                                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                                    Saving...
                                                </>
                                            ) : (
                                                'Save Profile'
                                            )}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditing(false);
                                                setEditForm({
                                                    displayName: user?.displayName || '',
                                                    bio: user?.bio || ''
                                                });
                                            }}
                                            className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <h1 className="text-3xl font-bold text-white">
                                            {user?.displayName || `Player ${publicKey.toString().slice(0, 8)}...`}
                                        </h1>
                                        <button
                                            onClick={() => setEditing(true)}
                                            className="bg-cyan-500 hover:bg-cyan-400 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                            Edit Profile
                                        </button>
                                    </div>
                                    
                                    <p className="text-gray-400 text-sm mb-2">
                                        Wallet: {publicKey.toString().slice(0, 16)}...{publicKey.toString().slice(-8)}
                                    </p>
                                    
                                    {user?.bio && (
                                        <p className="text-gray-300 mb-4 leading-relaxed">{user.bio}</p>
                                    )}
                                    
                                    <div className="flex items-center gap-4 text-sm text-gray-400">
                                        <span>Joined {new Date(user?.createdAt).toLocaleDateString()}</span>
                                        {user?.stats?.favoritePlatform && (
                                            <span className="flex items-center gap-1">
                                                Favorite: {getPlatformEmoji(user.stats.favoritePlatform)} {user.stats.favoritePlatform}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 rounded-xl p-6">
                            <div className="text-3xl font-bold text-blue-400 mb-2">{stats.totalBets}</div>
                            <div className="text-blue-300 font-medium mb-1">Total Bets</div>
                            <div className="text-xs text-gray-400">
                                {stats.totalAmountBet ? `${stats.totalAmountBet.toFixed(2)} SOL bet` : 'No bets yet'}
                            </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 rounded-xl p-6">
                            <div className="text-3xl font-bold text-green-400 mb-2">{stats.winRate}%</div>
                            <div className="text-green-300 font-medium mb-1">Win Rate</div>
                            <div className="text-xs text-gray-400">
                                {stats.totalBets > 0 ? `${Math.round(stats.totalBets * stats.winRate / 100)} wins` : 'No wins yet'}
                            </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 border border-purple-500/30 rounded-xl p-6">
                            <div className="text-3xl font-bold text-purple-400 mb-2">{stats.currentStreak}</div>
                            <div className="text-purple-300 font-medium mb-1">Current Streak</div>
                            <div className="text-xs text-gray-400">
                                Best: {stats.bestStreak} {stats.bestStreak === 1 ? 'win' : 'wins'}
                            </div>
                        </div>
                        
                        <div className={`bg-gradient-to-br rounded-xl p-6 border ${
                            stats.netProfit >= 0 
                                ? 'from-cyan-600/20 to-cyan-800/20 border-cyan-500/30' 
                                : 'from-red-600/20 to-red-800/20 border-red-500/30'
                        }`}>
                            <div className={`text-3xl font-bold mb-2 ${
                                stats.netProfit >= 0 ? 'text-cyan-400' : 'text-red-400'
                            }`}>
                                {stats.netProfit >= 0 ? '+' : ''}{stats.netProfit?.toFixed(3)} SOL
                            </div>
                            <div className={`font-medium mb-1 ${
                                stats.netProfit >= 0 ? 'text-cyan-300' : 'text-red-300'
                            }`}>
                                Net Profit
                            </div>
                            <div className="text-xs text-gray-400">
                                {stats.netProfit >= 0 ? '🚀 Profitable trader' : '📉 Learning phase'}
                            </div>
                        </div>
                    </div>
                )}

                {/* Platform Breakdown */}
                {stats?.platformBreakdown && Object.keys(stats.platformBreakdown).length > 0 && (
                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8">
                        <h2 className="text-2xl font-bold text-white mb-6">Platform Performance</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Object.entries(stats.platformBreakdown).map(([platform, data]) => (
                                <div key={platform} className="bg-gray-700/50 rounded-lg p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-2xl">{getPlatformEmoji(platform)}</span>
                                        <span className="text-white font-semibold capitalize">{platform}</span>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-300">Bets:</span>
                                            <span className="text-white">{data.bets}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-300">Wins:</span>
                                            <span className="text-green-400">{data.wins}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-300">Losses:</span>
                                            <span className="text-red-400">{data.losses}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-300">Win Rate:</span>
                                            <span className="text-cyan-400">
                                                {data.bets > 0 ? Math.round(data.wins / data.bets * 100) : 0}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Profile; 