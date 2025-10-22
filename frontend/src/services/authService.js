import { generateCodeChallenge, generateCodeVerifier } from '../utils/cryptoUtils';
import { X_AUTH_URL } from '../config/constants';

const AUTH_BASE_URL = X_AUTH_URL; // Your OAuth server
// Only use mock login if explicitly set in environment
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === 'true';

class AuthService {
  constructor() {
    this.user = null;
    this.isAuthenticated = false;
    this.listeners = [];
  }

  // Subscribe to auth state changes
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  // Notify all listeners of auth state changes
  notifyListeners() {
    this.listeners.forEach(callback => callback({
      user: this.user,
      isAuthenticated: this.isAuthenticated
    }));
  }

  // Initialize authentication from stored data
  async initialize() {
    try {
      const storedUser = localStorage.getItem('cloutbets_user');
      if (storedUser) {
        this.user = JSON.parse(storedUser);
        this.isAuthenticated = true;
        this.notifyListeners();
        
        // Verify session is still valid (but don't block initialization)
        this.getCurrentUser().then(response => {
          if (!response.ok) {
            this.logout();
          }
        }).catch(error => {
          console.warn('Auth verification failed:', error);
          // Don't logout on network errors, just log the warning
        });
      } else {
        // No stored user, set as not authenticated
        this.isAuthenticated = false;
        this.user = null;
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      this.isAuthenticated = false;
      this.user = null;
      this.notifyListeners();
    }
  }

  // Start OAuth flow
  async login() {
    try {
      // Use mock authentication only if explicitly enabled
      if (USE_MOCK_AUTH) {
        console.log('🔧 Using mock authentication (VITE_USE_MOCK_AUTH=true)');
        return this.mockLogin();
      }

      // Real OAuth flow
      console.log('🔐 Starting real Twitter OAuth flow...');
      
      // Generate PKCE parameters
      const codeVerifier = generateCodeVerifier();
      const codeChallenge = await generateCodeChallenge(codeVerifier);
      
      // Store code verifier for later use
      sessionStorage.setItem('code_verifier', codeVerifier);
      
      console.log('📤 Requesting OAuth URL from backend:', AUTH_BASE_URL);
      
      // Get OAuth URL from backend
      const response = await fetch(`${AUTH_BASE_URL}/url?code_challenge=${codeChallenge}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('📥 OAuth response:', data);
      
      if (data.oauth_url) {
        console.log('🔗 Redirecting to Twitter OAuth:', data.oauth_url);
        // Redirect to Twitter OAuth
        window.location.href = data.oauth_url;
      } else {
        throw new Error('No OAuth URL received from backend');
      }
    } catch (error) {
      console.error('❌ OAuth login error:', error);
      
      // Only fallback to mock if explicitly enabled
      if (USE_MOCK_AUTH) {
        console.warn('🔧 OAuth failed, using mock login fallback');
        return this.mockLogin();
      }
      
      throw error;
    }
  }

  // Mock login for development
  async mockLogin() {
    try {
      // Create a mock user for development with the expected structure
      const mockUser = {
        id: 'dev_user_123',
        username: 'dev_user',
        name: 'Development User',
        profileImage: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiM0Yjc2ODgiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSI4IiB5PSI4Ij4KPHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bS0yIDE1bC01LTUgMS40MS0xLjQxTDEwIDE0LjE3bDcuNTktNy41OUwxOSA4bC05IDl6IiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+',
        verified: true,
        followers: 1500,
        // Also include the original X structure for compatibility
        profile_image_url: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiM0Yjc2ODgiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSI4IiB5PSI4Ij4KPHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bS0yIDE1bC01LTUgMS40MS0xLjQxTDEwIDE0LjE3bDcuNTktNy41OUwxOSA4bC05IDl6IiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+',
        public_metrics: {
          followers_count: 1500
        }
      };

      this.user = mockUser;
      this.isAuthenticated = true;
      
      // Store user data
      localStorage.setItem('cloutbets_user', JSON.stringify(this.user));
      
      this.notifyListeners();
      
      console.log('✅ Development login successful');
      return { user: mockUser };
    } catch (error) {
      console.error('Mock login error:', error);
      throw error;
    }
  }

  // Handle OAuth callback (called when user returns from Twitter)
  async handleCallback(code) {
    try {
      const codeVerifier = sessionStorage.getItem('code_verifier');
      if (!codeVerifier) {
        throw new Error('Code verifier not found');
      }

      // Exchange code for tokens
      const response = await fetch(`${AUTH_BASE_URL}/exchange`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          code,
          code_verifier: codeVerifier
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        // Store X user data temporarily
        this.user = data.user;
        this.isAuthenticated = true;
        
        // Store user data
        localStorage.setItem('cloutbets_user', JSON.stringify(this.user));
        sessionStorage.removeItem('code_verifier');
        
        this.notifyListeners();
        return data;
      } else {
        throw new Error(data.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Callback handling error:', error);
      throw error;
    }
  }

  // Get current user info
  async getCurrentUser() {
    try {
      const response = await fetch(`${AUTH_BASE_URL}/me`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        this.user = data.user;
        this.isAuthenticated = true;
        localStorage.setItem('cloutbets_user', JSON.stringify(this.user));
        this.notifyListeners();
        return { ok: true, data };
      } else {
        return { ok: false };
      }
    } catch (error) {
      console.error('Get current user error:', error);
      return { ok: false };
    }
  }

  // Logout user
  logout() {
    this.user = null;
    this.isAuthenticated = false;
    localStorage.removeItem('cloutbets_user');
    sessionStorage.removeItem('code_verifier');
    this.notifyListeners();
  }

  // Check if user meets minimum follower requirements
  hasMinimumFollowers(minFollowers = 100) {
    const followers = this.user?.followers || this.user?.public_metrics?.followers_count || 0;
    return followers >= minFollowers;
  }

  // Get user display info
  getUserDisplayInfo() {
    if (!this.user) return null;
    
    return {
      username: this.user.username || 'unknown',
      name: this.user.name || this.user.displayName || 'User',
      followers: this.user.followers || this.user.public_metrics?.followers_count || 0,
      verified: this.user.verified || false,
      profileImage: this.user.profileImage || this.user.profile_image_url || this.user.avatarUrl
    };
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
