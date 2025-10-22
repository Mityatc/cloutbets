// PKCE (Proof Key for Code Exchange) utilities for OAuth 2.0

/**
 * Generate a cryptographically random code verifier
 * @returns {string} Base64URL-encoded code verifier
 */
export function generateCodeVerifier() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64URLEncode(array);
}

/**
 * Generate code challenge from code verifier
 * @param {string} codeVerifier - The code verifier
 * @returns {Promise<string>} Base64URL-encoded SHA256 hash
 */
export async function generateCodeChallenge(codeVerifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64URLEncode(digest);
}

/**
 * Base64URL encode a buffer
 * @param {ArrayBuffer} buffer - The buffer to encode
 * @returns {string} Base64URL-encoded string
 */
function base64URLEncode(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}
