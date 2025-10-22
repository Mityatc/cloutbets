import express from 'express';
import {
  generateAuthUrl,
  handleCallback,
  exchangeToken,
  getCurrentUser,
  logout,
  healthCheck
} from '../controllers/authController.js';

const router = express.Router();

/**
 * Authentication Routes
 * Handles Twitter OAuth 2.0 PKCE authentication flow
 */

// Generate OAuth authorization URL
// GET /auth/url?code_challenge=<challenge>
router.get('/url', generateAuthUrl);

// Handle OAuth callback from Twitter
// GET /auth/callback?code=<code>&state=<state>
router.get('/callback', handleCallback);

// Exchange authorization code for access token
// POST /auth/exchange { code, code_verifier }
router.post('/exchange', exchangeToken);

// Get current authenticated user info
// GET /auth/me
router.get('/me', getCurrentUser);

// Logout current user
// POST /auth/logout
router.post('/logout', logout);

// Health check endpoint
// GET /auth/health
router.get('/health', healthCheck);

// Legacy endpoints for backward compatibility
// These match your existing OAuth server endpoints

// Legacy: Generate OAuth URL (matches your existing /auth endpoint)
// GET /auth?code_challenge=<challenge>
router.get('/', generateAuthUrl);

// Legacy: Token exchange (matches your existing /exchange endpoint)
// POST /auth/exchange
// This is already handled above, no need to duplicate

export default router;