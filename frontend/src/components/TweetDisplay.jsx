import { useState, useEffect } from 'react';

function TweetDisplay({ tweetUrl }) {
  const [tweetData, setTweetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTweetContent = async () => {
      try {
        if (!tweetUrl) {
          throw new Error('No tweet URL provided');
        }
        
        // Extract username and tweet ID from URL
        const urlParts = tweetUrl.split('/');
        const username = urlParts[3];
        const tweetId = urlParts[5];
        
        if (!username || !tweetId) {
          throw new Error('Invalid tweet URL format');
        }

        // Use a CORS proxy to access Twitter's oEmbed API
        const CORS_PROXY = 'https://corsproxy.io/?';
        const oembedUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(tweetUrl)}&theme=dark&dnt=true`;
        const proxyUrl = CORS_PROXY + encodeURIComponent(oembedUrl);
        
        const response = await fetch(proxyUrl);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch tweet: HTTP ${response.status}`);
        }

        const data = await response.json();
        
        // Try to extract data from HTML
        // Note: This may not always work reliably as Twitter's HTML structure can change
        let tweetText = '';
        try {
          // Create a temporary div to parse the HTML
          const parser = new DOMParser();
          const doc = parser.parseFromString(data.html, 'text/html');
          
          // Extract tweet content (simplified approximation)
          tweetText = doc.querySelector('.twitter-tweet')?.textContent || 
                     'Tweet content could not be extracted from HTML';
        } catch (parseError) {
          console.warn('Could not parse tweet HTML:', parseError);
          tweetText = 'View tweet on Twitter';
        }

        setTweetData({
          username: data.author_name || username,
          handle: username,
          content: tweetText,
          timestamp: new Date().toLocaleDateString(),
          authorUrl: data.author_url || `https://twitter.com/${username}`,
          metrics: {
            likes: '0',
            retweets: '0',
            views: '0'
          },
          // Keep the original HTML in case you want to use it
          originalHtml: data.html
        });
        
        setError(null);
      } catch (error) {
        console.error('Error fetching tweet:', error);
        setError(error.message);
        setTweetData(null);
      } finally {
        setLoading(false);
      }
    };

    if (tweetUrl) {
      fetchTweetContent();
    } else {
      setLoading(false);
      setError('No tweet URL provided');
    }
  }, [tweetUrl]);

  if (loading) {
    return (
      <div className="animate-pulse bg-dark-lighter/30 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-white/10"></div>
          </div>
          <div className="flex-1">
            <div className="h-4 bg-white/10 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-white/10 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !tweetData) {
    return (
      <div className="bg-dark-lighter/30 rounded-lg p-4 text-white/60">
        <div className="flex items-center space-x-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>Unable to load tweet: {error || 'Unknown error'}</span>
        </div>
      </div>
    );
  }

  // Use your StaticTweetCard component with the data we extracted
  return (
    <StaticTweetCard
      username={tweetData.username}
      handle={tweetData.handle}
      content={tweetData.content}
      timestamp={tweetData.timestamp}
      likes={tweetData.metrics.likes}
      retweets={tweetData.metrics.retweets}
      views={tweetData.metrics.views}
    />
  );
}

export default TweetDisplay;