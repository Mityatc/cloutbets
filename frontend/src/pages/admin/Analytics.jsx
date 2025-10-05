import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
// TEMPORARY: Using mock wallet for standalone testing
// TODO: Re-enable real wallet when backend is available
// import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletAdapter } from '../../hooks/useMockWallet';
import { 
    getAdminStats, 
    getAdminRecentActivity,
    verifyAdminAccess 
} from '../../services/api.js';
// TEMPORARY: Import mock API for standalone testing
import { 
    mockGetAdminStats, 
    mockGetAdminRecentActivity,
    mockVerifyAdminAccess 
} from '../../services/mockApi.js';

const Analytics = () => {
    // TEMPORARY: Using mock wallet for standalone testing
    const { publicKey } = useWalletAdapter();
    const location = useLocation();
    const [stats, setStats] = useState(null);
    const [recentActivity, setRecentActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const checkAdminAccess = async () => {
            // TEMPORARY: Bypass wallet check for standalone testing
            // TODO: Re-enable wallet check when backend is available
            console.log('🔧 MOCK: Bypassing wallet and admin checks for standalone testing');
            
            // Always allow access in mock mode
            setIsAdmin(true);
            await loadAnalyticsData();
            
            /* ORIGINAL CODE - COMMENTED OUT FOR STANDALONE TESTING:
            if (!publicKey) {
                setError('Please connect your wallet');
                setLoading(false);
                return;
            }

            try {
                const hasAccess = await verifyAdminAccess(publicKey.toString());
                if (!hasAccess) {
                    setError('Admin access required');
                    setLoading(false);
                    return;
                }

                setIsAdmin(true);
                await loadAnalyticsData();
            } catch (err) {
                setError('Failed to verify admin access');
                setLoading(false);
            }
            */
        };

        checkAdminAccess();
    }, [publicKey]);

    const loadAnalyticsData = async () => {
        try {
            // TEMPORARY: Use mock API for standalone testing
            // TODO: Re-enable real API calls when backend is available
            console.log('🔧 MOCK: Loading analytics data with mock API');
            
            const [statsData, activityData] = await Promise.all([
                mockGetAdminStats(),
                mockGetAdminRecentActivity(50)
            ]);

            setStats(statsData);
            setRecentActivity(activityData);
            
            /* ORIGINAL CODE - COMMENTED OUT FOR STANDALONE TESTING:
            const [statsData, activityData] = await Promise.all([
                getAdminStats(),
                getAdminRecentActivity(50)
            ]);

            setStats(statsData);
            setRecentActivity(activityData);
            */
        } catch (err) {
            console.error('Mock API error:', err);
            setError('Failed to load analytics data (mock mode)');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatWalletAddress = (address) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const getStatusBadgeColor = (status) => {
        const colors = {
            active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
            ended: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
            closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
            cancelled: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
            failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
        };
        return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    };

    const getRoleBadgeColor = (role) => {
        return role === 'admin' 
            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    };

    const formatSOL = (lamports) => {
        return (lamports / 1000000000).toFixed(4);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-white text-xl">Loading analytics...</div>
            </div>
        );
    }

    if (error || !isAdmin) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-400 text-xl mb-4">{error}</div>
                    <Link to="/" className="text-blue-400 hover:text-blue-300">
                        Return to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Platform Analytics</h1>
                    <p className="text-gray-300">Comprehensive platform statistics and insights</p>
                </div>

                {/* Navigation */}
                <div className="mb-8">
                    <nav className="flex space-x-4">
                        <Link
                            to="/admin/dashboard"
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                location.pathname === '/admin/dashboard'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/admin/users"
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                location.pathname === '/admin/users'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
                        >
                            Users
                        </Link>
                        <Link
                            to="/admin/pools"
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                location.pathname === '/admin/pools'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
                        >
                            Pools
                        </Link>
                        <Link
                            to="/admin/analytics"
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                location.pathname === '/admin/analytics'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
                        >
                            Analytics
                        </Link>
                    </nav>
                </div>

                {/* Overview Stats */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Users</h3>
                            <p className="text-3xl font-bold text-white">{stats.overview.totalUsers}</p>
                            <p className="text-sm text-gray-400 mt-1">
                                +{stats.recentActivity.recentUsers} this week
                            </p>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Pools</h3>
                            <p className="text-3xl font-bold text-white">{stats.overview.totalPools}</p>
                            <p className="text-sm text-gray-400 mt-1">
                                +{stats.recentActivity.recentPools} this week
                            </p>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Bets</h3>
                            <p className="text-3xl font-bold text-white">{stats.overview.totalBets}</p>
                            <p className="text-sm text-gray-400 mt-1">
                                +{stats.recentActivity.recentBets} this week
                            </p>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Volume</h3>
                            <p className="text-3xl font-bold text-yellow-400">{stats.overview.totalVolumeSOL} SOL</p>
                            <p className="text-sm text-gray-400 mt-1">
                                Active: {stats.overview.activePools} pools
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Platform Breakdown */}
                    {stats && (
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Platform Breakdown</h2>
                            <div className="space-y-4">
                                {stats.platformStats.map((platform) => (
                                    <div key={platform._id} className="flex justify-between items-center">
                                        <div className="flex items-center space-x-3">
                                            <span className="text-white capitalize font-medium">{platform._id}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-white">{platform.count} pools</div>
                                            <div className="text-xs text-gray-400">
                                                {formatSOL(platform.totalVolume)} SOL
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Status Breakdown */}
                    {stats && (
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Pool Status Breakdown</h2>
                            <div className="space-y-4">
                                {stats.statusStats.map((status) => (
                                    <div key={status._id} className="flex justify-between items-center">
                                        <div className="flex items-center space-x-3">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(status._id)}`}>
                                                {status._id}
                                            </span>
                                        </div>
                                        <div className="text-sm font-medium text-white">{status.count}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Recent Activity Tables */}
                {recentActivity && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Recent Pools */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Recent Pools</h2>
                            <div className="space-y-3">
                                {recentActivity.recentPools.slice(0, 10).map((pool) => (
                                    <div key={pool._id} className="flex justify-between items-center">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-white truncate">{pool.title}</p>
                                            <p className="text-xs text-gray-400">{pool.platform}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(pool.status)}`}>
                                                {pool.status}
                                            </span>
                                            <p className="text-xs text-gray-400 mt-1">{formatDate(pool.createdAt)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Bets */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Recent Bets</h2>
                            <div className="space-y-3">
                                {recentActivity.recentBets.slice(0, 10).map((bet) => (
                                    <div key={bet._id} className="flex justify-between items-center">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-white font-mono">{formatWalletAddress(bet.user)}</p>
                                            <p className="text-xs text-gray-400 truncate">
                                                {bet.poolId?.title || 'Pool not found'}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-white">{formatSOL(bet.amount)} SOL</p>
                                            <p className="text-xs text-gray-400">{bet.position}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Users */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Recent Users</h2>
                            <div className="space-y-3">
                                {recentActivity.recentUsers.slice(0, 10).map((user) => (
                                    <div key={user._id} className="flex justify-between items-center">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-white">{user.displayName || 'Anonymous'}</p>
                                            <p className="text-xs text-gray-400 font-mono">{formatWalletAddress(user.walletAddress)}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}>
                                                {user.role}
                                            </span>
                                            <p className="text-xs text-gray-400 mt-1">{formatDate(user.createdAt)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Analytics;
