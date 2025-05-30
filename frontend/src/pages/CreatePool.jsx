import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import TweetEmbed from '../components/TweetEmbed';
import { createPool } from '../services/api';
import { YOUTUBE_API_KEY, REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, API_URL } from '../config/constants';

function CreatePool() {
  const navigate = useNavigate();
  const wallet = useWallet();
  const [platform, setPlatform] = useState('twitter');
  const [contentUrl, setContentUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [metric, setMetric] = useState('likes');
  const [target, setTarget] = useState('');
  const [endTime, setEndTime] = useState('');
  const [initialBetAmount, setInitialBetAmount] = useState('');
  const [initialBetSide, setInitialBetSide] = useState('favor');
  const [videoMetrics, setVideoMetrics] = useState(null);
  const [redditMetrics, setRedditMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [transactionStatus, setTransactionStatus] = useState(null);

  const extractYouTubeVideoId = (url) => {
    if (!url) return null;
    const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const extractRedditPostId = (url) => {
    const match = url.match(/comments\/([a-z0-9]+)\//i);
    return match ? match[1] : null;
  };

  const extractSpotifyTrackId = (url) => {
    if (!url) return null;
    const regex = /track\/([a-zA-Z0-9]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const extractAppleMusicTrackId = (url) => {
    if (!url) return null;
    const regex = /[?&]i=(\d+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const getPlatformFromURL = (url) => {
    if (!url) return null;
    if (url.includes('open.spotify.com')) return 'spotify';
    if (url.includes('music.apple.com')) return 'apple';
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
    if (url.includes('reddit.com')) return 'reddit';
    return null;
  };

  const getRedditAccessToken = async () => {
    try {
      const response = await fetch(`${API_URL}/reddit/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error('Error getting Reddit access token:', error);
      return null;
    }
  };

  const fetchRedditMetrics = async (postId) => {
    try {
      const response = await fetch(`${API_URL}/reddit/post/${postId}`);
      const data = await response.json();
      const post = data[0]?.data?.children[0]?.data;
      
      if (post) {
        return {
          score: post.score,
          num_comments: post.num_comments,
          subreddit: post.subreddit,
          author: post.author,
          title: post.title
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching Reddit metrics:', error);
      return null;
    }
  };

  const fetchYouTubeMetrics = async (videoId) => {
    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoId}&key=${YOUTUBE_API_KEY}`
      );
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        const stats = data.items[0].statistics;
        return {
          views: parseInt(stats.viewCount),
          likes: parseInt(stats.likeCount),
          comments: parseInt(stats.commentCount)
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching YouTube metrics:', error);
      return null;
    }
  };

  const getPlatformMetrics = (platform) => {
    switch (platform) {
      case 'youtube':
        return [
          { value: 'views', label: 'Views' },
          { value: 'likes', label: 'Likes' },
          { value: 'comments', label: 'Comments' }
        ];
      case 'twitter':
        return [
          { value: 'likes', label: 'Likes' },
          { value: 'comments', label: 'Comments' }
        ];
      case 'reddit':
        return [
          { value: 'upvotes', label: 'Upvotes' },
          { value: 'comments', label: 'Comments' }
        ];
      case 'spotify':
      case 'apple':
        return [
          { value: 'likes', label: 'Likes' }
        ];
      default:
        return [];
    }
  };

  useEffect(() => {
    const initializeRedditToken = async () => {
      if (platform === 'reddit') {
        const token = await getRedditAccessToken();
        // setRedditToken(token);
      }
    };
    initializeRedditToken();
  }, [platform]);

  useEffect(() => {
    const loadMetrics = async () => {
      if (!contentUrl) return;
      
      setIsLoading(true);
      try {
        if (platform === 'youtube') {
          const videoId = extractYouTubeVideoId(contentUrl);
          if (videoId) {
            const metrics = await fetchYouTubeMetrics(videoId);
            setVideoMetrics(metrics);
          }
        } else if (platform === 'reddit') {
          const postId = extractRedditPostId(contentUrl);
          if (postId) {
            const metrics = await fetchRedditMetrics(postId);
            setRedditMetrics(metrics);
          }
        }
      } catch (error) {
        console.error('Error loading metrics:', error);
      }
      setIsLoading(false);
    };

    loadMetrics();
  }, [contentUrl, platform]);

  // Update metric when platform changes
  useEffect(() => {
    const availableMetrics = getPlatformMetrics(platform);
    if (availableMetrics.length > 0 && !availableMetrics.some(m => m.value === metric)) {
      setMetric(availableMetrics[0].value);
    }
  }, [platform]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'platform') {
      setPlatform(value);
    } else if (name === 'contentUrl') {
      setContentUrl(value);
    } else if (name === 'title') {
      setTitle(value);
    } else if (name === 'description') {
      setDescription(value);
    } else if (name === 'metric') {
      setMetric(value);
    } else if (name === 'target') {
      setTarget(value);
    } else if (name === 'endTime') {
      setEndTime(value);
    } else if (name === 'initialBetAmount') {
      setInitialBetAmount(value);
    } else if (name === 'initialBetSide') {
      setInitialBetSide(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!wallet.connected) {
      setError('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTransactionStatus('Preparing transaction...');

    try {
      // Convert platform string to proper enum format
      let platformEnum;
      switch (platform.toLowerCase()) {
        case 'twitter':
          platformEnum = 'Twitter'; // PascalCase to match enum variant names
          break;
        case 'youtube':
          platformEnum = 'YouTube';
          break;
        case 'reddit':
          platformEnum = 'Reddit';
          break;
        case 'spotify':
          platformEnum = 'Spotify';
          break;
        case 'apple':
          platformEnum = 'AppleMusic';
          break;
        default:
          throw new Error('Invalid platform');
      }

      // Convert metric string to proper enum format
      let metricEnum;
      switch (metric.toLowerCase()) {
        case 'likes':
          metricEnum = 'Likes';
          break;
        case 'comments':
          metricEnum = 'Comments';
          break;
        case 'views':
          metricEnum = 'Views';
          break;
        case 'upvotes':
          metricEnum = 'Upvotes';
          break;
        default:
          throw new Error('Invalid metric type');
      }

      const poolData = {
        postUrl: contentUrl,
        platform: platformEnum,
        metricType: metricEnum,
        targetValue: parseInt(target),
        endTime: Math.floor(new Date(endTime).getTime() / 1000),
        title: title,
        description: description,
        initialBet: initialBetAmount && parseFloat(initialBetAmount) > 0 ? {
          amount: parseFloat(initialBetAmount),
          side: initialBetSide
        } : undefined
      };

      console.log('=== CreatePool Component Debug ===');
      console.log('Raw form data:', {
        contentUrl,
        platform,
        metric,
        target,
        endTime,
        initialBetAmount,
        initialBetSide
      });
      console.log('Converted enums:', {
        platformEnum,
        metricEnum
      });
      console.log('Final poolData:', poolData);
      console.log('================================');

      if (poolData.initialBet) {
        setTransactionStatus('Creating pool with initial bet - please approve wallet transaction...');
      } else {
        setTransactionStatus('Creating pool...');
      }
      
      const result = await createPool(wallet, poolData);
      
      if (poolData.initialBet) {
        setTransactionStatus(`Pool created successfully! Your ${poolData.initialBet.amount} SOL initial bet has been escrowed.`);
      } else {
        setTransactionStatus('Pool created successfully!');
      }
      
      // Navigate to home after a short delay to show success message
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error('Error creating pool:', error);
      setError(error.message || 'Failed to create pool');
      setTransactionStatus('Transaction failed');
    } finally {
      setIsLoading(false);
    }
  };

  const renderContentPreview = () => {
    if (!contentUrl) return null;

    const detectedPlatform = getPlatformFromURL(contentUrl);
    if (detectedPlatform !== platform) {
      setPlatform(detectedPlatform);
    }

    switch (platform) {
      case 'twitter':
        return <TweetEmbed tweetUrl={contentUrl} />;
      
      case 'youtube':
        const videoId = extractYouTubeVideoId(contentUrl);
        if (!videoId) return <p className="text-red-400">Invalid YouTube URL</p>;
        return (
          <div className="relative pb-[56.25%] h-0">
            <iframe
              className="absolute top-0 left-0 w-full h-full rounded-lg"
              src={`https://www.youtube.com/embed/${videoId}`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );

      case 'spotify':
        const spotifyTrackId = extractSpotifyTrackId(contentUrl);
        if (!spotifyTrackId) return <p className="text-red-400">Invalid Spotify URL</p>;
        return (
          <iframe
            src={`https://open.spotify.com/embed/track/${spotifyTrackId}`}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="rounded-lg"
          />
        );

      case 'apple':
        const appleTrackId = extractAppleMusicTrackId(contentUrl);
        if (!appleTrackId) return <p className="text-red-400">Invalid Apple Music URL</p>;
        return (
          <iframe
            allow="autoplay *; encrypted-media *;"
            frameBorder="0"
            height="150"
            style={{ width: '100%', maxWidth: '660px', overflow: 'hidden', background: 'transparent' }}
            sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
            src={`https://embed.music.apple.com/us/song/${appleTrackId}`}
            className="rounded-lg"
          />
        );

      case 'reddit':
        return (
          <>
            <blockquote className="reddit-card">
              <a href={contentUrl}>Reddit Post</a>
            </blockquote>
            {redditMetrics && (
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="p-3 bg-white/5 rounded-lg text-center">
                  <p className="text-white/60 text-sm">Score</p>
                  <p className="text-white font-semibold">{redditMetrics.score.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg text-center">
                  <p className="text-white/60 text-sm">Comments</p>
                  <p className="text-white font-semibold">{redditMetrics.num_comments.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg text-center">
                  <p className="text-white/60 text-sm">Subreddit</p>
                  <p className="text-white font-semibold">r/{redditMetrics.subreddit}</p>
                </div>
              </div>
            )}
          </>
        );

      default:
        return <p className="text-red-400">Unsupported platform</p>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold text-white mb-8">Create New Pool</h1>
      
      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-6">
          <p className="font-semibold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {transactionStatus && (
        <div className="bg-blue-500/10 border border-blue-500 text-blue-500 px-4 py-3 rounded-lg mb-6">
          <p className="font-semibold">Status:</p>
          <p>{transactionStatus}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="mb-6">
          <label className="block text-white mb-2">Platform</label>
          <select
            value={platform}
            onChange={handleChange}
            name="platform"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            required
          >
            <option value="twitter">Twitter</option>
            <option value="youtube">YouTube</option>
            <option value="spotify">Spotify</option>
            <option value="apple">Apple Music</option>
            <option value="reddit">Reddit</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-white mb-2">Content URL</label>
          <input
            type="text"
            value={contentUrl}
            onChange={handleChange}
            name="contentUrl"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            placeholder={
              platform === 'twitter' ? 'Enter tweet URL' :
              platform === 'youtube' ? 'Enter YouTube video URL' :
              platform === 'spotify' ? 'Enter Spotify track URL' :
              platform === 'apple' ? 'Enter Apple Music track URL' :
              'Enter content URL'
            }
            required
          />
        </div>

        {contentUrl && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-white mb-3">Content Preview</h3>
            {renderContentPreview()}
            {isLoading && (
              <div className="mt-4 text-center text-white/60">
                Loading metrics...
              </div>
            )}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-white mb-2">Pool Title</label>
          <input
            type="text"
            value={title}
            onChange={handleChange}
            name="title"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            placeholder="Enter pool title"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-white mb-2">Description</label>
          <textarea
            value={description}
            onChange={handleChange}
            name="description"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            placeholder="Describe what users are betting on"
            rows="3"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-white mb-2">Metric to Bet On</label>
          <select
            value={metric}
            onChange={handleChange}
            name="metric"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            required
          >
            {getPlatformMetrics(platform).map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-white mb-2">Target Amount</label>
          <input
            type="number"
            value={target}
            onChange={handleChange}
            name="target"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            placeholder={`Enter target number of ${metric}`}
            min="1"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-white mb-2">Your Initial Bet</label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">Bet Side</label>
              <select
                value={initialBetSide}
                onChange={handleChange}
                name="initialBetSide"
                className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
                required
              >
                <option value="favor">🚀 Moonshot</option>
                <option value="against">💩 No Chance</option>
              </select>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Amount (SOL)</label>
              <input
                type="number"
                value={initialBetAmount}
                onChange={handleChange}
                name="initialBetAmount"
                className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                required
              />
            </div>
          </div>
          
          {/* Initial Bet Preview */}
          {initialBetAmount && parseFloat(initialBetAmount) > 0 && (
            <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
              <h4 className="text-sm font-medium text-white mb-2">💰 Initial Bet Preview</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-white/60 text-sm">🚀 Moonshot</p>
                  <p className="text-white font-semibold">
                    {initialBetSide === 'favor' ? `${initialBetAmount} SOL` : '0 SOL'}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-white/60 text-sm">💩 No Chance</p>
                  <p className="text-white font-semibold">
                    {initialBetSide === 'against' ? `${initialBetAmount} SOL` : '0 SOL'}
                  </p>
                </div>
              </div>
              <div className="mt-2 text-center">
                <p className="text-white/40 text-sm">
                  Total Pool: {initialBetAmount} SOL
                </p>
              </div>
              <div className="mt-3 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-yellow-400 text-xs">
                ⚠️ Your {initialBetAmount} SOL will be transferred to an escrow account when you create this pool.
              </div>
            </div>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-white mb-2">End Time</label>
          <input
            type="datetime-local"
            value={endTime}
            onChange={handleChange}
            name="endTime"
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
            required
          />
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2 rounded-full text-white hover:bg-white/10 transition-colors"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`bg-neon-green text-black px-6 py-2 rounded-full font-semibold ${
              isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-neon-green/90'
            } transition-colors`}
            disabled={isLoading}
          >
            {isLoading ? 'Creating...' : 'Create Pool'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreatePool; 