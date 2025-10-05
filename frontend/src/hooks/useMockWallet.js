import { useWallet } from '@solana/wallet-adapter-react';
import { useMockWallet } from '../contexts/MockWalletContext';

// Hook that automatically switches between real and mock wallet based on environment
export const useWalletAdapter = () => {
    // Check if we're in standalone mode (no backend connection)
    const isStandaloneMode = process.env.NODE_ENV === 'development' && 
                            (window.location.search.includes('standalone=true') || 
                             localStorage.getItem('cloutbets_standalone') === 'true');

    try {
        // Try to use real wallet first
        const realWallet = useWallet();
        
        // If we're in standalone mode, return mock wallet instead
        if (isStandaloneMode) {
            const mockWallet = useMockWallet();
            return mockWallet;
        }
        
        return realWallet;
    } catch (error) {
        // If real wallet context is not available, use mock wallet
        console.log('🔧 Using mock wallet - real wallet context not available');
        const mockWallet = useMockWallet();
        return mockWallet;
    }
};

export default useWalletAdapter;

