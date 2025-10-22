import React from 'react';
import authService from '../services/authService';

const UserProfile = ({ user, onLogout, className = '' }) => {
  if (!user) return null;

  // Safely extract user data with fallbacks
  const username = user.username || 'unknown';
  const name = user.name || user.displayName || 'User';
  const followers = user.followers || user.public_metrics?.followers_count || 0;
  const verified = user.verified || false;
  const profileImage = user.profileImage || user.profile_image_url || user.avatarUrl;

  return (
    <div className={`user-profile ${className}`}>
      <div className="user-profile-content">
        <div className="user-avatar">
          {profileImage ? (
            <img 
              src={profileImage} 
              alt={name || username}
              className="avatar-image"
            />
          ) : (
            <div className="avatar-placeholder">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
          )}
        </div>
        
        <div className="user-info">
          <div className="user-name">
            {name}
            {verified && (
              <svg className="verified-badge" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
              </svg>
            )}
          </div>
          <div className="user-handle">@{username}</div>
          <div className="user-stats">
            <span className="followers-count">
              {(followers || 0).toLocaleString()} followers
            </span>
          </div>
        </div>
      </div>

      <button 
        onClick={onLogout}
        className="logout-button"
        title="Logout"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
        </svg>
      </button>

      <style jsx>{`
        .user-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .user-profile:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .user-profile-content {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 0;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          overflow: hidden;
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.1);
        }

        .avatar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.6);
        }

        .avatar-placeholder svg {
          width: 20px;
          height: 20px;
        }

        .user-info {
          flex: 1;
          min-width: 0;
        }

        .user-name {
          display: flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
          color: #ffffff;
          font-size: 14px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .verified-badge {
          width: 16px;
          height: 16px;
          color: #1d9bf0;
          flex-shrink: 0;
        }

        .user-handle {
          color: rgba(255, 255, 255, 0.6);
          font-size: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-stats {
          margin-top: 2px;
        }

        .followers-count {
          color: rgba(255, 255, 255, 0.5);
          font-size: 11px;
        }

        .logout-button {
          width: 32px;
          height: 32px;
          border: none;
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.6);
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .logout-button:hover {
          background: rgba(255, 71, 87, 0.2);
          color: #ff4757;
        }

        .logout-button svg {
          width: 16px;
          height: 16px;
        }

        /* Responsive adjustments */
        @media (max-width: 640px) {
          .user-profile {
            padding: 6px 8px;
            gap: 8px;
          }

          .user-avatar {
            width: 32px;
            height: 32px;
          }

          .user-name {
            font-size: 13px;
          }

          .user-handle {
            font-size: 11px;
          }

          .followers-count {
            font-size: 10px;
          }

          .logout-button {
            width: 28px;
            height: 28px;
          }

          .logout-button svg {
            width: 14px;
            height: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default UserProfile;

