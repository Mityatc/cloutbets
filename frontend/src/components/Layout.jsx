import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { WalletBalance } from './WalletBalance';
import { Link } from 'react-router-dom';

function Layout({ children }) {
  const { connected } = useWallet();

  return (
    <div className="min-h-screen bg-dark text-white">
      <nav className="bg-dark-lighter/80 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-xl font-bold text-neon-green hover:text-neon-green/80 transition-colors">
              Tweet Pools
            </Link>
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="text-white/80 hover:text-white px-3 py-2 rounded-md transition-colors"
              >
                Home
              </Link>
              <Link
                to="/create"
                className="bg-neon-green/10 text-neon-green hover:bg-neon-green/20 px-4 py-2 rounded-md transition-colors"
              >
                Create Pool
              </Link>
              <WalletBalance />
              <WalletMultiButton />
            </div>
          </div>
        </div>
      </nav>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

export default Layout; 