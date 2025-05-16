import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import CountdownTimer from './CountdownTimer';
import TweetEmbed from './TweetEmbed';
import { LikeButton } from './LikeButton';
import { placeBet } from '../services/api';
import { YOUTUBE_API_KEY, REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, API_URL } from '../config/constants';

function PoolCard({ pool, onUpdate }) {
  const { publicKey } = useWallet();
  const [selectedOption, setSelectedOption] = useState(null);
  const [betAmount, setBetAmount] = useState('');
  const [isPoolEnded, setIsPoolEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [videoMetrics, setVideoMetrics] = useState(null);
  const [redditMetrics, setRedditMetrics] = useState(null);

  const extractYouTubeVideoId = (url) => {
    if (!url) return null;
    const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const extractRedditPostId = (url) => {
    if (!url) return null;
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
      const apiUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
      apiUrl.searchParams.append('part', 'statistics');
      apiUrl.searchParams.append('id', videoId);
      apiUrl.searchParams.append('key', YOUTUBE_API_KEY);

      const response = await fetch(apiUrl);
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

  useEffect(() => {
    const checkPoolStatus = () => {
      const now = Date.now();
      setIsPoolEnded(now >= pool.endTime);
    };
    
    checkPoolStatus();
    const interval = setInterval(checkPoolStatus, 1000);
    return () => clearInterval(interval);
  }, [pool.endTime]);

  useEffect(() => {
    const loadMetrics = async () => {
      if (pool?.platform === 'youtube' && pool?.contentUrl) {
        const videoId = extractYouTubeVideoId(pool.contentUrl);
        if (videoId) {
          const metrics = await fetchYouTubeMetrics(videoId);
          setVideoMetrics(metrics);
        }
      } else if (pool?.platform === 'reddit' && pool?.contentUrl) {
        const postId = extractRedditPostId(pool.contentUrl);
        if (postId) {
          const metrics = await fetchRedditMetrics(postId);
          setRedditMetrics(metrics);
        }
      }
    };

    loadMetrics();
  }, [pool]);

  const handleBet = async () => {
    if (!publicKey) {
      setError('Please connect your wallet first');
      return;
    }

    if (!selectedOption || !betAmount || isPoolEnded) {
      setError('Please select a bet option and enter an amount');
      return;
    }

    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid bet amount');
      return;
    }

    if (!pool._id) {
      setError('Invalid pool ID');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log('Starting bet placement...');
      const betData = {
        user: publicKey.toString(),
        amount: amount,
        position: selectedOption,
        transactionSignature: 'pending' // This will be updated after the Solana transaction
      };

      console.log('Sending bet data:', betData);
      console.log('Pool ID:', pool._id);
      const result = await placeBet(pool._id, betData, window.solana);
      console.log('Bet placement result:', result);

      setBetAmount('');
      setSelectedOption(null);
      if (onUpdate) {
        console.log('Calling onUpdate to refresh pools...');
        onUpdate();
      }
    } catch (err) {
      console.error('Error in handleBet:', err);
      setError(err.message || 'Failed to place bet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Ensure pool and its properties exist
  if (!pool) {
    return (
      <div className="bg-dark-lighter/30 rounded-lg p-6 backdrop-blur-sm border border-white/10">
        <p className="text-white/60">Invalid pool data</p>
      </div>
    );
  }

  const totalPoolAmount = (pool.favorAmount || 0) + (pool.againstAmount || 0);

  const renderRedditContent = (metrics) => {
    if (!metrics) return null;

    const renderMedia = () => {
        if (metrics.is_video) {
            // Handle video content
            const videoUrl = metrics.secure_media?.reddit_video?.fallback_url;
            if (videoUrl) {
                return (
                    <div className="relative pb-[56.25%] h-0">
                        <video
                            className="absolute top-0 left-0 w-full h-full rounded-lg"
                            controls
                            src={videoUrl}
                        />
                    </div>
                );
            }
        } else if (metrics.post_hint === 'image' && metrics.preview?.images?.[0]?.source) {
            // Handle image content
            const imageUrl = metrics.preview.images[0].source.url.replace(/&amp;/g, '&');
            return (
                <div className="relative pb-[56.25%] h-0">
                    <img
                        className="absolute top-0 left-0 w-full h-full object-contain rounded-lg"
                        src={imageUrl}
                        alt={metrics.title}
                    />
                </div>
            );
        } else if (metrics.media_embed?.content) {
            // Handle embedded content
            return (
                <div 
                    className="relative pb-[56.25%] h-0"
                    dangerouslySetInnerHTML={{ __html: metrics.media_embed.content }}
                />
            );
        }
        return null;
    };

    return (
        <>
            <div className="p-4 bg-white/5 rounded-lg">
                <a 
                    href={metrics.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-neon-green transition-colors"
                >
                    <h3 className="text-lg font-semibold mb-2">
                        {metrics.title}
                    </h3>
                    <p className="text-white/60 mb-2">
                        Posted by u/{metrics.author} in r/{metrics.subreddit}
                    </p>
                    {metrics.selftext && (
                        <p className="text-white/80 text-sm mb-4">
                            {metrics.selftext}
                        </p>
                    )}
                </a>
                {renderMedia()}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-white/60 text-sm">Upvotes</p>
                    <p className="text-white font-semibold">{metrics.score.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-white/60 text-sm">Comments</p>
                    <p className="text-white font-semibold">{metrics.num_comments.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-white/60 text-sm">Subreddit</p>
                    <p className="text-white text-sm truncate max-w-full" title={`r/${metrics.subreddit}`}>
                        r/{metrics.subreddit}
                    </p>
                </div>
            </div>
        </>
    );
  };

  const renderMusicContent = (url) => {
    const trackId = extractSpotifyTrackId(url) || extractAppleMusicTrackId(url);
    if (!trackId) return null;

    return (
      <div className="p-4 bg-white/5 rounded-lg">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold mb-2">{pool.title}</h3>
            <p className="text-white/60 mb-4">{pool.description}</p>
          </div>
          <LikeButton trackId={trackId} />
        </div>
        <div className="flex items-center space-x-4 text-sm text-white/60">
          <span>Platform: {pool.platform}</span>
          <span>Created: {new Date(pool.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (!pool.contentUrl) {
      return (
        <div className="p-4 bg-white/5 rounded-lg text-center">
          <p className="text-white/60">No content URL provided</p>
        </div>
      );
    }

    switch (pool.platform) {
      case 'twitter':
        return <TweetEmbed tweetUrl={pool.contentUrl} />;
      
      case 'youtube':
        const videoId = extractYouTubeVideoId(pool.contentUrl);
        if (!videoId) {
          return (
            <div className="p-4 bg-white/5 rounded-lg text-center">
              <p className="text-white/60">Invalid YouTube URL</p>
            </div>
          );
        }

        return (
          <>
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
            {videoMetrics && (
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="p-3 bg-white/5 rounded-lg text-center">
                  <p className="text-white/60 text-sm">Views</p>
                  <p className="text-white font-semibold">{videoMetrics.views.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg text-center">
                  <p className="text-white/60 text-sm">Likes</p>
                  <p className="text-white font-semibold">{videoMetrics.likes.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg text-center">
                  <p className="text-white/60 text-sm">Comments</p>
                  <p className="text-white font-semibold">{videoMetrics.comments.toLocaleString()}</p>
                </div>
              </div>
            )}
          </>
        );

      case 'spotify':
        const spotifyTrackId = extractSpotifyTrackId(pool.contentUrl);
        if (!spotifyTrackId) {
          return (
            <div className="p-4 bg-white/5 rounded-lg text-center">
              <p className="text-white/60">Invalid Spotify URL</p>
            </div>
          );
        }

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
        const appleTrackId = extractAppleMusicTrackId(pool.contentUrl);
        if (!appleTrackId) {
          return (
            <div className="p-4 bg-white/5 rounded-lg text-center">
              <p className="text-white/60">Invalid Apple Music URL</p>
            </div>
          );
        }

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
        const postId = extractRedditPostId(pool.contentUrl);
        if (!postId) {
          return (
            <div className="p-4 bg-white/5 rounded-lg text-center">
              <p className="text-white/60">Invalid Reddit URL</p>
            </div>
          );
        }

        return redditMetrics ? renderRedditContent(redditMetrics) : (
          <div className="p-4 bg-white/5 rounded-lg text-center">
            <p className="text-white/60">Loading Reddit post...</p>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-white/5 rounded-lg text-center">
            <p className="text-white/60">Unsupported platform</p>
          </div>
        );
    }
  };

  return (
    <div className="bg-dark-lighter/30 rounded-lg p-6 backdrop-blur-sm border border-white/10">
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Content Embed */}
      <div className="mb-6">
        {renderContent()}
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold text-white mb-2">{pool.title || 'Untitled Pool'}</h3>
        <p className="text-white/60">{pool.description || 'No description provided'}</p>
      </div>

      <div className="mb-6 p-4 bg-white/5 rounded-lg">
        <h4 className="text-lg font-medium text-white mb-2">🎯 Target</h4>
        <p className="text-white/80">
          Will this {pool.platform === 'twitter' ? 'tweet' : 
                   pool.platform === 'youtube' ? 'video' : 
                   pool.platform === 'spotify' || pool.platform === 'apple' ? 'track' :
                   'post'} reach {pool.target?.toLocaleString()} {pool.metric}?
        </p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="p-4 bg-white/5 rounded-lg text-center">
          <p className="text-white/60 text-sm mb-1">Total Pool</p>
          <p className="text-white text-xl font-semibold">
            {(pool.favorAmount + pool.againstAmount).toFixed(2)} SOL
          </p>
        </div>
        <div className="p-4 bg-white/5 rounded-lg text-center">
          <p className="text-white/60 text-sm mb-1">🚀 Moonshot</p>
          <p className="text-white text-xl font-semibold">{pool.favorAmount?.toFixed(2) || '0.00'} SOL</p>
        </div>
        <div className="p-4 bg-white/5 rounded-lg text-center">
          <p className="text-white/60 text-sm mb-1">💩 No Chance</p>
          <p className="text-white text-xl font-semibold">{pool.againstAmount?.toFixed(2) || '0.00'} SOL</p>
        </div>
      </div>

      {!isPoolEnded && (
        <>
          <div className="mb-6">
            <h4 className="text-lg font-medium text-white mb-3">Place Your Bet</h4>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setSelectedOption('favor')}
                disabled={isLoading}
                className={`p-4 rounded-lg text-left transition-colors ${
                  selectedOption === 'favor'
                    ? 'bg-neon-green text-black'
                    : 'bg-white/5 hover:bg-white/10 text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <span className="text-xl mr-2">🚀</span>
                <span className="font-medium">Moonshot</span>
              </button>
              <button
                onClick={() => setSelectedOption('against')}
                disabled={isLoading}
                className={`p-4 rounded-lg text-left transition-colors ${
                  selectedOption === 'against'
                    ? 'bg-neon-green text-black'
                    : 'bg-white/5 hover:bg-white/10 text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <span className="text-xl mr-2">💩</span>
                <span className="font-medium">No Chance</span>
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-white mb-2">Bet Amount (SOL)</label>
            <input
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(e.target.value)}
              className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white"
              placeholder="Enter amount"
              min="0.01"
              step="0.01"
              disabled={isLoading}
            />
          </div>

          <button
            onClick={handleBet}
            disabled={!selectedOption || !betAmount || isLoading}
            className="w-full bg-neon-green text-black px-6 py-3 rounded-lg font-semibold hover:bg-neon-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Placing Bet...' : 'Place Bet'}
          </button>
        </>
      )}

      <div className="mt-6 text-center">
        <CountdownTimer endTime={pool.endTime} onEnd={() => setIsPoolEnded(true)} />
      </div>
    </div>
  );
}

export default PoolCard; 