import { useState } from 'react';
import TweetEmbed from '../components/TweetEmbed';

function TweetDisplayPage() {
  const [tweetUrl, setTweetUrl] = useState('');
  const [isValidUrl, setIsValidUrl] = useState(true);
  
  const handleUrlChange = (e) => {
    const url = e.target.value;
    setTweetUrl(url);
    
    // Basic URL validation
    const twitterUrlPattern = /^https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/\w+\/status\/\d+/;
    setIsValidUrl(!url || twitterUrlPattern.test(url));
  };
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-white">Tweet Embed Demo</h1>
      
      <div className="mb-8">
        <div className="mb-4">
          <input
            type="text"
            value={tweetUrl}
            onChange={handleUrlChange}
            placeholder="Paste tweet URL here (e.g., https://twitter.com/username/status/123456789)"
            className={`w-full p-3 rounded bg-gray-800 text-white border ${
              isValidUrl ? 'border-gray-700' : 'border-red-500'
            } focus:border-blue-500 focus:ring-1 focus:ring-blue-500`}
          />
          {!isValidUrl && tweetUrl && (
            <p className="mt-2 text-red-500 text-sm">
              Please enter a valid Twitter/X post URL
            </p>
          )}
        </div>
        
        {tweetUrl && isValidUrl && <TweetEmbed tweetUrl={tweetUrl} />}
        
        {(!tweetUrl || !isValidUrl) && (
          <div className="bg-gray-800 rounded-lg p-4 text-gray-400 text-center">
            {!tweetUrl 
              ? "Enter a tweet URL above to embed it"
              : "Please enter a valid tweet URL"
            }
          </div>
        )}
      </div>
    </div>
  );
}

export default TweetDisplayPage; 