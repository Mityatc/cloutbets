import { PublicKey, clusterApiUrl } from '@solana/web3.js';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';

// Program ID from your deployment (from smart-contracts/social_bet/src/lib.rs)
export const PROGRAM_ID = import.meta.env.VITE_PROGRAM_ID || "6smwNoAad1NCL22uaM6cXgq8W2CH8EDRunhbxfGXgq17";

// Cardinal Token Manager Program ID
export const CARDINAL_TOKEN_MANAGER_PROGRAM_ID = new PublicKey('mgr99QFMYByTqGPWmNqunV7vBLmWWXdSrHUfV8Jf3JM');

// Solana RPC URL
export const SOLANA_RPC_URL = import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl(WalletAdapterNetwork.Devnet);

// Solana Network
export const SOLANA_NETWORK = WalletAdapterNetwork.Devnet;

// Backend API URL - Updated to use Render deployment by default
export const API_URL = import.meta.env.VITE_API_URL || 'https://cloutbets.onrender.com/api';
export const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
export const REDDIT_CLIENT_ID = import.meta.env.VITE_REDDIT_CLIENT_ID;
export const REDDIT_CLIENT_SECRET = import.meta.env.VITE_REDDIT_CLIENT_SECRET;
export const IFRAMELY_API_KEY = import.meta.env.VITE_IFRAMELY_API_KEY;

// Local Development
export const LOCAL_RPC_URL = import.meta.env.VITE_LOCAL_RPC_URL || 'http://127.0.0.1:8899'; 