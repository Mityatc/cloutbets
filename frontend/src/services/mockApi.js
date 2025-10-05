// Mock API service for standalone testing
// This file provides fallback data when backend is unavailable

// Mock data generators
const generateMockUser = (id) => ({
    _id: `user_${id}`,
    walletAddress: `MockWallet${id}1234567890abcdef`,
    displayName: `User ${id}`,
    role: id === 1 ? 'admin' : 'user',
    bio: `This is a mock user ${id}`,
    avatarUrl: null,
    stats: {
        totalBets: Math.floor(Math.random() * 50),
        totalWinnings: Math.floor(Math.random() * 1000000000),
        totalLosses: Math.floor(Math.random() * 500000000),
        winRate: Math.floor(Math.random() * 100),
        bestStreak: Math.floor(Math.random() * 10),
        currentStreak: Math.floor(Math.random() * 5),
        totalPoolsCreated: Math.floor(Math.random() * 10),
        favoritePlatform: ['twitter', 'youtube', 'reddit', 'spotify', 'apple'][Math.floor(Math.random() * 5)]
    },
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
});

const generateMockPool = (id) => ({
    _id: `pool_${id}`,
    title: `Mock Prediction Pool ${id}`,
    description: `This is a mock prediction pool for testing purposes`,
    platform: ['twitter', 'youtube', 'reddit', 'spotify', 'apple'][Math.floor(Math.random() * 5)],
    postUrl: `https://mock-platform.com/post/${id}`,
    metricType: ['likes', 'views', 'upvotes', 'hearts'][Math.floor(Math.random() * 4)],
    targetValue: Math.floor(Math.random() * 10000),
    currentMetric: Math.floor(Math.random() * 5000),
    status: ['active', 'ended', 'closed', 'cancelled'][Math.floor(Math.random() * 4)],
    creatorWallet: `MockCreator${id}1234567890abcdef`,
    favorAmount: Math.floor(Math.random() * 1000000000),
    againstAmount: Math.floor(Math.random() * 1000000000),
    endTime: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
});

const generateMockBet = (id) => ({
    _id: `bet_${id}`,
    poolId: `pool_${Math.floor(Math.random() * 20) + 1}`,
    user: `MockUser${Math.floor(Math.random() * 10) + 1}1234567890abcdef`,
    amount: Math.floor(Math.random() * 100000000),
    position: ['favor', 'against'][Math.floor(Math.random() * 2)],
    status: ['active', 'won', 'lost', 'refunded'][Math.floor(Math.random() * 4)],
    payout: Math.floor(Math.random() * 200000000),
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
});

// Mock API functions
export const mockVerifyAdminAccess = async (walletAddress) => {
    console.log('🔧 MOCK: Admin access verification - always returns true');
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    return true; // Always return true in mock mode
};

export const mockGetAdminUsers = async (page = 1, limit = 50) => {
    console.log('🔧 MOCK: Fetching admin users');
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
    
    const users = Array.from({ length: Math.min(limit, 25) }, (_, i) => 
        generateMockUser((page - 1) * limit + i + 1)
    );

    return {
        users,
        pagination: {
            currentPage: page,
            totalPages: 5,
            totalUsers: 125,
            hasNext: page < 5,
            hasPrev: page > 1
        }
    };
};

export const mockGetAdminUserDetails = async (walletAddress) => {
    console.log('🔧 MOCK: Fetching user details for', walletAddress);
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const user = generateMockUser(1);
    const recentBets = Array.from({ length: 10 }, (_, i) => generateMockBet(i + 1));
    const createdPools = Array.from({ length: 5 }, (_, i) => generateMockPool(i + 1));
    
    return {
        user,
        recentBets,
        createdPools
    };
};

export const mockUpdateAdminUserRole = async (walletAddress, role) => {
    console.log('🔧 MOCK: Updating user role', walletAddress, 'to', role);
    await new Promise(resolve => setTimeout(resolve, 400));
    
    return {
        message: 'User role updated successfully (MOCK)',
        user: { ...generateMockUser(1), role }
    };
};

