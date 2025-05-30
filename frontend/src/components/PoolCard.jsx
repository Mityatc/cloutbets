import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import CountdownTimer from './CountdownTimer';
import TweetEmbed from './TweetEmbed';
import HeartButton from './HeartButton';
import { LikeButton } from './LikeButton';
import { placeBet, claimRewards } from '../services/api';
import { YOUTUBE_API_KEY, REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, API_URL } from '../config/constants';

function PoolCard({ pool, onUpdate }) {
  const wallet = useWallet();
  const { publicKey } = wallet;
  const [selectedOption, setSelectedOption] = useState(null);
  const [betAmount, setBetAmount] = useState('');
  const [isPoolEnded, setIsPoolEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [videoMetrics, setVideoMetrics] = useState(null);
  const [redditMetrics, setRedditMetrics] = useState(null);
  const [claimableAmount, setClaimableAmount] = useState(0);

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
          // Basic info
          score: post.score,
          num_comments: post.num_comments,
          subreddit: post.subreddit,
          author: post.author,
          title: post.title,
          selftext: post.selftext,
          url: post.url,
          permalink: post.permalink,
          domain: post.domain,
          
          // Media detection
          is_video: post.is_video,
          post_hint: post.post_hint,
          
          // Images and previews
          preview: post.preview,
          url_overridden_by_dest: post.url_overridden_by_dest,
          
          // Video content
          secure_media: post.secure_media,
          media: post.media,
          secure_media_embed: post.secure_media_embed,
          media_embed: post.media_embed,
          
          // Gallery content (for multiple images)
          is_gallery: post.is_gallery,
          media_metadata: post.media_metadata,
          gallery_data: post.gallery_data,
          
          // Thumbnail
          thumbnail: post.thumbnail,
          thumbnail_width: post.thumbnail_width,
          thumbnail_height: post.thumbnail_height,
          
          // Additional media info
          crosspost_parent_list: post.crosspost_parent_list,
          
          // Post timestamps
          created_utc: post.created_utc,
          
          // Awards and gildings
          total_awards_received: post.total_awards_received,
          all_awardings: post.all_awardings,
          
          // Flair
          link_flair_text: post.link_flair_text,
          author_flair_text: post.author_flair_text,
          
          // Stickied and pinned status
          stickied: post.stickied,
          pinned: post.pinned,
          
          // NSFW and spoiler flags
          over_18: post.over_18,
          spoiler: post.spoiler,
          
          // Quarantine status
          quarantine: post.quarantine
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

  useEffect(() => {
    const calculateClaimableAmount = async () => {
      if (isPoolEnded && publicKey && pool.tokenManagerId) {
        try {
          const response = await fetch(`${API_URL}/pools/${pool._id}/claimable/${publicKey.toString()}`);
          const data = await response.json();
          setClaimableAmount(data.claimableAmount);
        } catch (error) {
          console.error('Error fetching claimable amount:', error);
        }
      }
    };

    calculateClaimableAmount();
  }, [isPoolEnded, publicKey, pool]);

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

    try {
      setIsLoading(true);
      setError(null);

      const betData = {
        amount: amount * LAMPORTS_PER_SOL, // Convert SOL to lamports
        position: selectedOption,
        poolTokenManagerId: pool.tokenManagerId
      };

      const result = await placeBet(pool._id, betData, wallet);
      
      // Clear form and update pool data
      setBetAmount('');
      setSelectedOption(null);
      if (onUpdate) onUpdate();
      
    } catch (error) {
      console.error('Error placing bet:', error);
      setError(error.message || 'Failed to place bet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!publicKey) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      await claimRewards(pool._id, publicKey);
      
      // Reset claimable amount and update pool data
      setClaimableAmount(0);
      if (onUpdate) onUpdate();
      
    } catch (error) {
      console.error('Error claiming rewards:', error);
      setError(error.message || 'Failed to claim rewards');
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
        // Handle Reddit galleries (multiple images)
        if (metrics.is_gallery && metrics.media_metadata && metrics.gallery_data) {
            const galleryItems = metrics.gallery_data.items || [];
            return (
                <div className="space-y-2">
                    <p className="text-white/60 text-sm">Gallery ({galleryItems.length} images)</p>
                    <div className="grid grid-cols-2 gap-2">
                        {galleryItems.slice(0, 4).map((item, index) => {
                            const mediaId = item.media_id;
                            const mediaInfo = metrics.media_metadata[mediaId];
                            if (mediaInfo?.s?.u) {
                                const imageUrl = mediaInfo.s.u.replace(/&amp;/g, '&');
                                return (
                                    <div key={index} className="relative pb-[100%] h-0">
                                        <img
                                            className="absolute top-0 left-0 w-full h-full object-cover rounded-lg"
                                            src={imageUrl}
                                            alt={`Gallery image ${index + 1}`}
                                            loading="lazy"
                                        />
                                    </div>
                                );
                            }
                            return null;
                        })}
                        {galleryItems.length > 4 && (
                            <div className="relative pb-[100%] h-0 bg-white/10 rounded-lg flex items-center justify-center">
                                <span className="absolute inset-0 flex items-center justify-center text-white/60 text-sm">
                                    +{galleryItems.length - 4} more
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        // Handle Reddit videos
        if (metrics.is_video && metrics.secure_media?.reddit_video?.fallback_url) {
            const videoUrl = metrics.secure_media.reddit_video.fallback_url;
            return (
                <div className="relative pb-[56.25%] h-0">
                    <video
                        className="absolute top-0 left-0 w-full h-full rounded-lg"
                        controls
                        poster={metrics.preview?.images?.[0]?.source?.url?.replace(/&amp;/g, '&')}
                        src={videoUrl}
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>
            );
        }

        // Handle external videos (YouTube, etc.)
        if (metrics.secure_media_embed?.content || metrics.media_embed?.content) {
            const embedContent = metrics.secure_media_embed?.content || metrics.media_embed?.content;
            return (
                <div 
                    className="relative pb-[56.25%] h-0"
                    dangerouslySetInnerHTML={{ __html: embedContent }}
                />
            );
        }

        // Handle direct image posts
        if (metrics.post_hint === 'image' && metrics.preview?.images?.[0]?.source) {
            const imageUrl = metrics.preview.images[0].source.url.replace(/&amp;/g, '&');
            return (
                <div className="relative pb-[56.25%] h-0">
                    <img
                        className="absolute top-0 left-0 w-full h-full object-contain rounded-lg"
                        src={imageUrl}
                        alt={metrics.title}
                        loading="lazy"
                    />
                </div>
            );
        }

        // Handle external image links (imgur, i.redd.it, etc.)
        if (metrics.url && (
            metrics.url.includes('i.redd.it') || 
            metrics.url.includes('i.imgur.com') ||
            metrics.url.includes('imgur.com') ||
            metrics.url.match(/\.(jpg|jpeg|png|gif|webp)$/i)
        )) {
            let imageUrl = metrics.url;
            
            // Convert imgur links to direct image links
            if (metrics.url.includes('imgur.com') && !metrics.url.includes('i.imgur.com')) {
                const imgurId = metrics.url.split('/').pop();
                imageUrl = `https://i.imgur.com/${imgurId}.jpg`;
            }
            
            return (
                <div className="relative pb-[56.25%] h-0">
                    <img
                        className="absolute top-0 left-0 w-full h-full object-contain rounded-lg"
                        src={imageUrl}
                        alt={metrics.title}
                        loading="lazy"
                        onError={(e) => {
                            // Fallback: try with different extension
                            if (imageUrl.endsWith('.jpg')) {
                                e.target.src = imageUrl.replace('.jpg', '.png');
                            }
                        }}
                    />
                </div>
            );
        }

        // Handle thumbnail fallback
        if (metrics.thumbnail && metrics.thumbnail !== 'self' && metrics.thumbnail !== 'default' && metrics.thumbnail.startsWith('http')) {
            return (
                <div className="relative pb-[56.25%] h-0">
                    <img
                        className="absolute top-0 left-0 w-full h-full object-contain rounded-lg opacity-60"
                        src={metrics.thumbnail}
                        alt="Thumbnail"
                        loading="lazy"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                        <span className="text-white/80 text-sm">Preview not available</span>
                    </div>
                </div>
            );
        }

        return null;
    };

    const formatDate = (utcTimestamp) => {
        return new Date(utcTimestamp * 1000).toLocaleString();
    };

    return (
        <>
            <div className="p-4 bg-white/5 rounded-lg">
                {/* Flair and badges */}
                <div className="flex flex-wrap gap-2 mb-2">
                    {metrics.link_flair_text && (
                        <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded">
                            {metrics.link_flair_text}
                        </span>
                    )}
                    {metrics.stickied && (
                        <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded">
                            📌 Pinned
                        </span>
                    )}
                    {metrics.over_18 && (
                        <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded">
                            🔞 NSFW
                        </span>
                    )}
                    {metrics.spoiler && (
                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded">
                            ⚠️ Spoiler
                        </span>
                    )}
                </div>

                <a 
                    href={`https://reddit.com${metrics.permalink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-neon-green transition-colors"
                >
                    <h3 className="text-lg font-semibold mb-2">
                        {metrics.title}
                    </h3>
                    <div className="flex items-center gap-2 text-white/60 mb-2 text-sm">
                        <span>by u/{metrics.author}</span>
                        {metrics.author_flair_text && (
                            <span className="px-2 py-0.5 bg-white/10 rounded text-xs">
                                {metrics.author_flair_text}
                            </span>
                        )}
                        <span>in r/{metrics.subreddit}</span>
                        <span>•</span>
                        <span>{formatDate(metrics.created_utc)}</span>
                    </div>
                    {metrics.selftext && (
                        <p className="text-white/80 text-sm mb-4 line-clamp-3">
                            {metrics.selftext}
                        </p>
                    )}
                </a>
                
                {/* Media content */}
                {renderMedia()}

                {/* Awards display */}
                {metrics.total_awards_received > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                        <span className="text-yellow-400 text-sm">🏆 {metrics.total_awards_received} awards</span>
                    </div>
                )}
            </div>
            
            {/* Stats grid */}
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
      case 'applemusic':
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
            <p className="text-white/60">Unsupported platform: {pool.platform}</p>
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

      {/* Heart Button for Music Platforms */}
      {(pool.platform === 'spotify' || pool.platform === 'apple' || pool.platform === 'applemusic') && !isPoolEnded && (
        <div className="mb-6">
          {console.log('PoolCard rendering HeartButton for pool:', {
            poolId: pool._id || pool.id,
            poolKeys: Object.keys(pool),
            platform: pool.platform,
            pool: pool
          })}
          <HeartButton 
            poolId={pool._id || pool.id}
            userWallet={publicKey?.toString()}
            platform={pool.platform}
            disabled={isLoading}
            onHeartUpdate={(heartCount) => {
              console.log('Heart count updated:', heartCount);
              // Optionally trigger pool refresh
              if (onUpdate) onUpdate();
            }}
          />
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-xl font-semibold text-white mb-2">{pool.title || 'Untitled Pool'}</h3>
        <p className="text-white/60">{pool.description || 'No description provided'}</p>
      </div>

      <div className="mb-6 p-4 bg-white/5 rounded-lg">
        <h4 className="text-lg font-medium text-white mb-2">🎯 Target</h4>
        <p className="text-white/80">
          Will this {pool.platform === 'twitter' ? 'tweet' : 
                   pool.platform === 'youtube' ? 'video' : 
                   pool.platform === 'spotify' || pool.platform === 'applemusic' ? 'track' :
                   'post'} reach {(pool.targetValue || pool.target)?.toLocaleString()} {pool.metric}?
        </p>
      </div>

      {/* Current Bet Amounts */}
      <div className="mb-6 p-4 bg-white/5 rounded-lg">
        <h4 className="text-lg font-medium text-white mb-3">💰 Current Pool</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-white/60 text-sm">🚀 Moonshot</p>
            <p className="text-white font-semibold">{((pool.favorAmount || 0) / LAMPORTS_PER_SOL).toFixed(4)} SOL</p>
          </div>
          <div className="text-center">
            <p className="text-white/60 text-sm">💩 No Chance</p>
            <p className="text-white font-semibold">{((pool.againstAmount || 0) / LAMPORTS_PER_SOL).toFixed(4)} SOL</p>
          </div>
        </div>
        <div className="mt-2 text-center">
          <p className="text-white/40 text-sm">Total: {(totalPoolAmount / LAMPORTS_PER_SOL).toFixed(4)} SOL</p>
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

      {isPoolEnded && claimableAmount > 0 && (
        <div className="mt-4 p-4 bg-green-500/10 border border-green-500 rounded-lg">
          <p className="text-green-500 font-semibold">
            You can claim: {claimableAmount / LAMPORTS_PER_SOL} SOL
          </p>
          <button
            onClick={handleClaim}
            className="mt-2 bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Claiming...' : 'Claim Rewards'}
          </button>
        </div>
      )}

      <div className="mt-6 text-center">
        <CountdownTimer endTime={pool.endTime} onEnd={() => setIsPoolEnded(true)} />
      </div>
    </div>
  );
}

export default PoolCard; 