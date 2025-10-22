import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { WalletBalance } from './WalletBalance';
import UserProfile from './UserProfile';
import XLoginButton from './XLoginButton';
import ErrorBoundary from './ErrorBoundary';

function Navbar({ user, isAuthenticated, onLogout }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { connected } = useWallet();

  // Handle scroll effect for navbar transparency
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobileMenuOpen && !event.target.closest('.mobile-menu')) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMobileMenuOpen]);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-black/95 backdrop-blur-lg border-b border-cyan-400/30' 
        : 'bg-black/80 backdrop-blur-sm border-b border-white/10'
    }`}>
      
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo Section */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-green-400 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
              <span className="text-black font-black text-sm">CB</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white group-hover:text-cyan-300 transition-colors duration-200">
              CloutBets
            </h1>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-6">
            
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
              className="bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-400 hover:to-green-400 text-white px-4 xl:px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>Create</span>
            </Link>

            {/* User Profile & Wallet Section */}
            <div className="flex items-center space-x-3">
              {/* Show user profile if authenticated, otherwise show login button */}
              {isAuthenticated && user ? (
                <ErrorBoundary>
                  <UserProfile 
                    user={user} 
                    onLogout={onLogout}
                    className="hidden lg:flex"
                  />
                </ErrorBoundary>
              ) : (
                <div className="hidden lg:block">
                  <XLoginButton size="small" />
                </div>
              )}
              
              {connected && (
                <div className="hidden xl:block">
                  <WalletBalance />
                </div>
              )}
              
              <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 hover:!from-purple-500 hover:!to-pink-500 !border !border-purple-400 !rounded-lg !font-semibold !transition-all !duration-200 !text-sm !px-3 xl:!px-4 !py-2" />
            </div>
          </div>

          {/* Mobile Wallet + Menu Button */}
          <div className="flex items-center space-x-3 lg:hidden">
            {/* Mobile Wallet Button */}
            <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 hover:!from-purple-500 hover:!to-pink-500 !border !border-purple-400 !rounded-lg !font-semibold !transition-all !duration-200 !text-xs !px-2 !py-2" />
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="mobile-menu p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors duration-200"
              aria-label="Toggle mobile menu"
            >
              <div className="w-6 h-6 relative">
                <span className={`absolute left-0 top-1 w-6 h-0.5 bg-white transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 top-2.5' : ''}`}></span>
                <span className={`absolute left-0 top-2.5 w-6 h-0.5 bg-white transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                <span className={`absolute left-0 top-4 w-6 h-0.5 bg-white transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 top-2.5' : ''}`}></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden mobile-menu overflow-hidden transition-all duration-300 ${
          isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="py-4 border-t border-white/10">
            
            {/* Mobile Navigation Links */}
            <div className="space-y-2">
              <Link
                to="/"
                className="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 p-3 rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="font-medium">Home</span>
              </Link>

              <Link
                to="/pools"
                className="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 p-3 rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="font-medium">Pools</span>
              </Link>

              <Link
                to="/leaderboard"
                className="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 p-3 rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l-4-4-4 4M8 16v-8m0 8l4 4 4-4M8 8l-4 4 4 4" />
                </svg>
                <span className="font-medium">Leaderboard</span>
              </Link>

              {connected && (
                <Link
                  to="/profile"
                  className="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 p-3 rounded-lg"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="font-medium">Profile</span>
                </Link>
              )}

              {/* Mobile Create Pool Button */}
              <Link
                to="/create"
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-400 hover:to-green-400 text-white p-3 rounded-lg font-semibold transition-all duration-200 mt-4"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Create Pool</span>
              </Link>

              {/* Mobile User Profile or Login */}
              <div className="pt-4 border-t border-white/10 mt-4">
                {isAuthenticated && user ? (
                  <ErrorBoundary>
                    <UserProfile 
                      user={user} 
                      onLogout={onLogout}
                      className="w-full"
                    />
                  </ErrorBoundary>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-300 text-sm mb-3">Sign in with X to place bets</p>
                    <XLoginButton size="default" />
                  </div>
                )}
              </div>

              {/* Mobile Wallet Balance */}
              {connected && (
                <div className="pt-4 border-t border-white/10 mt-4">
                  <WalletBalance />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar; 