// Helper function to convert platform enum back to frontend values
export const convertPlatform = (platformObj) => {
    console.log('Converting platform object:', {
        platformObj,
        type: typeof platformObj,
        keys: platformObj ? Object.keys(platformObj) : null,
        isObject: typeof platformObj === 'object',
        stringValue: typeof platformObj === 'string' ? platformObj : null
    });

    if (!platformObj) {
        console.log('Platform object is null/undefined, returning unknown');
        return 'unknown';
    }

    // Handle if it's already a string
    if (typeof platformObj === 'string') {
        console.log('Platform is string:', platformObj);
        switch (platformObj.toLowerCase()) {
            case 'twitter': return 'twitter';
            case 'youtube': return 'youtube';
            case 'reddit': return 'reddit';
            case 'spotify': return 'spotify';
            case 'apple':
            case 'applemusic': return 'apple';
            default:
                console.log('Unknown string platform:', platformObj);
                return 'unknown';
        }
    }

    // Handle if it's an object with enum structure
    const platformKey = Object.keys(platformObj)[0];
    console.log('Platform key from object:', platformKey);
    switch (platformKey) {
        case 'Twitter':
            console.log('Converted Twitter to twitter');
            return 'twitter';
        case 'YouTube':
            console.log('Converted YouTube to youtube');
            return 'youtube';
        case 'Reddit':
            console.log('Converted Reddit to reddit');
            return 'reddit';
        case 'Spotify':
            console.log('Converted Spotify to spotify');
            return 'spotify';
        case 'AppleMusic':
            console.log('Converted AppleMusic to apple');
            return 'apple';
        default:
            console.log('Unknown platform key:', platformKey, 'Available keys:', Object.keys(platformObj));
            return 'unknown';
    }
};

// Helper function to convert metric enum back to frontend values
export const convertMetric = (metricObj) => {
    console.log('Converting metric object:', {
        metricObj,
        type: typeof metricObj,
        keys: metricObj ? Object.keys(metricObj) : null,
        isObject: typeof metricObj === 'object',
        stringValue: typeof metricObj === 'string' ? metricObj : null
    });

    if (!metricObj) {
        console.log('Metric object is null/undefined, returning unknown');
        return 'unknown';
    }

    // Handle if it's already a string
    if (typeof metricObj === 'string') {
        console.log('Metric is string:', metricObj);
        switch (metricObj.toLowerCase()) {
            case 'likes': return 'likes';
            case 'comments': return 'comments';
            case 'views': return 'views';
            case 'upvotes': return 'upvotes';
            default:
                console.log('Unknown string metric:', metricObj);
                return 'unknown';
        }
    }

    // Handle if it's an object with enum structure
    const metricKey = Object.keys(metricObj)[0];
    console.log('Metric key from object:', metricKey);
    switch (metricKey) {
        case 'Likes':
            console.log('Converted Likes to likes');
            return 'likes';
        case 'Comments':
            console.log('Converted Comments to comments');
            return 'comments';
        case 'Views':
            console.log('Converted Views to views');
            return 'views';
        case 'Upvotes':
            console.log('Converted Upvotes to upvotes');
            return 'upvotes';
        default:
            console.log('Unknown metric key:', metricKey, 'Available keys:', Object.keys(metricObj));
            return 'unknown';
    }
};

// Helper function to map pool object for frontend response
export const mapPoolForFrontend = (pool) => ({
    ...pool.toObject(),
    contentUrl: pool.postUrl, // Map postUrl to contentUrl for frontend compatibility
    platform: pool.platform, // Platform is already a string like 'twitter'
    metric: pool.metricType // MetricType is already a string like 'likes'
}); 