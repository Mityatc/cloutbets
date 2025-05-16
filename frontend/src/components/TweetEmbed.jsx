import React, { useState, useEffect } from 'react';
import { IFRAMELY_API_KEY } from '../config/constants';

/**
 * TweetDisplay Component - Displays tweets using Iframely's oEmbed API
 * 
 * @param {Object} props
 * @param {string} props.tweetUrl - The URL of the tweet to display
 */
const TweetEmbed = ({ tweetUrl }) => {
  const [embedHtml, setEmbedHtml] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEmbed = async () => {
      try {
        const iframelyUrl = `https://iframe.ly/api/oembed?url=${encodeURIComponent(tweetUrl)}&api_key=${IFRAMELY_API_KEY}`;
        const response = await fetch(iframelyUrl);
        const data = await response.json();
        
        if (data.html) {
          setEmbedHtml(data.html);
        } else {
          setError('Could not embed tweet');
        }
      } catch (err) {
        setError('Error loading tweet embed');
        console.error('Error fetching tweet embed:', err);
      }
    };

    if (tweetUrl) {
      fetchEmbed();
    }
  }, [tweetUrl]);

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="tweet-embed" dangerouslySetInnerHTML={{ __html: embedHtml }} />
  );
};

export default TweetEmbed;