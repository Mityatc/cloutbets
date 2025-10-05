import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
// TEMPORARY: Using mock wallet for standalone testing
// TODO: Re-enable real wallet when backend is available
// import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletAdapter } from '../../hooks/useMockWallet';
import { 
    getAdminUsers, 
    updateAdminUserRole,
    verifyAdminAccess 
} from '../../services/api.js';
// TEMPORARY: Import mock API for standalone testing
import { 
    mockGetAdminUsers, 
    mockUpdateAdminUserRole,
    mockVerifyAdminAccess 
} from '../../services/mockApi.js';

const ManageUsers = () => {
    // TEMPORARY: Using mock wallet for standalone testing
    const { publicKey } = useWalletAdapter();
    const location = useLocation();
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [newRole, setNewRole] = useState('user');

    useEffect(() => {
        const checkAdminAccess = async () => {
            // TEMPORARY: Bypass wallet check for standalone testing
            // TODO: Re-enable wallet check when backend is available
            console.log('🔧 MOCK: Bypassing wallet and admin checks for standalone testing');
            
            // Always allow access in mock mode
            setIsAdmin(true);
            await loadUsers();
            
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
                await loadUsers();
            } catch (err) {
                setError('Failed to verify admin access');
                setLoading(false);
            }
            */
        };

        checkAdminAccess();
    }, [publicKey, currentPage]);

    const loadUsers = async () => {
        try {
            // TEMPORARY: Use mock API for standalone testing
            // TODO: Re-enable real API calls when backend is available
            console.log('🔧 MOCK: Loading users with mock API');
            
            const data = await mockGetAdminUsers(currentPage, 20);
            setUsers(data.users);
            setPagination(data.pagination);
            
            /* ORIGINAL CODE - COMMENTED OUT FOR STANDALONE TESTING:
            const data = await getAdminUsers(currentPage, 20);
            setUsers(data.users);
            setPagination(data.pagination);
            */
        } catch (err) {
            console.error('Mock API error:', err);
            setError('Failed to load users (mock mode)');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = (user) => {
        setSelectedUser(user);
        setNewRole(user.role);
        setShowRoleModal(true);
    };

    const confirmRoleChange = async () => {
        try {
            // TEMPORARY: Use mock API for standalone testing
            // TODO: Re-enable real API calls when backend is available
            console.log('🔧 MOCK: Updating user role with mock API');
            
            await mockUpdateAdminUserRole(selectedUser.walletAddress, newRole);
            await loadUsers(); // Refresh the list
            setShowRoleModal(false);
            setSelectedUser(null);
            
            /* ORIGINAL CODE - COMMENTED OUT FOR STANDALONE TESTING:
            await updateAdminUserRole(selectedUser.walletAddress, newRole);
            await loadUsers(); // Refresh the list
            setShowRoleModal(false);
            setSelectedUser(null);
            */
        } catch (err) {
            console.error('Mock API error:', err);
            setError('Failed to update user role (mock mode)');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatWalletAddress = (address) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const getRoleBadgeColor = (role) => {
        return role === 'admin' 
            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-white text-xl">Loading users...</div>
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
                    <h1 className="text-3xl font-bold text-white mb-2">Manage Users</h1>
                    <p className="text-gray-300">View and manage all platform users</p>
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

                {/* Users Table */}
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-700/50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                        User
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                        Role
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                        Stats
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                        Joined
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {users.map((user) => (
                                    <tr key={user._id} className="hover:bg-gray-700/30">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <div className="text-sm font-medium text-white">
                                                    {user.displayName || 'Anonymous'}
                                                </div>
                                                <div className="text-sm text-gray-400 font-mono">
                                                    {formatWalletAddress(user.walletAddress)}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            <div>
                                                <div>{user.stats.totalBets} bets</div>
                                                <div className="text-xs text-gray-400">
                                                    {user.stats.winRate}% win rate
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            {formatDate(user.createdAt)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button
                                                onClick={() => handleRoleChange(user)}
                                                className="text-blue-400 hover:text-blue-300 transition-colors"
                                            >
                                                Change Role
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="mt-6 flex justify-center">
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setCurrentPage(currentPage - 1)}
                                disabled={!pagination.hasPrev}
                                className="px-4 py-2 bg-gray-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
                            >
                                Previous
                            </button>
                            <span className="px-4 py-2 text-gray-300">
                                Page {pagination.currentPage} of {pagination.totalPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={!pagination.hasNext}
                                className="px-4 py-2 bg-gray-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}

                {/* Role Change Modal */}
                {showRoleModal && selectedUser && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                            <h3 className="text-lg font-bold text-white mb-4">Change User Role</h3>
                            <div className="mb-4">
                                <p className="text-gray-300 mb-2">
                                    User: {selectedUser.displayName || 'Anonymous'} ({formatWalletAddress(selectedUser.walletAddress)})
                                </p>
                                <p className="text-gray-300 mb-4">Current role: {selectedUser.role}</p>
                                <select
                                    value={newRole}
                                    onChange={(e) => setNewRole(e.target.value)}
                                    className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => setShowRoleModal(false)}
                                    className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmRoleChange}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageUsers;
