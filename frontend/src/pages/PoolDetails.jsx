import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPoolById } from '../services/api';
import TweetEmbed from '../components/TweetEmbed';

function PoolDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pool, setPool] = useState(null);
  const [videoMetrics, setVideoMetrics] = useState(null);
  const [redditMetrics, setRedditMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadPool = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch fresh data from API instead of localStorage
        const poolData = await getPoolById(id);
        setPool(poolData);
      } catch (error) {
        console.error('Error loading pool:', error);
        setError('Pool not found or has been deleted');
        // Navigate back to home after a short delay
        setTimeout(() => navigate('/'), 3000);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadPool();
    }
  }, [id, navigate]);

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

  const renderContent = () => {
    if (!pool?.contentUrl) return null;

    switch (pool.platform) {
      case 'twitter':
        return <TweetEmbed tweetUrl={pool.contentUrl} />;
      
      case 'youtube':
        const videoId = extractYouTubeVideoId(pool.contentUrl);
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
        const spotifyTrackId = extractSpotifyTrackId(pool.contentUrl);
        return (
          <iframe
            src={`https://open.spotify.com/embed/track/${spotifyTrackId}`}
            width="100%"
            height="80"
            className="rounded-lg"
          />
        );

      case 'apple':
      case 'applemusic':
        const appleTrackId = extractAppleMusicTrackId(pool.contentUrl);
        return (
          <iframe
            allow="autoplay *; encrypted-media *;"
            frameBorder="0"
            height="150"
            style={{ width: '100%', overflow: 'hidden' }}
            src={`https://embed.music.apple.com/us/song/${appleTrackId}`}
            className="rounded-lg"
          />
        );

      case 'reddit':
        return (
          <>
            <blockquote className="reddit-card">
              <a href={pool.contentUrl}>Reddit Post</a>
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

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-white/60">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="text-white/60 hover:text-white mb-4 flex items-center"
          >
            ← Back to Pools
          </button>
          <h1 className="text-3xl font-bold text-white mb-2">{pool.title}</h1>
          <p className="text-white/60">{pool.description}</p>
        </div>

        <div className="mb-8">
          {renderContent()}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-6 bg-white/5 rounded-lg">
            <h3 className="text-xl font-semibold text-white mb-4">Pool Details</h3>
            <div className="space-y-4">
              <div>
                <p className="text-white/60">Platform</p>
                <p className="text-white capitalize">{pool.platform}</p>
              </div>
              <div>
                <p className="text-white/60">Target</p>
                <p className="text-white">
                  {pool.target.toLocaleString()} {pool.metric}
                </p>
              </div>
              <div>
                <p className="text-white/60">End Time</p>
                <p className="text-white">
                  {new Date(pool.endTime).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white/5 rounded-lg">
            <h3 className="text-xl font-semibold text-white mb-4">Current Bets</h3>
            <div className="space-y-4">
              <div>
                <p className="text-white/60">Moonshot Pool</p>
                <p className="text-white">{pool.favorAmount.toFixed(2)} SOL</p>
              </div>
              <div>
                <p className="text-white/60">No Chance Pool</p>
                <p className="text-white">{pool.againstAmount.toFixed(2)} SOL</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white/5 rounded-lg">
          <h3 className="text-xl font-semibold text-white mb-4">Place Your Bet</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button className="p-4 bg-neon-green text-black rounded-lg font-semibold hover:bg-neon-green/90 transition-colors">
              Bet on Moonshot
            </button>
            <button className="p-4 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-colors">
              Bet on No Chance
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PoolDetails; 