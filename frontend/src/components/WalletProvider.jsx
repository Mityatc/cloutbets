import React, { FC, ReactNode, useMemo } from 'react';
import { ConnectionProvider, WalletProvider as SolanaWalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { SOLANA_NETWORK, LOCAL_RPC_URL } from '../config/constants';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

const WalletProvider = ({ children }) => {
  const network = useMemo(() => SOLANA_NETWORK, []);
  const endpoint = useMemo(() => LOCAL_RPC_URL, []);
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <SolanaWalletProvider wallets={wallets} autoConnect>
        {children}
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
};

export default WalletProvider; 