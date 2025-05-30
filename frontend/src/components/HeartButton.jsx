import React, { useState, useEffect } from 'react';
import { createHeartTransaction, getHeartStatus, getHeartCount } from '../services/api.js';

const HeartButton = ({ poolId, userWallet, platform, disabled = false, onHeartUpdate }) => {
    const [hasHearted, setHasHearted] = useState(false);
    const [heartCount, setHeartCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (poolId && userWallet) {
            loadHeartStatus();
        }
        loadHeartCount();
    }, [poolId, userWallet]);

    const loadHeartStatus = async () => {
        try {
            const status = await getHeartStatus(poolId, userWallet);
            setHasHearted(status.hasHearted);
        } catch (error) {
            console.error('Error loading heart status:', error);
        }
    };

    const loadHeartCount = async () => {
        try {
            const data = await getHeartCount(poolId);
            setHeartCount(data.heartCount);
        } catch (error) {
            console.error('Error loading heart count:', error);
        }
    };

    const handleHeart = async () => {
        console.log('HeartButton handleHeart called with:', {
            poolId,
            userWallet,
            platform,
            hasHearted,
            isLoading
        });

        if (!poolId) {
            setError('Pool ID is missing - cannot create heart');
            console.error('Pool ID is undefined:', { poolId });
            return;
        }

        if (!userWallet) {
            setError('Please connect your wallet first');
            return;
        }

        if (hasHearted) {
            setError('You have already hearted this track');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            console.log('Creating heart transaction...');
            
            // Create heart transaction (this will trigger wallet connection)
            const result = await createHeartTransaction(poolId, userWallet);
            
            if (result.success) {
                setHasHearted(true);
                setHeartCount(result.heartCount);
                
                // Notify parent component
                if (onHeartUpdate) {
                    onHeartUpdate(result.heartCount);
                }
                
                console.log('❤️ Heart transaction successful:', result.transactionSignature);
            }
            
        } catch (error) {
            console.error('Error creating heart:', error);
            setError(error.message || 'Failed to heart track');
        } finally {
            setIsLoading(false);
        }
    };

    const getPlatformName = () => {
        switch (platform) {
            case 'spotify': return 'Spotify';
            case 'apple': return 'Apple Music';
            default: return 'Music';
        }
    };

    const getHeartEmoji = () => {
        return hasHearted ? '❤️' : '🤍';
    };

    const getButtonText = () => {
        if (isLoading) return 'Processing...';
        if (hasHearted) return `Hearted on ${getPlatformName()}`;
        return `Heart on ${getPlatformName()}`;
    };

    return (
        <div className="heart-button-container">
            <button 
                onClick={handleHeart}
                disabled={disabled || isLoading || hasHearted}
                className={`heart-button ${hasHearted ? 'hearted' : ''} ${isLoading ? 'loading' : ''}`}
                title={hasHearted ? 'You have already hearted this track' : `Heart this track on ${getPlatformName()}`}
            >
                <span className="heart-emoji">{getHeartEmoji()}</span>
                <span className="heart-text">{getButtonText()}</span>
            </button>
            
            <div className="heart-stats">
                <span className="heart-count">
                    {heartCount.toLocaleString()} hearts
                </span>
            </div>

            {error && (
                <div className="heart-error">
                    ⚠️ {error}
                </div>
            )}

            <style jsx>{`
                .heart-button-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    margin: 16px 0;
                }

                .heart-button {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 12px 24px;
                    border: 2px solid #ff6b6b;
                    border-radius: 25px;
                    background: transparent;
                    color: #ff6b6b;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    min-width: 180px;
                    justify-content: center;
                }

                .heart-button:hover:not(:disabled) {
                    background: #ff6b6b;
                    color: white;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
                }

                .heart-button.hearted {
                    background: #ff6b6b;
                    color: white;
                    border-color: #ff6b6b;
                }

                .heart-button.loading {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .heart-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .heart-emoji {
                    font-size: 20px;
                    animation: ${hasHearted ? 'heartBeat 0.5s ease-in-out' : 'none'};
                }

                .heart-stats {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    font-size: 14px;
                    color: #666;
                }

                .heart-count {
                    font-weight: 600;
                    color: #ff6b6b;
                }

                .heart-error {
                    color: #ff4757;
                    font-size: 14px;
                    text-align: center;
                    background: rgba(255, 71, 87, 0.1);
                    padding: 8px 16px;
                    border-radius: 8px;
                    border: 1px solid rgba(255, 71, 87, 0.2);
                }

                @keyframes heartBeat {
                    0% { transform: scale(1); }
                    25% { transform: scale(1.2); }
                    50% { transform: scale(1); }
                    75% { transform: scale(1.1); }
                    100% { transform: scale(1); }
                }

                @media (max-width: 768px) {
                    .heart-button {
                        padding: 10px 20px;
                        font-size: 14px;
                        min-width: 160px;
                    }
                    
                    .heart-emoji {
                        font-size: 18px;
                    }
                }
            `}</style>
        </div>
    );
};

export default HeartButton; 