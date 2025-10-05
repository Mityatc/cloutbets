import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
// TEMPORARY: Import mock wallet provider for standalone testing
import { MockWalletProvider } from './contexts/MockWalletContext';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

// Import pages
import Home from './pages/Home';
import AllPools from './pages/AllPools';
import CreatePool from './pages/CreatePool';
import PoolDetails from './pages/PoolDetails';
import Layout from './components/Layout';
import Profile from './components/Profile';
import Leaderboard from './components/Leaderboard';

// Import admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManagePools from './pages/admin/ManagePools';
import Analytics from './pages/admin/Analytics';

function App() {
    // Set to 'devnet' or 'mainnet-beta'
    const network = WalletAdapterNetwork.Devnet;
    const endpoint = useMemo(() => clusterApiUrl(network), [network]);
    
    // Initialize wallet adapters
    const wallets = useMemo(() => [
        new PhantomWalletAdapter(),
    ], []);

    // TEMPORARY: Check if we're in standalone mode
    // TODO: Remove this when backend is available
    const isStandaloneMode = process.env.NODE_ENV === 'development' && 
                            (window.location.search.includes('standalone=true') || 
                             localStorage.getItem('cloutbets_standalone') === 'true');

    if (isStandaloneMode) {
        console.log('🔧 MOCK: Running in standalone mode with mock wallet');
        // Use mock wallet provider for standalone testing
        return (
            <MockWalletProvider>
                <Router>
                    <Layout>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/pools" element={<AllPools />} />
                            <Route path="/create" element={<CreatePool />} />
                            <Route path="/pool/:id" element={<PoolDetails />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/leaderboard" element={<Leaderboard />} />
                            
                            {/* Admin Routes */}
                            <Route path="/admin/dashboard" element={<AdminDashboard />} />
                            <Route path="/admin/users" element={<ManageUsers />} />
                            <Route path="/admin/pools" element={<ManagePools />} />
                            <Route path="/admin/analytics" element={<Analytics />} />
                        </Routes>
                    </Layout>
                </Router>
            </MockWalletProvider>
        );
    }

    // ORIGINAL CODE - Real wallet provider for production
    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    <Router>
                        <Layout>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/pools" element={<AllPools />} />
                                <Route path="/create" element={<CreatePool />} />
                                <Route path="/pool/:id" element={<PoolDetails />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/leaderboard" element={<Leaderboard />} />
                                
                                {/* Admin Routes */}
                                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                                <Route path="/admin/users" element={<ManageUsers />} />
                                <Route path="/admin/pools" element={<ManagePools />} />
                                <Route path="/admin/analytics" element={<Analytics />} />
                            </Routes>
                        </Layout>
                    </Router>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}

export default App; 