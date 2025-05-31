import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useMemo } from 'react';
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

function App() {
    // Set to 'devnet' or 'mainnet-beta'
    const network = WalletAdapterNetwork.Devnet;
    const endpoint = useMemo(() => clusterApiUrl(network), [network]);
    
    // Initialize wallet adapters
    const wallets = useMemo(() => [
        new PhantomWalletAdapter(),
    ], []);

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
                            </Routes>
                        </Layout>
                    </Router>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}

export default App; 