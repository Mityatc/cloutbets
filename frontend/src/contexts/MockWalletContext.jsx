import React, { createContext, useContext, useState } from 'react';

// Mock wallet context for standalone testing
const MockWalletContext = createContext();

export const useMockWallet = () => {
    const context = useContext(MockWalletContext);
    if (!context) {
        throw new Error('useMockWallet must be used within a MockWalletProvider');
    }
    return context;
};

export const MockWalletProvider = ({ children }) => {
    // Mock wallet state
    const [connected, setConnected] = useState(true); // Always connected in mock mode
    const [publicKey, setPublicKey] = useState({
        toString: () => 'MockAdminWallet1234567890abcdef' // Mock admin wallet address
    });
    const [connecting, setConnecting] = useState(false);

    // Mock wallet methods
    const connect = async () => {
        setConnecting(true);
        // Simulate connection delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setConnecting(false);
        setConnected(true);
        return { publicKey };
    };

    const disconnect = async () => {
        setConnected(false);
        setPublicKey(null);
    };

    const value = {
        connected,
        publicKey,
        connecting,
        connect,
        disconnect,
        // Mock additional wallet properties that might be used
        wallet: {
            adapter: {
                name: 'Mock Wallet',
                icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSIjNjM2NkY3Ii8+Cjwvc3ZnPgo='
            }
        }
    };

    return (
        <MockWalletContext.Provider value={value}>
            {children}
        </MockWalletContext.Provider>
    );
};

export default MockWalletContext;

