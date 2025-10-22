import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import XLoginButton from './XLoginButton';
import './AuthGuard.css';

const AuthGuard = ({ 
  children, 
  minFollowers = 100, 
  fallback = null,
  showLoginPrompt = true,
  className = ''
}) => {
  const [authState, setAuthState] = useState({
    user: authService.user,
    isAuthenticated: authService.isAuthenticated,
    isLoading: false // Don't block with loading
  });

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = authService.subscribe((state) => {
      setAuthState({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isLoading: false
      });
    });

    return unsubscribe;
  }, []);

  // Handle OAuth callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');

    if (error) {
      console.error('OAuth error:', error);
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (code) {
      handleOAuthCallback(code);
    }
  }, []);

  const handleOAuthCallback = async (code) => {
    try {
      await authService.handleCallback(code);
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error('OAuth callback error:', error);
    }
  };

  // Show loading state
  if (authState.isLoading) {
    return (
      <div className={`auth-guard-loading ${className}`}>
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!authState.isAuthenticated) {
    if (fallback) {
      return fallback;
    }

    if (!showLoginPrompt) {
      return null;
    }

    return (
      <div className={`auth-guard-login ${className}`}>
        <div className="login-prompt">
          <div className="login-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </div>
          <h3>Connect with X to Continue</h3>
          <p>Sign in with your X account to place bets and participate in pools.</p>
          <XLoginButton size="large" />
        </div>
      </div>
    );
  }

  // Check follower requirements
  if (minFollowers > 0 && !authService.hasMinimumFollowers(minFollowers)) {
    return (
      <div className={`auth-guard-requirements ${className}`}>
        <div className="requirements-prompt">
          <div className="requirements-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <h3>Minimum Follower Requirement</h3>
          <p>
            You need at least <strong>{minFollowers.toLocaleString()} followers</strong> to participate in betting pools.
          </p>
          <p className="current-followers">
            Your current followers: <strong>{authState.user?.public_metrics?.followers_count?.toLocaleString() || 0}</strong>
          </p>
          <button 
            onClick={() => authService.logout()}
            className="switch-account-button"
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  // User is authenticated and meets requirements
  return children;
};

export default AuthGuard;
