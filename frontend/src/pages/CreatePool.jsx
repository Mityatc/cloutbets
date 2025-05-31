import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import TweetEmbed from '../components/TweetEmbed';
import { createPool } from '../services/api';
import { YOUTUBE_API_KEY, REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, API_URL } from '../config/constants';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXTwitter, faRedditAlien } from '@fortawesome/free-brands-svg-icons';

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
  const [currentMetrics, setCurrentMetrics] = useState(null);
  const [minimumTarget, setMinimumTarget] = useState(1);
  const [metricsError, setMetricsError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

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
      if (!contentUrl) {
        setCurrentMetrics(null);
        setMinimumTarget(1);
        setMetricsError(null);
        return;
      }
      
      setIsLoading(true);
      setMetricsError(null);
      
      try {
        let metrics = null;
        let currentValue = 0;

        if (platform === 'youtube') {
          const videoId = extractYouTubeVideoId(contentUrl);
          if (videoId) {
            metrics = await fetchYouTubeMetrics(videoId);
            if (metrics) {
              // Get current value based on selected metric
              currentValue = metrics[metric] || 0;
              setVideoMetrics(metrics);
            }
          }
        } else if (platform === 'reddit') {
          const postId = extractRedditPostId(contentUrl);
          if (postId) {
            console.log(`🔍 Fetching Reddit ${metric} for post ${postId}...`);
            console.log(`📡 API URL: ${API_URL}/reddit/post/${postId}`);
            
            // Create AbortController for timeout (mobile compatibility)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);
            
            try {
              const response = await fetch(`${API_URL}/reddit/post/${postId}`, {
                method: 'GET',
                headers: {
                  'Accept': 'application/json',
                  'Content-Type': 'application/json',
                },
                signal: controller.signal
              });
              
              clearTimeout(timeoutId);
              console.log(`📊 Response status: ${response.status}`);
              
              if (response.ok) {
                const data = await response.json();
                const post = data[0]?.data?.children[0]?.data;
                
                if (post) {
                  metrics = {
                    score: post.score,
                    num_comments: post.num_comments,
                    subreddit: post.subreddit,
                    author: post.author,
                    title: post.title
                  };
                  
                  // Get current value based on selected metric
                  currentValue = metric === 'upvotes' ? (metrics.score || 0) : (metrics.num_comments || 0);
                  setRedditMetrics(metrics);
                  
                  console.log(`✅ Reddit ${metric} fetched successfully:`, currentValue);
                  
                  // Show user feedback that metrics were loaded
                  if (currentValue > 0) {
                    setTransactionStatus(`✅ Current ${metric}: ${currentValue.toLocaleString()}`);
                    setTimeout(() => setTransactionStatus(null), 3000);
                  }
                } else {
                  console.error('❌ Reddit API returned no post data');
                  setMetricsError(`Failed to fetch Reddit post data. Using manual target entry.`);
                  currentValue = 0;
                }
              } else {
                const errorText = await response.text();
                console.error(`❌ Reddit API call failed with status ${response.status}:`, errorText);
                setMetricsError(`Failed to fetch current ${metric}. Using manual target entry.`);
                currentValue = 0;
              }
            } catch (fetchError) {
              clearTimeout(timeoutId);
              console.error('❌ Error fetching Reddit metrics:', fetchError);
              
              // Provide specific error messages for different failure types
              if (fetchError.name === 'AbortError') {
                setMetricsError('Request timeout - please check your internet connection and try again');
              } else if (fetchError.message.includes('fetch')) {
                setMetricsError('Network error - unable to connect to Reddit API. Using manual target entry.');
              } else {
                setMetricsError(`Reddit metrics loading failed: ${fetchError.message}. Using manual target entry.`);
              }
              
              currentValue = 0;
            }
          } else {
            setMetricsError('Invalid Reddit URL format');
            currentValue = 0;
          }
        } else if (platform === 'twitter') {
          // Fetch real Twitter metrics from backend
          try {
            const tweetId = contentUrl.match(/status\/(\d+)/)?.[1];
            if (tweetId) {
              console.log(`🔍 Fetching Twitter ${metric} for tweet ${tweetId}...`);
              console.log(`📡 API URL: ${API_URL}/twitter/${tweetId}/${metric}`);
              
              // Create AbortController for timeout (more compatible than AbortSignal.timeout)
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 15000);
              
              try {
                const response = await fetch(`${API_URL}/twitter/${tweetId}/${metric}`, {
                  method: 'GET',
                  headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                  },
                  signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                console.log(`📊 Response status: ${response.status}`);
                
                if (response.ok) {
                  const data = await response.json();
                  currentValue = data.count || 0;
                  console.log(`✅ Twitter ${metric} fetched successfully:`, currentValue);
                  
                  // Show user feedback that metrics were loaded
                  if (currentValue > 0) {
                    setTransactionStatus(`✅ Current ${metric}: ${currentValue.toLocaleString()}`);
                    setTimeout(() => setTransactionStatus(null), 3000);
                  }
                } else {
                  const errorText = await response.text();
                  console.error(`❌ Twitter API call failed with status ${response.status}:`, errorText);
                  setMetricsError(`Failed to fetch current ${metric}. Using manual target entry.`);
                  currentValue = 0;
                }
              } catch (fetchError) {
                clearTimeout(timeoutId);
                throw fetchError;
              }
            } else {
              setMetricsError('Invalid Twitter URL format');
              currentValue = 0;
            }
          } catch (error) {
            console.error('❌ Error fetching Twitter metrics:', error);
            
            // Provide specific error messages for different failure types
            if (error.name === 'AbortError') {
              setMetricsError('Request timeout - please check your internet connection and try again');
            } else if (error.message.includes('fetch')) {
              setMetricsError('Network error - unable to connect to metrics API. Using manual target entry.');
            } else {
              setMetricsError(`Metrics loading failed: ${error.message}. Using manual target entry.`);
            }
            
            currentValue = 0;
          }
        }

        setCurrentMetrics({ [metric]: currentValue });
        
        // Set minimum target to current value + 1
        const newMinimumTarget = currentValue + 1;
        setMinimumTarget(newMinimumTarget);
        
        // Update target if it's less than minimum
        if (parseInt(target) < newMinimumTarget) {
          setTarget(newMinimumTarget.toString());
        }

        console.log(`📊 Current ${platform} ${metric}:`, currentValue, '| Minimum target:', newMinimumTarget);
        
      } catch (error) {
        console.error('Error loading metrics:', error);
        setCurrentMetrics(null);
        setMinimumTarget(1);
        setMetricsError('Failed to load metrics. You can manually set a target value.');
      }
      setIsLoading(false);
    };

    loadMetrics();
  }, [contentUrl, platform, metric, retryCount]);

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
      // Validate target is greater than current metrics
      if (parseInt(target) < minimumTarget) {
        throw new Error(`Target must be at least ${minimumTarget} (current ${metric} + 1)`);
      }

      // Convert platform string to match backend schema (lowercase strings)
      let platformEnum;
      switch (platform.toLowerCase()) {
        case 'twitter':
          platformEnum = 'twitter';
          break;
        case 'youtube':
          platformEnum = 'youtube';
          break;
        case 'reddit':
          platformEnum = 'reddit';
          break;
        case 'spotify':
          platformEnum = 'spotify';
          break;
        case 'apple':
          platformEnum = 'apple';
          break;
        default:
          throw new Error('Invalid platform');
      }

      // Convert metric string to match backend schema (lowercase strings)
      let metricEnum;
      switch (metric.toLowerCase()) {
        case 'likes':
          metricEnum = 'likes';
          break;
        case 'comments':
          metricEnum = 'comments';
          break;
        case 'views':
          metricEnum = 'views';
          break;
        case 'upvotes':
          metricEnum = 'upvotes';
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
      
      // Navigate to all pools page after a short delay to show success message
      setTimeout(() => {
        navigate('/pools');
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
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
            {redditMetrics ? (
              // Show rich preview when metrics are loaded
              <div className="space-y-3">
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-orange-400 font-semibold text-lg mb-1">
                    📱 r/{redditMetrics.subreddit}
                  </h3>
                  <p className="text-white text-base font-medium mb-2 line-clamp-3">
                    {redditMetrics.title}
                  </p>
                  <p className="text-orange-300 text-sm">
                    by u/{redditMetrics.author}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-white/5 rounded-lg p-3 text-center">
                    <p className="text-orange-400 text-sm font-medium">Upvotes</p>
                    <p className="text-white font-bold text-xl">{redditMetrics.score?.toLocaleString()}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 text-center">
                    <p className="text-orange-400 text-sm font-medium">Comments</p>
                    <p className="text-white font-bold text-xl">{redditMetrics.num_comments?.toLocaleString()}</p>
                  </div>
                </div>
                
                <a 
                  href={contentUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-orange-400 hover:text-orange-300 text-sm font-medium transition-colors"
                >
                  <span className="mr-2">🔗</span>
                  View on Reddit
                </a>
              </div>
            ) : (
              // Fallback preview when metrics haven't loaded yet
              <div className="space-y-3">
                <div className="border-l-4 border-orange-500 pl-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">🤖</span>
                    <h3 className="text-orange-400 font-semibold">Reddit Post</h3>
                  </div>
                  <p className="text-white/80 text-sm">
                    Loading post preview...
                  </p>
                </div>
                
                <a 
                  href={contentUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-orange-400 hover:text-orange-300 text-sm font-medium transition-colors"
                >
                  <span className="mr-2">🔗</span>
                  View on Reddit
                </a>
                
                {isLoading && (
                  <div className="flex items-center space-x-2 text-orange-300 text-xs">
                    <div className="animate-spin w-3 h-3 border border-orange-400 border-t-transparent rounded-full"></div>
                    <span>Fetching post data...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      default:
        return <p className="text-red-400">Unsupported platform</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-4 text-center">Create New Pool</h1>
      
      {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 px-3 py-2 rounded-lg mb-3 text-sm">
          <p className="font-semibold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {transactionStatus && (
          <div className="bg-blue-500/10 border border-blue-500 text-blue-500 px-3 py-2 rounded-lg mb-3 text-sm">
          <p className="font-semibold">Status:</p>
          <p>{transactionStatus}</p>
        </div>
      )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Content Preview & Metrics */}
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-gray-700 p-4">
            <h2 className="text-lg font-bold text-white mb-4 text-center">Content Preview & Metrics</h2>
            
            {contentUrl ? (
              <div>
                <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-3 mb-4">
                  <div className="max-h-64 overflow-hidden rounded-lg">
                    {renderContentPreview()}
                  </div>
                  {isLoading && (
                    <div className="mt-2 text-center text-white/60 text-sm">
                      Loading metrics...
                    </div>
                  )}
                </div>

                {/* Current Metrics Display */}
                {currentMetrics && currentMetrics[metric] !== undefined && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                    <h3 className="text-blue-400 font-semibold mb-2">📊 Current Metrics</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-white/60">Current {metric}:</p>
                        <p className="text-white font-bold text-lg">{currentMetrics[metric].toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-white/60">Minimum Target:</p>
                        <p className="text-green-400 font-bold text-lg">{minimumTarget.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Metrics Error Display with Retry */}
                {metricsError && (
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-yellow-400 font-semibold">⚠️ Metrics Loading Issue</h3>
                      <button
                        onClick={() => {
                          setRetryCount(prev => prev + 1);
                          setMetricsError(null);
                        }}
                        className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 px-3 py-1 rounded text-xs font-medium transition-colors"
                        disabled={isLoading}
                      >
                        {isLoading ? 'Retrying...' : 'Retry'}
                      </button>
                    </div>
                    <p className="text-yellow-300 text-sm mb-2">{metricsError}</p>
                    <p className="text-yellow-200 text-xs">
                      💡 You can still create a pool by manually setting a target value above the current {metric} count.
                    </p>
                  </div>
                )}

                {/* Platform Specific Metrics */}
                {platform === 'youtube' && videoMetrics && (
                  <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    <h3 className="text-red-400 font-semibold mb-2">🎥 YouTube Stats</h3>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center">
                        <p className="text-white/60">Views</p>
                        <p className="text-white font-semibold">{videoMetrics.views?.toLocaleString()}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-white/60">Likes</p>
                        <p className="text-white font-semibold">{videoMetrics.likes?.toLocaleString()}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-white/60">Comments</p>
                        <p className="text-white font-semibold">{videoMetrics.comments?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reddit Specific Metrics */}
                {platform === 'reddit' && redditMetrics && (
                  <div className="mt-4 bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                    <h3 className="text-orange-400 font-semibold mb-2">🔥 Reddit Stats</h3>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center">
                        <p className="text-white/60">Upvotes</p>
                        <p className="text-white font-semibold">{redditMetrics.score?.toLocaleString()}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-white/60">Comments</p>
                        <p className="text-white font-semibold">{redditMetrics.num_comments?.toLocaleString()}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-white/60">Subreddit</p>
                        <p className="text-white font-semibold">r/{redditMetrics.subreddit}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Debug Information (helpful for mobile troubleshooting) */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="bg-gray-500/10 border border-gray-500/20 rounded-lg p-3 text-xs">
                    <h3 className="text-gray-400 font-semibold mb-2">🔧 Debug Info</h3>
                    <div className="space-y-1 text-gray-300">
                      <p>API URL: {API_URL}</p>
                      <p>Platform: {platform}</p>
                      <p>Metric: {metric}</p>
                      <p>Current Value: {currentMetrics?.[metric] ?? 'Not loaded'}</p>
                      <p>Minimum Target: {minimumTarget}</p>
                      <p>Retry Count: {retryCount}</p>
                      <p>User Agent: {navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'}</p>
                      <p>Network: {navigator.onLine ? 'Online' : 'Offline'}</p>
                      {platform === 'reddit' && (
                        <>
                          <p>Reddit Post ID: {extractRedditPostId(contentUrl) || 'Not found'}</p>
                          <p>Reddit Metrics: {redditMetrics ? 'Loaded' : 'Not loaded'}</p>
                          {redditMetrics && (
                            <>
                              <p>Upvotes: {redditMetrics.score}</p>
                              <p>Comments: {redditMetrics.num_comments}</p>
                              <p>Subreddit: r/{redditMetrics.subreddit}</p>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 border-2 border-dashed border-gray-600 rounded-lg">
                <div className="text-center">
                  <div className="text-4xl mb-2"><FontAwesomeIcon icon={faRedditAlien} /></div>
                  <p className="text-white/60">Enter a content URL to see preview</p>
                  <p className="text-white/40 text-sm">Twitter, YouTube, Spotify, etc.</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Form */}
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl border border-gray-700 p-4">
            <h2 className="text-lg font-bold text-white mb-4 text-center">Pool Configuration</h2>
            
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Platform and Content URL */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-white mb-1 text-sm">Platform</label>
          <select
            value={platform}
            onChange={handleChange}
            name="platform"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 appearance-none cursor-pointer text-sm"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
            required
          >
                    <option value="twitter" className="bg-gray-800 text-white">Twitter</option>
                    <option value="youtube" className="bg-gray-800 text-white">YouTube</option>
                    <option value="spotify" className="bg-gray-800 text-white">Spotify</option>
                    <option value="apple" className="bg-gray-800 text-white">Apple Music</option>
                    <option value="reddit" className="bg-gray-800 text-white">Reddit</option>
          </select>
        </div>

                <div>
                  <label className="block text-white mb-1 text-sm">Content URL</label>
          <input
            type="text"
            value={contentUrl}
            onChange={handleChange}
            name="contentUrl"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm"
            placeholder={
              platform === 'twitter' ? 'Enter tweet URL' :
              platform === 'youtube' ? 'Enter YouTube video URL' :
              platform === 'spotify' ? 'Enter Spotify track URL' :
              platform === 'apple' ? 'Enter Apple Music track URL' :
              platform === 'reddit' ? 'Enter Reddit post URL' :
              'Enter content URL'
            }
            required
          />
        </div>
              </div>

              {/* Title and Description */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-white mb-1 text-sm">Pool Title</label>
          <input
            type="text"
            value={title}
            onChange={handleChange}
            name="title"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm"
            placeholder="Enter pool title"
            required
          />
        </div>

                <div>
                  <label className="block text-white mb-1 text-sm">Description</label>
                  <input
                    type="text"
            value={description}
            onChange={handleChange}
            name="description"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm"
            placeholder="Describe what users are betting on"
            required
          />
                </div>
        </div>

              {/* Metric and Target */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white mb-1 text-sm">Metric</label>
          <select
            value={metric}
            onChange={handleChange}
            name="metric"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 appearance-none cursor-pointer text-sm"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
            required
          >
            {getPlatformMetrics(platform).map(option => (
                      <option key={option.value} value={option.value} className="bg-gray-800 text-white">
                {option.label}
              </option>
            ))}
          </select>
        </div>

                <div>
                  <label className="block text-white mb-1 text-sm">Target</label>
          <input
            type="number"
            value={target}
            onChange={handleChange}
            name="target"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm"
                    placeholder={`Target ${metric}`}
            min={minimumTarget}
            step="1"
            pattern="[0-9]*"
            inputMode="numeric"
            onKeyPress={(e) => {
              // Only allow numbers
              if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Tab') {
                e.preventDefault();
              }
            }}
            onPaste={(e) => {
              // Only allow pasting numbers
              const paste = (e.clipboardData || window.clipboardData).getData('text');
              if (!/^\d+$/.test(paste)) {
                e.preventDefault();
              }
            }}
            required
          />
          {parseInt(target) < minimumTarget && target && (
                    <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs">
                      <p className="text-yellow-400">
              ⚠️ Target must be at least {minimumTarget.toLocaleString()} (current {metric} + 1)
            </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Pool Duration */}
              <div>
                <label className="block text-white mb-1 text-sm">Duration</label>
                <div className="grid grid-cols-5 gap-1 mb-2">
                  {[
                    { label: '5m', minutes: 5, icon: '⚡' },
                    { label: '10m', minutes: 10, icon: '🔥' },
                    { label: '15m', minutes: 15, icon: '⏰' },
                    { label: '30m', minutes: 30, icon: '🎯' },
                    { label: '1h', minutes: 60, icon: '🚀' }
                  ].map((preset) => (
                    <button
                      key={preset.minutes}
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        const endTime = new Date(now.getTime() + preset.minutes * 60000);
                        const year = endTime.getFullYear();
                        const month = String(endTime.getMonth() + 1).padStart(2, '0');
                        const day = String(endTime.getDate()).padStart(2, '0');
                        const hours = String(endTime.getHours()).padStart(2, '0');
                        const minutes = String(endTime.getMinutes()).padStart(2, '0');
                        const formattedEndTime = `${year}-${month}-${day}T${hours}:${minutes}`;
                        setEndTime(formattedEndTime);
                      }}
                      className="bg-gradient-to-r from-cyan-600/20 to-green-600/20 hover:from-cyan-500/30 hover:to-green-500/30 border border-cyan-400/30 hover:border-cyan-400 text-white px-1 py-1 rounded transition-all duration-200 flex flex-col items-center"
                    >
                      <span className="text-xs">{preset.icon}</span>
                      <span className="text-xs font-medium">{preset.label}</span>
                    </button>
                  ))}
                </div>
                
                {endTime && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="p-1 bg-blue-500/10 border border-blue-500/20 rounded text-xs">
                      <p className="text-blue-400">
                        📅 {new Date(endTime).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <input
                      type="datetime-local"
                      value={endTime}
                      onChange={handleChange}
                      name="endTime"
                      className="w-full p-1 rounded bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 text-xs"
                      min={new Date().toISOString().slice(0, 16)}
                      required
                    />
                  </div>
          )}
        </div>

              {/* Initial Bet */}
            <div>
                <label className="block text-white mb-1 text-sm">Initial Bet</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <select
                value={initialBetSide}
                onChange={handleChange}
                name="initialBetSide"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 appearance-none cursor-pointer text-sm"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
                required
              >
                    <option value="favor" className="bg-gray-800 text-white">🚀 Moonshot</option>
                    <option value="against" className="bg-gray-800 text-white">💩 No Chance</option>
              </select>
                  
              <input
                type="number"
                value={initialBetAmount}
                onChange={handleChange}
                name="initialBetAmount"
                    className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm"
                    placeholder="Amount (SOL)"
                min="0.01"
                step="0.01"
                pattern="[0-9]*\.?[0-9]*"
                inputMode="decimal"
                onKeyPress={(e) => {
                  // Only allow numbers, decimal point, and navigation keys
                  if (!/[0-9.]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Tab') {
                    e.preventDefault();
                  }
                  // Prevent multiple decimal points
                  if (e.key === '.' && e.target.value.includes('.')) {
                    e.preventDefault();
                  }
                }}
                onPaste={(e) => {
                  // Only allow pasting valid decimal numbers
                  const paste = (e.clipboardData || window.clipboardData).getData('text');
                  if (!/^\d*\.?\d*$/.test(paste)) {
                    e.preventDefault();
                  }
                }}
                required
              />
          </div>
          
                {/* Mini Initial Bet Preview */}
          {initialBetAmount && parseFloat(initialBetAmount) > 0 && (
                  <div className="mt-2 p-2 bg-white/5 rounded border border-white/10 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-white/60">{initialBetAmount} SOL on</span>
                      <span className="text-white font-semibold">
                        {initialBetSide === 'favor' ? '🚀 Moonshot' : '💩 No Chance'}
                      </span>
              </div>
            </div>
          )}
        </div>

              {/* Action Buttons */}
              <div className="flex justify-center space-x-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/')}
                  className="px-4 py-2 rounded-lg text-white hover:bg-gray-700 transition-colors border border-gray-600 text-sm"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
                  className={`bg-gradient-to-r from-cyan-500 to-green-500 text-white px-4 py-2 rounded-lg font-semibold text-sm ${
                    isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:from-cyan-400 hover:to-green-400'
            } transition-colors`}
            disabled={isLoading}
          >
            {isLoading ? 'Creating...' : 'Create Pool'}
          </button>
        </div>
      </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreatePool; 