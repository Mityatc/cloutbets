import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, MinusIcon, CalendarIcon, PlayIcon, HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { SOLANA_RPC_URL, API_URL } from '../config/constants';
import { claimRewards } from '../services/api';
import TweetEmbed from './TweetEmbed';
import CountdownTimer from './CountdownTimer';
import HeartButton from './HeartButton';
import { LikeButton } from './LikeButton';
import { placeBet } from '../services/api';
import { YOUTUBE_API_KEY, REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET } from '../config/constants';
import authService from '../services/authService';
import XLoginButton from './XLoginButton';

function PoolCard({ pool, onUpdate }) {
  const wallet = useWallet();
  const navigate = useNavigate();
  const { publicKey } = wallet;
  const [selectedOption, setSelectedOption] = useState(null);
  const [betAmount, setBetAmount] = useState('');
  const [isPoolEnded, setIsPoolEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [videoMetrics, setVideoMetrics] = useState(null);
  const [redditMetrics, setRedditMetrics] = useState(null);
  const [twitterMetrics, setTwitterMetrics] = useState(null);
  const [heartCount, setHeartCount] = useState(0);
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

  const fetchTwitterMetrics = async (tweetUrl) => {
    try {
      // Extract tweet ID from URL
      const tweetIdMatch = tweetUrl.match(/status\/(\d+)/);
      if (!tweetIdMatch) {
        console.log('No tweet ID found in URL:', tweetUrl);
        return null;
      }
      
      const tweetId = tweetIdMatch[1];
      const apiEndpoint = `${API_URL}/twitter/${tweetId}/likes`;
      console.log('Fetching Twitter metrics from:', apiEndpoint);
      
      const response = await fetch(apiEndpoint);
      console.log('Twitter API response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Twitter API response data:', data);
        return {
          likes: data.count || 0  // Backend returns count field
        };
      } else {
        console.error('Twitter API error:', response.status, await response.text());
      }
      return null;
    } catch (error) {
      console.error('Error fetching Twitter metrics:', error);
      return null;
    }
  };

  const fetchHeartCount = async (poolId) => {
    try {
      const response = await fetch(`${API_URL}/pools/${poolId}/hearts`);
      if (response.ok) {
        const data = await response.json();
        return data.heartCount || 0;
      }
      return 0;
    } catch (error) {
      console.error('Error fetching heart count:', error);
      return 0;
    }
  };

  useEffect(() => {
    const checkPoolStatus = () => {
      const now = Date.now();
      const poolEndTime = new Date(pool.endTime).getTime();
      setIsPoolEnded(now >= poolEndTime);
    };
    
    checkPoolStatus();
    const interval = setInterval(checkPoolStatus, 1000);
    return () => clearInterval(interval);
  }, [pool.endTime]);

  // Also check pool status from database if available
  useEffect(() => {
    if (pool.status === 'ended') {
      setIsPoolEnded(true);
    }
  }, [pool.status]);

  useEffect(() => {
    const loadMetrics = async () => {
      if (!pool.contentUrl) return;
      
      setIsLoading(true);
      try {
        if (pool.platform === 'youtube') {
        const videoId = extractYouTubeVideoId(pool.contentUrl);
        if (videoId) {
          const metrics = await fetchYouTubeMetrics(videoId);
          setVideoMetrics(metrics);
        }
        } else if (pool.platform === 'reddit') {
        const postId = extractRedditPostId(pool.contentUrl);
        if (postId) {
          const metrics = await fetchRedditMetrics(postId);
          setRedditMetrics(metrics);
        }
        } else if (pool.platform === 'twitter') {
          const metrics = await fetchTwitterMetrics(pool.contentUrl);
          setTwitterMetrics(metrics);
        } else if (pool.platform === 'spotify' || pool.platform === 'apple') {
          const hearts = await fetchHeartCount(pool._id || pool.id);
          setHeartCount(hearts);
        }
      } catch (error) {
        console.error('Error loading metrics:', error);
      }
      setIsLoading(false);
    };

    loadMetrics();
    
    // Refresh metrics every 30 seconds
    const interval = setInterval(loadMetrics, 30000);
    return () => clearInterval(interval);
  }, [pool.contentUrl, pool.platform, pool._id, pool.id]);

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

    if (!authService.isAuthenticated) {
      setError('Please sign in with X to place bets');
      return;
    }

    if (isPoolEnded) {
      setError('This pool has ended. You can no longer place bets.');
      return;
    }

    if (!selectedOption || !betAmount) {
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
              <p className="text-red-400">Invalid YouTube URL</p>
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
              <p className="text-red-400">Invalid Spotify URL</p>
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
              <p className="text-red-400">Invalid Apple Music URL</p>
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
              <p className="text-red-400">Invalid Reddit URL</p>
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
            <p className="text-red-400">Unsupported platform: {pool.platform}</p>
          </div>
        );
    }
  };

  return (
    <div className="bg-dark-lighter/30 rounded-lg p-2 sm:p-3 backdrop-blur-sm border border-white/10">
      {error && (
        <div className="mb-2 p-2 bg-red-500/10 border border-red-500/20 rounded text-xs">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Content Embed - Responsive */}
      <div className="mb-2 sm:mb-3">
        {renderContent()}
      </div>

      {/* Heart Button for Music Platforms */}
      {(pool.platform === 'spotify' || pool.platform === 'apple') && !isPoolEnded && (
        <div className="mb-2">
          <HeartButton 
            poolId={pool._id || pool.id}
            userWallet={publicKey?.toString()}
            platform={pool.platform}
            disabled={isLoading}
            onHeartUpdate={(heartCount) => {
              if (onUpdate) onUpdate();
            }}
          />
        </div>
      )}

      {/* Title and Description - Responsive */}
      <div className="mb-2 sm:mb-3">
        <button
          onClick={() => navigate(`/pool/${pool._id || pool.id}`)}
          className="text-left w-full hover:bg-white/5 rounded p-1 -m-1 transition-colors group"
        >
          <h3 className="text-xs sm:text-sm font-semibold text-white mb-1 group-hover:text-cyan-400 transition-colors line-clamp-1">
            {pool.title || 'Untitled Pool'}
          </h3>
          <p className="text-white/60 text-xs line-clamp-1">{pool.description || 'No description provided'}</p>
        </button>
      </div>

      {/* Combined Target + Pool Info + Current Metrics - Responsive */}
      <div className="mb-2 sm:mb-3 p-2 bg-white/5 rounded">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-2">
          <div className="flex-1 w-full sm:w-auto">
            <p className="text-white/60 text-xs">🎯 Target: {(pool.targetValue || pool.target || 0).toLocaleString()} {pool.metricType || pool.metric || 'metric'}</p>
            {/* Current Metrics Display */}
            <div className="mt-1">
              {/* Twitter Metrics */}
              {pool.platform === 'twitter' && (
                <div>
                  <p className="text-cyan-400 text-xs font-medium">
                    📊 Current: {twitterMetrics?.likes ? `${twitterMetrics.likes.toLocaleString()} likes` : 'Loading Twitter likes...'}
                  </p>
                  {twitterMetrics?.likes && (
                    <div className="mt-1">
                      <div className="flex justify-between text-xs text-white/60">
                        <span>{((twitterMetrics.likes / (pool.targetValue || pool.target || 1)) * 100).toFixed(1)}% to goal</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1 mt-1">
                        <div 
                          className="bg-gradient-to-r from-cyan-400 to-purple-400 h-1 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (twitterMetrics.likes / (pool.targetValue || pool.target || 1)) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* YouTube Comprehensive Metrics */}
              {pool.platform === 'youtube' && (
                <div>
                  <p className="text-cyan-400 text-xs font-medium">
                    📊 Current: {videoMetrics ? `${videoMetrics.views?.toLocaleString() || 0} views, ${videoMetrics.likes?.toLocaleString() || 0} likes, ${videoMetrics.comments?.toLocaleString() || 0} comments` : 'Loading YouTube metrics...'}
                  </p>
                  {videoMetrics && (
                    <div className="mt-2">
                      {/* YouTube Stats Grid - Responsive */}
                      <div className="grid grid-cols-3 gap-1 sm:gap-2">
                        <div className="p-1 sm:p-2 bg-white/5 rounded text-center">
                          <p className="text-white/60 text-xs">Views</p>
                          <p className="text-white font-semibold text-xs">{videoMetrics.views?.toLocaleString() || 0}</p>
                        </div>
                        <div className="p-1 sm:p-2 bg-white/5 rounded text-center">
                          <p className="text-white/60 text-xs">Likes</p>
                          <p className="text-white font-semibold text-xs">{videoMetrics.likes?.toLocaleString() || 0}</p>
                        </div>
                        <div className="p-1 sm:p-2 bg-white/5 rounded text-center">
                          <p className="text-white/60 text-xs">Comments</p>
                          <p className="text-white font-semibold text-xs">{videoMetrics.comments?.toLocaleString() || 0}</p>
                        </div>
                      </div>
                      {/* Progress bar based on main metric (usually views) */}
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-white/60">
                          <span>{((videoMetrics.views / (pool.targetValue || pool.target || 1)) * 100).toFixed(1)}% to goal</span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-1 mt-1">
                          <div 
                            className="bg-gradient-to-r from-cyan-400 to-purple-400 h-1 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, (videoMetrics.views / (pool.targetValue || pool.target || 1)) * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Reddit Metrics */}
              {pool.platform === 'reddit' && (
                <div>
                  <p className="text-cyan-400 text-xs font-medium">
                    📊 Current: {redditMetrics ? `${redditMetrics.score?.toLocaleString() || 0} upvotes, ${redditMetrics.num_comments?.toLocaleString() || 0} comments` : 'Loading Reddit metrics...'}
                  </p>
                  {redditMetrics && (
                    <div className="mt-1">
                      <div className="flex justify-between text-xs text-white/60">
                        <span>{((redditMetrics.score / (pool.targetValue || pool.target || 1)) * 100).toFixed(1)}% to goal</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1 mt-1">
                        <div 
                          className="bg-gradient-to-r from-cyan-400 to-purple-400 h-1 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (redditMetrics.score / (pool.targetValue || pool.target || 1)) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Music Platform Heart Metrics */}
              {(pool.platform === 'spotify' || pool.platform === 'apple') && (
                <div>
                  <p className="text-cyan-400 text-xs font-medium">
                    📊 Current: {heartCount > 0 ? `${heartCount.toLocaleString()} hearts` : 'Loading hearts...'}
                  </p>
                  {heartCount > 0 && (
                    <div className="mt-1">
                      <div className="flex justify-between text-xs text-white/60">
                        <span>{((heartCount / (pool.targetValue || pool.target || 1)) * 100).toFixed(1)}% to goal</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1 mt-1">
                        <div 
                          className="bg-gradient-to-r from-cyan-400 to-purple-400 h-1 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (heartCount / (pool.targetValue || pool.target || 1)) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Fallback for pool.currentMetric (only if no platform-specific metrics) */}
              {pool.currentMetric !== null && pool.currentMetric !== undefined && 
               !twitterMetrics && !videoMetrics && !redditMetrics && heartCount === 0 && (
                <div>
                  <p className="text-cyan-400 text-xs font-medium">
                    📊 Current: {pool.currentMetric.toLocaleString()} {pool.metricType || pool.metric || 'metric'}
                  </p>
                  <div className="mt-1">
                    <div className="flex justify-between text-xs text-white/60">
                      <span>{((pool.currentMetric / (pool.targetValue || pool.target || 1)) * 100).toFixed(1)}% to goal</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1 mt-1">
                      <div 
                        className="bg-gradient-to-r from-cyan-400 to-purple-400 h-1 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (pool.currentMetric / (pool.targetValue || pool.target || 1)) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => navigate(`/pool/${pool._id || pool.id}`)}
            className="text-cyan-400 hover:text-cyan-300 transition-colors text-xs whitespace-nowrap sm:ml-2"
          >
            💬 Comments
          </button>
        </div>
        {/* Pool Stats - Responsive Grid */}
        <div className="grid grid-cols-2 gap-1 sm:gap-2 text-xs">
          <div className="text-center p-1 sm:p-0">
            <span className="text-white/60">🚀 </span>
            <span className="text-white font-medium">{((pool.favorAmount || 0) / LAMPORTS_PER_SOL).toFixed(3)} SOL</span>
          </div>
          <div className="text-center p-1 sm:p-0">
            <span className="text-white/60">💩 </span>
            <span className="text-white font-medium">{((pool.againstAmount || 0) / LAMPORTS_PER_SOL).toFixed(3)} SOL</span>
          </div>
        </div>
      </div>

      {!isPoolEnded && (
        <>
          {/* Show betting interface always, but show login prompt if not authenticated */}
          {!authService.isAuthenticated ? (
            <div className="mb-2 p-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg">
              <div className="text-center">
                <div className="text-2xl mb-2">🔐</div>
                <p className="text-blue-300 text-sm mb-3">Sign in with X to place bets and join the action!</p>
                <XLoginButton size="default" />
                <p className="text-gray-400 text-xs mt-2">Browse pools freely • Authentication required only for betting</p>
              </div>
            </div>
          ) : (
            /* Compact Betting Interface - Responsive */
            <div className="mb-2 p-2 bg-white/5 rounded">
              <div className="grid grid-cols-2 gap-1 sm:gap-2 mb-2">
                <button
                  onClick={() => setSelectedOption('favor')}
                  disabled={isLoading}
                  className={`p-2 rounded text-xs transition-colors ${
                    selectedOption === 'favor'
                      ? 'bg-neon-green text-black'
                      : 'bg-white/5 hover:bg-white/10 text-white'
                  } disabled:opacity-50`}
                >
                  🚀 Moonshot
                </button>
                <button
                  onClick={() => setSelectedOption('against')}
                  disabled={isLoading}
                  className={`p-2 rounded text-xs transition-colors ${
                    selectedOption === 'against'
                      ? 'bg-neon-green text-black'
                      : 'bg-white/5 hover:bg-white/10 text-white'
                  } disabled:opacity-50`}
                >
                  💩 No Chance
                </button>
              </div>
              <div className="flex gap-1 sm:gap-2">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                  className="flex-1 p-1 rounded bg-white/5 border border-white/10 text-white text-xs"
                  placeholder="SOL"
                min="0.01"
                step="0.01"
                disabled={isLoading}
              />
            <button
              onClick={handleBet}
              disabled={!selectedOption || !betAmount || isLoading}
                  className="bg-neon-green text-black px-2 sm:px-3 py-1 rounded font-medium hover:bg-neon-green/90 transition-colors disabled:opacity-50 text-xs"
            >
                  {isLoading ? 'Betting...' : 'Bet'}
            </button>
              </div>
            </div>
          )}
        </>
      )}

      {isPoolEnded && (
        <div className="mb-2 p-2 bg-gray-500/10 border border-gray-500/20 rounded text-center">
          <div className="text-xl sm:text-2xl mb-1">⏰</div>
          <p className="text-white text-xs font-medium">Pool Ended</p>
          {pool.winner && (
            <p className="text-white/80 text-xs mt-1">
              Winner: {pool.winner === 'favor' ? '🚀 Moonshot' : '💩 No Chance'}
            </p>
          )}
        </div>
      )}

      {isPoolEnded && claimableAmount > 0 && (
        <div className="mb-2 p-2 bg-green-500/10 border border-green-500 rounded">
          <p className="text-green-500 font-medium text-xs mb-1">
            Claim: {claimableAmount / LAMPORTS_PER_SOL} SOL
          </p>
          <button
            onClick={handleClaim}
            className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 transition-colors text-xs w-full sm:w-auto"
            disabled={isLoading}
          >
            {isLoading ? 'Claiming...' : 'Claim'}
          </button>
        </div>
      )}

      {/* Compact Timer + View Details - Responsive */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="text-xs order-2 sm:order-1">
        <CountdownTimer endTime={pool.endTime} onEnd={() => setIsPoolEnded(true)} />
        </div>
        <button
          onClick={() => navigate(`/pool/${pool._id || pool.id}`)}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white px-3 py-1 rounded font-medium transition-all duration-200 text-xs w-full sm:w-auto order-1 sm:order-2"
        >
          View Details
        </button>
      </div>
    </div>
  );
}

export default PoolCard; 