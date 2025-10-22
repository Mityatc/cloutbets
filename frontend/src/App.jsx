import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useMemo, useState, useEffect } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';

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

// Import auth components
import AuthGuard from './components/AuthGuard';
import UserProfile from './components/UserProfile';
import authService from './services/authService';

function App() {
    // Set to 'devnet' or 'mainnet-beta'
    const network = WalletAdapterNetwork.Devnet;
    const endpoint = useMemo(() => clusterApiUrl(network), [network]);
    
    // Initialize wallet adapters
    const wallets = useMemo(() => [
        new PhantomWalletAdapter(),
    ], []);

    // Auth state
    const [authState, setAuthState] = useState({
        user: null,
        isAuthenticated: false,
        isLoading: false // Don't block app loading
    });

    useEffect(() => {
        // Subscribe to auth state changes first
        const unsubscribe = authService.subscribe((state) => {
            setAuthState({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
                isLoading: false
            });
        });

        // Initialize auth service (non-blocking)
        authService.initialize();

        return unsubscribe;
    }, []);

    // Handle OAuth callback
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');

        if (error) {
            console.error('OAuth error:', error);
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
            return;
        }

        if (code) {
            handleOAuthCallback(code);
        }
    }, []);

    const handleOAuthCallback = async (code) => {
        try {
            await authService.handleCallback(code);
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
        } catch (error) {
            console.error('OAuth callback error:', error);
        }
    };

    const handleLogout = () => {
        authService.logout();
    };

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    <Router>
                        <Layout 
                            user={authState.user}
                            isAuthenticated={authState.isAuthenticated}
                            onLogout={handleLogout}
                        >
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/pools" element={<AllPools />} />
                                <Route path="/create" element={
                                    <AuthGuard minFollowers={100} showLoginPrompt={true}>
                                        <CreatePool />
                                    </AuthGuard>
                                } />
                                <Route path="/pool/:id" element={<PoolDetails />} />
                                <Route path="/profile" element={
                                    <AuthGuard showLoginPrompt={true}>
                                        <Profile />
                                    </AuthGuard>
                                } />
                                <Route path="/leaderboard" element={<Leaderboard />} />
                            </Routes>
                        </Layout>
                    </Router>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}

export default App; 