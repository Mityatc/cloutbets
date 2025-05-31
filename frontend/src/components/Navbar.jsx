import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { WalletBalance } from './WalletBalance';

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { connected } = useWallet();

  // Handle scroll effect for navbar transparency
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-black/95 backdrop-blur-lg border-b border-cyan-400/30' 
        : 'bg-black/80 backdrop-blur-sm border-b border-white/10'
    }`}>
      
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo Section */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-green-400 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
              <span className="text-black font-black text-sm">CB</span>
            </div>
            <h1 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors duration-200">
              CloutBets
            </h1>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            
            {/* Home Link */}
            <Link
              to="/"
              className="group flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200 relative"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="font-medium">Home</span>
              <div className="w-0 h-0.5 bg-cyan-400 group-hover:w-full transition-all duration-300 absolute bottom-0 left-0"></div>
            </Link>

            {/* Pools Link */}
            <Link
              to="/pools"
              className="group flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200 relative"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="font-medium">Pools</span>
              <div className="w-0 h-0.5 bg-green-400 group-hover:w-full transition-all duration-300 absolute bottom-0 left-0"></div>
            </Link>

            {/* Leaderboard Link */}
            <Link
              to="/leaderboard"
              className="group flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200 relative"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l-4-4-4 4M8 16v-8m0 8l4 4 4-4M8 8l-4 4 4 4" />
              </svg>
              <span className="font-medium">Leaderboard</span>
              <div className="w-0 h-0.5 bg-yellow-400 group-hover:w-full transition-all duration-300 absolute bottom-0 left-0"></div>
            </Link>

            {/* Profile Link - Only show when connected */}
            {connected && (
              <Link
                to="/profile"
                className="group flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200 relative"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="font-medium">Profile</span>
                <div className="w-0 h-0.5 bg-purple-400 group-hover:w-full transition-all duration-300 absolute bottom-0 left-0"></div>
              </Link>
            )}

            {/* Create Pool Button */}
            <Link
              to="/create"
              className="bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-400 hover:to-green-400 text-white px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>Create</span>
            </Link>

            {/* Wallet Section */}
            <div className="flex items-center space-x-3">
              {connected && (
                <div className="hidden md:block">
                  <WalletBalance />
                </div>
              )}
              
              <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 hover:!from-purple-500 hover:!to-pink-500 !border !border-purple-400 !rounded-lg !font-semibold !transition-all !duration-200" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar; 