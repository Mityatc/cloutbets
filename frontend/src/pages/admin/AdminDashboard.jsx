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

const AdminDashboard = () => {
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
            await loadDashboardData();
            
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
                await loadDashboardData();
            } catch (err) {
                setError('Failed to verify admin access');
                setLoading(false);
            }
            */
        };

        checkAdminAccess();
    }, [publicKey]);

    const loadDashboardData = async () => {
        try {
            // TEMPORARY: Use mock API for standalone testing
            // TODO: Re-enable real API calls when backend is available
            console.log('🔧 MOCK: Loading dashboard data with mock API');
            
            const [statsData, activityData] = await Promise.all([
                mockGetAdminStats(),
                mockGetAdminRecentActivity(10)
            ]);

            setStats(statsData);
            setRecentActivity(activityData);
            
            /* ORIGINAL CODE - COMMENTED OUT FOR STANDALONE TESTING:
            const [statsData, activityData] = await Promise.all([
                getAdminStats(),
                getAdminRecentActivity(10)
            ]);

            setStats(statsData);
            setRecentActivity(activityData);
            */
        } catch (err) {
            console.error('Mock API error:', err);
            setError('Failed to load dashboard data (mock mode)');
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
        return `${address.slice(0, 4)}...${address.slice(-4)}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-white text-xl">Loading admin dashboard...</div>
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
                    <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
                    <p className="text-gray-300">Manage CloutBets platform</p>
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

                {/* Stats Overview */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Users</h3>
                            <p className="text-2xl font-bold text-white">{stats.overview.totalUsers}</p>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Pools</h3>
                            <p className="text-2xl font-bold text-white">{stats.overview.totalPools}</p>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Active Pools</h3>
                            <p className="text-2xl font-bold text-green-400">{stats.overview.activePools}</p>
                        </div>
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h3 className="text-gray-400 text-sm font-medium mb-2">Total Volume</h3>
                            <p className="text-2xl font-bold text-yellow-400">{stats.overview.totalVolumeSOL} SOL</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Activity */}
                    {recentActivity && (
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
                            <div className="space-y-4">
                                {/* Recent Pools */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-400 mb-2">Latest Pools</h3>
                                    <div className="space-y-2">
                                        {recentActivity.recentPools.slice(0, 3).map((pool) => (
                                            <div key={pool._id} className="flex justify-between items-center text-sm">
                                                <span className="text-white truncate">{pool.title}</span>
                                                <span className="text-gray-400">{formatDate(pool.createdAt)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Recent Users */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-400 mb-2">New Users</h3>
                                    <div className="space-y-2">
                                        {recentActivity.recentUsers.slice(0, 3).map((user) => (
                                            <div key={user._id} className="flex justify-between items-center text-sm">
                                                <span className="text-white">{formatWalletAddress(user.walletAddress)}</span>
                                                <span className="text-gray-400">{formatDate(user.createdAt)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Platform Stats */}
                    {stats && (
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                            <h2 className="text-xl font-bold text-white mb-4">Platform Breakdown</h2>
                            <div className="space-y-4">
                                {stats.platformStats.map((platform) => (
                                    <div key={platform._id} className="flex justify-between items-center">
                                        <span className="text-white capitalize">{platform._id}</span>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-white">{platform.count} pools</div>
                                            <div className="text-xs text-gray-400">
                                                {(platform.totalVolume / 1000000000).toFixed(2)} SOL
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                    <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Link
                            to="/admin/users"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg text-center transition-colors"
                        >
                            Manage Users
                        </Link>
                        <Link
                            to="/admin/pools"
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg text-center transition-colors"
                        >
                            Manage Pools
                        </Link>
                        <Link
                            to="/admin/analytics"
                            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg text-center transition-colors"
                        >
                            View Analytics
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