export const mockGetAdminPools = async (page = 1, limit = 50, status = null) => {
    console.log('🔧 MOCK: Fetching admin pools');
    await new Promise(resolve => setTimeout(resolve, 700));
    
    const pools = Array.from({ length: Math.min(limit, 30) }, (_, i) => 
        generateMockPool((page - 1) * limit + i + 1)
    );

    // Filter by status if provided
    const filteredPools = status ? pools.filter(pool => pool.status === status) : pools;

    return {
        pools: filteredPools,
        pagination: {
            currentPage: page,
            totalPages: 4,
            totalPools: 120,
            hasNext: page < 4,
            hasPrev: page > 1
        }
    };
};

export const mockGetAdminPoolDetails = async (poolId) => {
    console.log('🔧 MOCK: Fetching pool details for', poolId);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const pool = generateMockPool(1);
    const bets = Array.from({ length: 15 }, (_, i) => generateMockBet(i + 1));
    const comments = Array.from({ length: 8 }, (_, i) => ({
        _id: `comment_${i + 1}`,
        poolId,
        walletAddress: `MockCommenter${i + 1}1234567890abcdef`,
        content: `This is a mock comment ${i + 1}`,
        likes: Math.floor(Math.random() * 10),
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    }));
    
    return {
        pool,
        bets,
        comments
    };
};

export const mockUpdateAdminPoolStatus = async (poolId, status) => {
    console.log('🔧 MOCK: Updating pool status', poolId, 'to', status);
    await new Promise(resolve => setTimeout(resolve, 400));
    
    return {
        message: 'Pool status updated successfully (MOCK)',
        pool: { ...generateMockPool(1), status }
    };
};

export const mockGetAdminStats = async () => {
    console.log('🔧 MOCK: Fetching admin stats');
    await new Promise(resolve => setTimeout(resolve, 600));
    
    return {
        overview: {
            totalUsers: 1250,
            totalPools: 340,
            totalBets: 2150,
            activePools: 45,
            totalVolumeSOL: 125.75
        },
        platformStats: [
            { _id: 'twitter', count: 120, totalVolume: 45000000000 },
            { _id: 'youtube', count: 95, totalVolume: 38000000000 },
            { _id: 'reddit', count: 80, totalVolume: 32000000000 },
            { _id: 'spotify', count: 35, totalVolume: 15000000000 },
            { _id: 'apple', count: 10, totalVolume: 5000000000 }
        ],
        statusStats: [
            { _id: 'active', count: 45 },
            { _id: 'ended', count: 180 },
            { _id: 'closed', count: 85 },
            { _id: 'cancelled', count: 20 },
            { _id: 'failed', count: 10 }
        ],
        recentActivity: {
            recentPools: 15,
            recentBets: 45,
            recentUsers: 8
        }
    };
};

export const mockGetAdminRecentActivity = async (limit = 20) => {
    console.log('🔧 MOCK: Fetching recent activity');
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const recentPools = Array.from({ length: Math.min(limit, 15) }, (_, i) => 
        generateMockPool(i + 1)
    );
    
    const recentBets = Array.from({ length: Math.min(limit, 20) }, (_, i) => ({
        ...generateMockBet(i + 1),
        poolId: { 
            _id: `pool_${i + 1}`,
            title: `Pool ${i + 1}`,
            platform: ['twitter', 'youtube', 'reddit'][Math.floor(Math.random() * 3)]
        }
    }));
    
    const recentUsers = Array.from({ length: Math.min(limit, 10) }, (_, i) => 
        generateMockUser(i + 1)
    );
    
    return {
        recentPools,
        recentBets,
        recentUsers
    };
};

// Export all mock functions
export const mockAdminApi = {
    verifyAdminAccess: mockVerifyAdminAccess,
    getAdminUsers: mockGetAdminUsers,
    getAdminUserDetails: mockGetAdminUserDetails,
    updateAdminUserRole: mockUpdateAdminUserRole,
    getAdminPools: mockGetAdminPools,
    getAdminPoolDetails: mockGetAdminPoolDetails,
    updateAdminPoolStatus: mockUpdateAdminPoolStatus,
    getAdminStats: mockGetAdminStats,
    getAdminRecentActivity: mockGetAdminRecentActivity
};

