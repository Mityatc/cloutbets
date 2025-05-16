import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { useMemo } from 'react';
import { SOLANA_NETWORK, SOLANA_RPC_URL } from './constants';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

export function WalletContextProvider({ children }) {
    // Use the exported network configuration
    const endpoint = useMemo(() => SOLANA_RPC_URL, []);

    // Initialize wallet adapters with network configuration
    const wallets = useMemo(
        () => [
            new PhantomWalletAdapter({ network: SOLANA_NETWORK }),
        ],
        []
    );

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    {children}
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
} 