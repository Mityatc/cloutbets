// Solana Configuration
export const PROGRAM_ID = process.env.PROGRAM_ID;
export const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
export const LOCAL_RPC_URL = process.env.LOCAL_RPC_URL || 'http://127.0.0.1:8899';

// API Configuration
export const PORT = process.env.PORT || 3001;
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/social_bet';

// Reddit API Configuration
export const REDDIT_CLIENT_ID = process.env.REDDIT_CLIENT_ID;
export const REDDIT_CLIENT_SECRET = process.env.REDDIT_CLIENT_SECRET; 