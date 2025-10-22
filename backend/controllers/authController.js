import fetch from 'node-fetch';
import qs from 'querystring';
import { 
  base64URLEncode, 
  sha256, 
  generateState, 
  isValidCodeChallenge,
  createOAuthParams,
  createTokenExchangeBody
} from '../utils/oauthUtils.js';

/**
 * Authentication Controller
 * Handles Twitter OAuth 2.0 PKCE authentication flow
 */

const {
  CLIENT_ID,
  CLIENT_SECRET,
  AUTHORIZE_URL = 'https://twitter.com/i/oauth2/authorize',
  TOKEN_URL = 'https://api.twitter.com/2/oauth2/token',
  REDIRECT_URI,
  FRONTEND_URL = 'https://cloutbets.vercel.app'
} = process.env;

/**
 * Generate OAuth authorization URL
 * GET /auth/url
 */
export const generateAuthUrl = (req, res) => {
  try {
    const { code_challenge } = req.query;
    
    // Validate required parameters
    if (!code_challenge) {
      return res.status(400).json({ 
        error: 'Missing code_challenge parameter',
        message: 'PKCE code_challenge is required for secure OAuth flow'
      });
    }

    // Validate code challenge format
    if (!isValidCodeChallenge(code_challenge)) {
      return res.status(400).json({ 
        error: 'Invalid code_challenge format',
        message: 'Code challenge must be base64url encoded and 43-128 characters'
      });
    }

    // Generate state for CSRF protection
    const state = generateState();
    
    // Store state in session for validation
    req.session.oauthState = state;

    // Create OAuth parameters
    const oauthParams = createOAuthParams({
      clientId: CLIENT_ID,
      redirectUri: REDIRECT_URI,
      codeChallenge: code_challenge,
      state,
      scope: 'users.read tweet.read offline.access'
    });

    // Build authorization URL
    const oauth_url = AUTHORIZE_URL + '?' + qs.stringify(oauthParams);
    
    console.log('🔗 Generated OAuth URL for client:', CLIENT_ID);
    console.log('📋 Redirect URI:', REDIRECT_URI);
    console.log('🔒 State:', state);
    
    res.json({ 
      oauth_url,
      state,
      message: 'Redirect user to this URL to start OAuth flow'
    });

  } catch (error) {
    console.error('❌ Error generating OAuth URL:', error);
    res.status(500).json({ 
      error: 'Failed to generate OAuth URL',
      message: 'Internal server error during OAuth URL generation'
    });
  }
};

/**
 * Handle OAuth callback from Twitter
 * GET /auth/callback
 */
export const handleCallback = async (req, res) => {
  try {
    const { code, state, error, error_description } = req.query;
    
    console.log('📥 OAuth callback received:', { 
      code: code ? 'present' : 'missing', 
      state: state ? 'present' : 'missing',
      error, 
      error_description 
    });
    
    // Handle OAuth errors from Twitter
    if (error) {
      console.error('❌ Twitter OAuth error:', error, error_description);
      const errorParams = new URLSearchParams({
        error,
        error_description: error_description || 'OAuth authentication failed'
      });
      return res.redirect(`${FRONTEND_URL}/?${errorParams.toString()}`);
    }

    // Validate required parameters
    if (!code) {
      console.error('❌ No authorization code received');
      return res.redirect(`${FRONTEND_URL}/?error=missing_code&error_description=No authorization code received from Twitter`);
    }

    // Validate state parameter (CSRF protection)
    if (!state || state !== req.session.oauthState) {
      console.error('❌ Invalid or missing state parameter');
      return res.redirect(`${FRONTEND_URL}/?error=invalid_state&error_description=Invalid state parameter - possible CSRF attack`);
    }

    // Clear state from session
    delete req.session.oauthState;

    console.log('✅ Valid callback received, redirecting to frontend with code');
    
    // Redirect to frontend with authorization code
    // Frontend will handle the token exchange
    res.redirect(`${FRONTEND_URL}/?code=${code}`);

  } catch (error) {
    console.error('❌ Error handling OAuth callback:', error);
    res.redirect(`${FRONTEND_URL}/?error=callback_error&error_description=Server error during OAuth callback`);
  }
};

/**
 * Exchange authorization code for access token
 * POST /auth/exchange
 */
