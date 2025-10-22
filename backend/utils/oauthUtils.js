import crypto from 'crypto';

/**
 * OAuth 2.0 PKCE (Proof Key for Code Exchange) utilities
 * Used for secure Twitter OAuth authentication
 */

/**
 * Base64URL encode a string or buffer
 * @param {string|Buffer} str - The string or buffer to encode
 * @returns {string} Base64URL encoded string
 */
export function base64URLEncode(str) {
  return str.toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Create SHA256 hash of a buffer
 * @param {Buffer} buffer - The buffer to hash
 * @returns {Buffer} SHA256 hash
 */
export function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest();
}

/**
 * Generate a cryptographically secure random state parameter
 * @param {number} length - Length of the state (default: 8 bytes)
 * @returns {string} Random hex string
 */
export function generateState(length = 8) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Validate code challenge format
 * @param {string} codeChallenge - The code challenge to validate
 * @returns {boolean} True if valid format
 */
export function isValidCodeChallenge(codeChallenge) {
  // Code challenge should be base64url encoded and 43-128 characters
  const base64urlRegex = /^[A-Za-z0-9_-]+$/;
  return base64urlRegex.test(codeChallenge) && 
         codeChallenge.length >= 43 && 
         codeChallenge.length <= 128;
}

/**
 * Create OAuth authorization URL parameters
 * @param {Object} params - OAuth parameters
 * @param {string} params.clientId - OAuth client ID
 * @param {string} params.redirectUri - Redirect URI
 * @param {string} params.codeChallenge - PKCE code challenge
 * @param {string} params.state - State parameter
 * @param {string} params.scope - OAuth scope
 * @returns {Object} URL parameters object
 */
export function createOAuthParams({
  clientId,
  redirectUri,
  codeChallenge,
  state,
  scope = 'users.read tweet.read offline.access'
}) {
  return {
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  };
}

/**
 * Create token exchange request body
 * @param {Object} params - Token exchange parameters
 * @param {string} params.code - Authorization code
 * @param {string} params.codeVerifier - PKCE code verifier
 * @param {string} params.clientId - OAuth client ID
 * @param {string} params.redirectUri - Redirect URI
 * @returns {Object} Token exchange request body
 */
export function createTokenExchangeBody({
  code,
  codeVerifier,
  clientId,
  redirectUri
}) {
  return {
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    code_verifier: codeVerifier
  };
}
