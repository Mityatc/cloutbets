import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { WalletBalance } from '../components/WalletBalance';
import PoolCard from '../components/PoolCard';
import { getPools, clearCache, completeReset } from '../services/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXTwitter, faYoutube, faSpotify, faApple, faRedditAlien } from '@fortawesome/free-brands-svg-icons';

function AllPools() {
  const [pools, setPools] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isResetting, setIsResetting] = useState(false);
  const { publicKey } = useWallet();

  const loadPools = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const filters = selectedPlatform !== 'all' ? { platform: selectedPlatform } : {};
      const data = await getPools(filters);
      setPools(data);
    } catch (err) {
      setError('Failed to load pools. Please try again later.');
      console.error('Error loading pools:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCache = async () => {
    try {
      clearCache();
      alert('Cache cleared! Please refresh the page.');
      window.location.reload();
    } catch (error) {
      console.error('Clear cache failed:', error);
      alert('Clear cache failed: ' + error.message);
    }
  };

  const handleCompleteReset = async () => {
    if (window.confirm('Are you sure you want to delete ALL pools and bets? This cannot be undone.')) {
      setIsResetting(true);
      try {
        await completeReset();
        setPools([]);
        alert('Complete reset successful!');
      } catch (error) {
        console.error('Reset failed:', error);
        alert('Reset failed: ' + error.message);
      } finally {
        setIsResetting(false);
      }
    }
  };

  const debugPools = () => {
    console.log('Current pools debug:', pools.map(pool => ({
      id: pool._id,
      platform: pool.platform,
      platformType: typeof pool.platform,
      contentUrl: pool.contentUrl,
      title: pool.title
    })));
  };

  useEffect(() => {
    loadPools();
  }, [selectedPlatform]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">All Prediction Pools</h1>
            <p className="text-gray-300">Browse and join active prediction pools</p>
          </div>
          
          <div className="flex items-center space-x-4 flex-wrap">
            <WalletBalance />
            <WalletMultiButton />
            <button
              onClick={handleClearCache}
              className="bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-yellow-700 transition-colors"
              title="Clear frontend cache"
            >
              Clear Cache
            </button>
            <button
              onClick={debugPools}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
              title="Debug current pools in console"
            >
              Debug Pools
            </button>
            <button
              onClick={handleCompleteReset}
              disabled={isResetting}
              className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Delete all pools, bets, and cache"
            >
              {isResetting ? 'Resetting...' : 'Complete Reset'}
            </button>
            <Link
              to="/create"
              className="bg-gradient-to-r from-neon-green to-cyan-400 text-black px-6 py-2 rounded-full font-semibold hover:shadow-lg hover:shadow-neon-green/25 transition-all duration-300"
            >
              + Create Pool
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl font-bold text-neon-green">{pools.length}</div>
            <div className="text-sm text-gray-300">Total Pools</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl font-bold text-cyan-400">{pools.filter(p => p.status === 'active').length}</div>
            <div className="text-sm text-gray-300">Active Pools</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl font-bold text-purple-400">{pools.filter(p => p.status === 'ended').length}</div>
            <div className="text-sm text-gray-300">Completed</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl font-bold text-orange-400">
              {pools.reduce((sum, pool) => sum + ((pool.favorAmount || 0) + (pool.againstAmount || 0)) / 1000000000, 0).toFixed(2)}
            </div>
            <div className="text-sm text-gray-300">Total SOL</div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-white">Browse Pools</h2>
            
            <div className="flex items-center space-x-4">
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 appearance-none cursor-pointer min-w-[160px]"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.5em 1.5em',
                }}
              >
                <option value="all" className="bg-gray-800 text-white">All Platforms</option>
                <option value="twitter" className="bg-gray-800 text-white"><FontAwesomeIcon icon={faXTwitter} className="mr-2" />Twitter</option>
                <option value="youtube" className="bg-gray-800 text-white"><FontAwesomeIcon icon={faYoutube} className="mr-2" />YouTube</option>
                <option value="reddit" className="bg-gray-800 text-white"><FontAwesomeIcon icon={faRedditAlien} className="mr-2" />Reddit</option>
                <option value="spotify" className="bg-gray-800 text-white"><FontAwesomeIcon icon={faSpotify} className="mr-2" />Spotify</option>
                <option value="apple" className="bg-gray-800 text-white"><FontAwesomeIcon icon={faApple} className="mr-2" />Apple Music</option>
              </select>
              
              <button
                onClick={loadPools}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                title="Refresh pools"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
          
          {/* Platform Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { value: 'all', label: 'All', icon: '🌟' },
              { value: 'twitter', label: 'Twitter', icon: <FontAwesomeIcon icon={faXTwitter} /> },
              { value: 'youtube', label: 'YouTube', icon: <FontAwesomeIcon icon={faYoutube} /> },
              { value: 'reddit', label: 'Reddit', icon: <FontAwesomeIcon icon={faRedditAlien} /> },
              { value: 'spotify', label: 'Spotify', icon: <FontAwesomeIcon icon={faSpotify} /> },
              { value: 'apple', label: 'Apple Music', icon: <><FontAwesomeIcon icon={faApple} /> Music</> }
            ].map((platform) => (
              <button
                key={platform.value}
                onClick={() => setSelectedPlatform(platform.value)}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                  ${selectedPlatform === platform.value
                    ? 'bg-neon-green text-black'
                    : 'bg-white/10 text-white hover:bg-white/20'
                  }
                `}
              >
                {platform.icon} {platform.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Pools Grid */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-green mx-auto mb-4"></div>
            <p className="text-white/60">Loading pools...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-8 max-w-md mx-auto">
              <p className="text-red-400 mb-4">{error}</p>
              <button
                onClick={loadPools}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : pools.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white/5 border border-white/10 rounded-xl p-8 max-w-md mx-auto">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-white mb-2">
                {selectedPlatform === 'all' ? 'No pools available' : `No ${selectedPlatform} pools available`}
              </h3>
              <p className="text-gray-300 mb-6">
                Be the first to create a prediction pool!
              </p>
              <Link
                to="/create"
                className="bg-gradient-to-r from-neon-green to-cyan-400 text-black px-6 py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-neon-green/25 transition-all duration-300 inline-block"
              >
                Create First Pool
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pools.map((pool) => (
              <PoolCard key={pool._id} pool={pool} onUpdate={loadPools} />
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        {pools.length > 0 && (
          <div className="text-center mt-16 py-12 bg-gradient-to-r from-neon-green/10 to-cyan-400/10 rounded-2xl">
            <h3 className="text-2xl font-bold text-white mb-4">
              Ready to Create Your Own Pool?
            </h3>
            <p className="text-gray-300 mb-6">
              Start a prediction pool for any social media content and earn SOL
            </p>
            <Link
              to="/create"
              className="bg-gradient-to-r from-neon-green to-cyan-400 text-black px-8 py-3 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-neon-green/25 transition-all duration-300 inline-block"
            >
              🚀 Create Pool Now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllPools; 