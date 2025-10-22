import React, { useState } from 'react';
import authService from '../services/authService';

const XLoginButton = ({ onLogin, className = '', size = 'default' }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const useMockAuth = import.meta.env.VITE_USE_MOCK_AUTH === 'true';

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      setError('');
      await authService.login();
    } catch (err) {
      console.error('Login error:', err);
      setError('Failed to start login process. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    default: 'px-4 py-2 text-base',
    large: 'px-6 py-3 text-lg'
  };

  return (
    <div className="x-login-container">
      <button
        onClick={handleLogin}
        disabled={isLoading}
        className={`
          x-login-button
          ${sizeClasses[size]}
          ${className}
        `}
      >
        <div className="x-login-content">
          {isLoading ? (
            <>
              <div className="x-spinner"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <svg className="x-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              <span>{useMockAuth ? 'Dev Login' : 'Continue with X'}</span>
            </>
          )}
        </div>
      </button>

      {error && (
        <div className="x-login-error">
          {error}
        </div>
      )}

      <style jsx>{`
        .x-login-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .x-login-button {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000000;
          color: #ffffff;
          border: 1px solid #333333;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          min-width: 200px;
          position: relative;
          overflow: hidden;
        }

        .x-login-button:hover:not(:disabled) {
          background: #1a1a1a;
          border-color: #555555;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .x-login-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .x-login-content {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .x-icon {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
        }

        .x-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid #ffffff;
          border-top: 2px solid transparent;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .x-login-error {
          color: #ff4757;
          font-size: 14px;
          text-align: center;
          background: rgba(255, 71, 87, 0.1);
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid rgba(255, 71, 87, 0.2);
          max-width: 300px;
        }

        /* Responsive adjustments */
        @media (max-width: 640px) {
          .x-login-button {
            min-width: 180px;
          }
          
          .x-icon {
            width: 18px;
            height: 18px;
          }
        }
      `}</style>
    </div>
  );
};

export default XLoginButton;

