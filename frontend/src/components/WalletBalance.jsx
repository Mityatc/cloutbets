import { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

export function WalletBalance() {
    const [balance, setBalance] = useState(null);
    const { connection } = useConnection();
    const { publicKey } = useWallet();

    useEffect(() => {
        const updateBalance = async () => {
            if (!connection || !publicKey) {
                setBalance(null);
                return;
            }

            try {
                // Subscribe to account changes
                const subscriptionId = connection.onAccountChange(
                    publicKey,
                    (updatedAccountInfo) => {
                        setBalance(updatedAccountInfo.lamports / LAMPORTS_PER_SOL);
                    },
                    'confirmed'
                );

                // Get initial balance
                const accountInfo = await connection.getAccountInfo(publicKey);
                if (accountInfo) {
                    setBalance(accountInfo.lamports / LAMPORTS_PER_SOL);
                }

                // Cleanup subscription
                return () => {
                    connection.removeAccountChangeListener(subscriptionId);
                };
            } catch (error) {
                console.error('Failed to retrieve account info:', error);
                setBalance(null);
            }
        };

        updateBalance();
    }, [connection, publicKey]);

    if (!publicKey) return null;

    return (
        <div className="text-sm text-white/60">
            {balance !== null ? `${balance.toFixed(4)} SOL` : 'Loading...'}
        </div>
    );
} 