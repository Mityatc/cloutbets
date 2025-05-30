import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { WalletBalance } from '../components/WalletBalance';
import PoolCard from '../components/PoolCard';
import { getPools, clearCache, completeReset } from '../services/api';

function Home() {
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
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Prediction Pools</h1>
        <div className="flex items-center space-x-4">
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
            className="bg-neon-green text-black px-6 py-2 rounded-full font-semibold hover:bg-neon-green/90 transition-colors"
          >
            Create Pool
          </Link>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">All Pools</h2>
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white"
          >
            <option value="all">All Platforms</option>
            <option value="twitter">Twitter</option>
            <option value="youtube">YouTube</option>
            <option value="reddit">Reddit</option>
            <option value="spotify">Spotify</option>
            <option value="applemusic">Apple Music</option>
          </select>
        </div>
        
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-white/60">Loading pools...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-400">{error}</p>
            <button
              onClick={loadPools}
              className="mt-4 text-white hover:text-neon-green"
            >
              Try Again
            </button>
          </div>
        ) : pools.length === 0 ? (
          <div className="text-center py-8">
            {selectedPlatform === 'all'
              ? 'No pools available'
              : `No ${selectedPlatform} pools available`}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pools.map((pool) => (
              <PoolCard key={pool._id} pool={pool} onUpdate={loadPools} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home; 