export const exchangeToken = async (req, res) => {
  try {
    const { code, code_verifier } = req.body;

    console.log('🔄 Token exchange requested');
    
    // Validate required parameters
    if (!code || !code_verifier) {
      console.error('❌ Missing required parameters for token exchange');
      return res.status(400).json({ 
        error: 'Missing required parameters',
        message: 'Both code and code_verifier are required for token exchange'
      });
    }

    // Create token exchange request body
    const tokenRequestBody = createTokenExchangeBody({
      code,
      codeVerifier: code_verifier,
      clientId: CLIENT_ID,
      redirectUri: REDIRECT_URI
    });

    console.log('📤 Exchanging authorization code for access token...');

    // Exchange code for access token
    const tokenResponse = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: qs.stringify(tokenRequestBody)
    });

    const tokenData = await tokenResponse.json();
    
    if (!tokenResponse.ok) {
      console.error('❌ Token exchange failed:', tokenData);
      return res.status(400).json({ 
        error: 'Token exchange failed',
        details: tokenData,
        message: 'Failed to exchange authorization code for access token'
      });
    }

    console.log('✅ Access token received, fetching user info...');
    
    // Store tokens in session
    req.session.tokens = {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in,
      token_type: tokenData.token_type,
      scope: tokenData.scope
    };

    // Fetch user information from Twitter API
    const userResponse = await fetch('https://api.twitter.com/2/users/me?user.fields=public_metrics,verified,profile_image_url', {
      headers: { 
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Accept': 'application/json'
      }
    });

    const userData = await userResponse.json();
    
    if (!userResponse.ok) {
      console.error('❌ Failed to fetch user info:', userData);
      return res.status(400).json({ 
        error: 'Failed to fetch user info',
        details: userData,
        message: 'Successfully authenticated but failed to fetch user information'
      });
    }

    // Store user data in session
    req.session.user = userData.data;
    
    const followersCount = userData.data?.public_metrics?.followers_count || 0;
    
    console.log('✅ User authenticated successfully:', userData.data?.username);
    console.log('👥 Followers count:', followersCount);
    
    // Return user data to frontend
    res.json({
      success: true,
      message: 'Authentication successful',
      user: userData.data,
      followers: followersCount,
      // Don't send sensitive token data to frontend
      tokenInfo: {
        expires_in: tokenData.expires_in,
        scope: tokenData.scope
      }
    });

  } catch (error) {
    console.error('❌ Error during token exchange:', error);
    res.status(500).json({ 
      error: 'Token exchange error',
      message: 'Server error during token exchange process'
    });
  }
};

/**
 * Get current authenticated user info
 * GET /auth/me
 */
export const getCurrentUser = (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.session.user || !req.session.tokens) {
      return res.status(401).json({ 
        error: 'Not authenticated',
        message: 'User is not logged in or session has expired'
      });
    }

    const user = req.session.user;
    const followersCount = user.public_metrics?.followers_count || 0;

    console.log('👤 Current user info requested:', user.username);

    res.json({
      success: true,
      user: user,
      followers: followersCount,
      authenticated: true,
      tokenInfo: {
        expires_in: req.session.tokens.expires_in,
        scope: req.session.tokens.scope
      }
    });

  } catch (error) {
    console.error('❌ Error fetching current user:', error);
    res.status(500).json({ 
      error: 'Failed to fetch user info',
      message: 'Server error while fetching current user information'
    });
  }
};

/**
 * Logout current user
 * POST /auth/logout
 */
export const logout = (req, res) => {
  try {
    const username = req.session.user?.username || 'unknown';
    
    // Clear session data
    req.session.destroy((err) => {
      if (err) {
        console.error('❌ Error destroying session:', err);
        return res.status(500).json({ 
          error: 'Logout failed',
          message: 'Failed to destroy user session'
        });
      }

      console.log('👋 User logged out successfully:', username);
      
      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    });

  } catch (error) {
    console.error('❌ Error during logout:', error);
    res.status(500).json({ 
      error: 'Logout error',
      message: 'Server error during logout process'
    });
  }
};

/**
 * Health check for auth service
 * GET /auth/health
 */
export const healthCheck = (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'CloutBets Authentication Service',
    timestamp: new Date().toISOString(),
    endpoints: {
      'GET /auth/url': 'Generate OAuth authorization URL',
      'GET /auth/callback': 'Handle OAuth callback from Twitter',
      'POST /auth/exchange': 'Exchange authorization code for access token',
      'GET /auth/me': 'Get current authenticated user info',
      'POST /auth/logout': 'Logout current user',
      'GET /auth/health': 'Service health check'
    },
    environment: {
      client_id: CLIENT_ID ? 'configured' : 'missing',
      redirect_uri: REDIRECT_URI ? 'configured' : 'missing',
      frontend_url: FRONTEND_URL
    }
  });
};
