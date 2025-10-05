import { Connection, PublicKey, Transaction, SystemProgram, ComputeBudgetProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { SOLANA_RPC_URL, API_URL } from '../config/constants';

// Helper function to create a short identifier from the content URL
const getContentId = (url) => {
    // Take the last part of the URL (after the last /)
    const parts = url.split('/');
    const lastPart = parts[parts.length - 1];
    // Remove any query parameters
    return lastPart.split('?')[0];
};

// Helper function to create a unique identifier from timestamp
const createUniqueId = () => {
    // Take last 1 digit of timestamp
    return Date.now().toString().slice(-1);
};

// Helper function to handle API responses with retry logic
const handleResponse = async (response, retries = 3) => {
    try {
        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Network error' }));
            throw new Error(error.message || 'API request failed');
        }
        return response.json();
    } catch (error) {
        if (retries > 0 && error.message === 'Network error') {
            console.log(`Retrying request... ${retries} attempts remaining`);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
            return handleResponse(response, retries - 1);
        }
        throw error;
    }
};

// Helper function to make API requests with retry logic
const makeRequest = async (url, options = {}, retries = 3) => {
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });
        return handleResponse(response, retries);
    } catch (error) {
        console.error(`API request failed for ${url}:`, error);
        throw error;
    }
};

// Check if an active pool exists for a given URL
export const checkActivePool = async (postUrl) => {
    try {
        const response = await fetch(`${API_URL}/pools/check`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ postUrl }),
        });

        if (!response.ok) {
            throw new Error('Failed to check pool status');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error checking pool status:', error);
        throw error;
    }
};

// Create a new pool with real Solana transaction
export const createPool = async (wallet, poolData) => {
    try {
        // First check if an active pool exists
        const { hasActivePool } = await checkActivePool(poolData.postUrl);

        if (hasActivePool) {
            throw new Error('An active pool already exists for this content');
        }

        if (!wallet || !wallet.publicKey || !wallet.signTransaction) {
            throw new Error('Wallet not connected properly');
        }

        console.log('=== CREATING POOL WITH REAL SOL TRANSACTION ===');
        console.log('1. Pool Data:', poolData);

        // Create connection to Solana
        const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

        let signature = null;

        // If there's an initial bet, create and sign a transaction
        if (poolData.initialBet && poolData.initialBet.amount > 0) {
            const betAmountLamports = parseFloat(poolData.initialBet.amount) * LAMPORTS_PER_SOL;

            console.log('2. Creating initial bet transaction...', {
                amount: poolData.initialBet.amount,
                amountLamports: betAmountLamports,
                side: poolData.initialBet.side
            });

            // Create escrow address - using a dedicated escrow wallet for devnet
            // In production, this should be a PDA controlled by your Solana program
            const escrowWallet = new PublicKey('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'); // Devnet example address

            // Check user's balance before transaction
            const userBalance = await connection.getBalance(wallet.publicKey);
            console.log('User wallet balance:', `${userBalance / LAMPORTS_PER_SOL} SOL`);

            if (userBalance < betAmountLamports + 5000) { // Add buffer for transaction fees
                throw new Error(`Insufficient balance. You have ${(userBalance / LAMPORTS_PER_SOL).toFixed(4)} SOL but need ${poolData.initialBet.amount} SOL plus transaction fees`);
            }

            // Transaction retry logic with fresh blockhash
            let retryCount = 0;
            const maxRetries = 3;

            while (retryCount < maxRetries) {
                try {
                    console.log(`3. Creating transaction (attempt ${retryCount + 1}/${maxRetries})...`);

                    // Create transfer transaction to escrow
                    const transaction = new Transaction().add(
                        ComputeBudgetProgram.setComputeUnitPrice({
                            microLamports: 5000, // Add priority fee for faster processing
                        }),
                        SystemProgram.transfer({
                            fromPubkey: wallet.publicKey,
                            toPubkey: escrowWallet,
                            lamports: betAmountLamports,
                        })
                    );

                    // Get FRESH blockhash right before signing
                    console.log('   Fetching fresh blockhash...');
                    const latestBlockhash = await connection.getLatestBlockhash('finalized');
                    transaction.recentBlockhash = latestBlockhash.blockhash;
                    transaction.feePayer = wallet.publicKey;

                    console.log('   Requesting wallet signature...');
                    console.log('   Blockhash:', latestBlockhash.blockhash.slice(0, 8) + '...');

                    // Sign transaction
                    const signedTx = await wallet.signTransaction(transaction);

                    console.log('   Sending transaction...');
                    // Send transaction immediately after signing
                    signature = await connection.sendRawTransaction(signedTx.serialize(), {
                        skipPreflight: false,
                        preflightCommitment: 'finalized',
                        maxRetries: 3,
                    });

                    console.log('4. Transaction sent successfully:', signature);
                    console.log('   View on Solana Explorer: https://explorer.solana.com/tx/' + signature + '?cluster=devnet');

                    // If we get here, transaction was sent successfully
                    break;

                } catch (txError) {
                    retryCount++;
                    console.error(`Transaction attempt ${retryCount} failed:`, txError.message);

                    if (txError.message.includes('Blockhash not found') ||
                        txError.message.includes('Simulation failed') ||
                        txError.message.includes('blockhash')) {

                        if (retryCount < maxRetries) {
                            console.log(`   Blockhash expired, retrying with fresh blockhash... (${retryCount}/${maxRetries})`);
                            // Wait a bit before retry
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            continue;
                        } else {
                            throw new Error(`Transaction failed after ${maxRetries} attempts with blockhash issues. Please try again.`);
                        }
                    } else {
                        // Different error, don't retry
                        throw txError;
                    }
                }
            }

            // Confirm transaction with improved strategy
            if (signature) {
                try {
                    console.log('5. Confirming transaction...');
                    const confirmation = await connection.confirmTransaction(signature, 'confirmed');

                    if (confirmation.value.err) {
                        throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
                    }

                    console.log('5. Transaction confirmed successfully!');
                } catch (confirmError) {
                    console.warn('Transaction confirmation timed out, checking final status...');

                    // Even if confirmation times out, check if transaction actually succeeded
                    try {
                        const txResult = await connection.getSignatureStatus(signature);
                        if (txResult.value && !txResult.value.err) {
                            console.log('5. Transaction actually succeeded (confirmed by status check)');
                        } else if (txResult.value && txResult.value.err) {
                            throw new Error(`Transaction failed: ${JSON.stringify(txResult.value.err)}`);
                        } else {
                            // Transaction might still be processing - proceed anyway since we have the signature
                            console.log('5. Transaction status unknown, but proceeding with pool creation...');
                        }
                    } catch (statusError) {
                        console.warn('Could not check transaction status, proceeding anyway:', statusError.message);
                    }
                }

                // Check balances after transaction
                try {
                    const userBalanceAfter = await connection.getBalance(wallet.publicKey);
                    const escrowBalance = await connection.getBalance(escrowWallet);
                    console.log('Balances after transaction:', {
                        userBefore: `${userBalance / LAMPORTS_PER_SOL} SOL`,
                        userAfter: `${userBalanceAfter / LAMPORTS_PER_SOL} SOL`,
                        escrowBalance: `${escrowBalance / LAMPORTS_PER_SOL} SOL`,
                        betAmount: `${betAmountLamports / LAMPORTS_PER_SOL} SOL`
                    });
                } catch (balanceError) {
                    console.warn('Could not fetch post-transaction balances:', balanceError.message);
                }
            }
        }

        // Create pool in database
        const dbPoolData = {
            creatorWallet: wallet.publicKey.toString(),
            postUrl: poolData.postUrl,
            platform: poolData.platform,
            metricType: poolData.metricType,
            targetValue: parseInt(poolData.targetValue),
            endTime: parseInt(poolData.endTime),
            title: poolData.title,
            description: poolData.description,
            initialBet: poolData.initialBet ? {
                amount: parseFloat(poolData.initialBet.amount),
                side: poolData.initialBet.side === 'against' ? 'against' : 'favor'
            } : undefined,
            status: 'active',
            transactionSignature: signature || `pool_${Date.now()}`
        };

        console.log('5. Creating pool in database with data:', {
            platform: dbPoolData.platform,
            metricType: dbPoolData.metricType,
            postUrl: dbPoolData.postUrl
        });

        const dbResponse = await fetch(`${API_URL}/pools`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dbPoolData)
        });

        const responseData = await dbResponse.json();

        if (!dbResponse.ok) {
            console.error('Server response:', responseData);
            throw new Error(responseData.error || 'Failed to create pool in database');
        }

        console.log('6. Pool created successfully:', responseData);
        return responseData;

    } catch (error) {
        console.error('Error creating pool:', error);
        throw error;
    }
};

export const getPools = async (filters = {}) => {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_URL}/pools?${queryParams}`);
        const pools = await response.json();

        return pools;
    } catch (error) {
        console.error('Error fetching pools:', error);
        throw error;
    }
};

export const getPoolById = async (id) => {
    try {
        const response = await fetch(`${API_URL}/pools/${id}`);
        return response.json();
    } catch (error) {
        console.error('Error fetching pool:', error);
        throw error;
    }
};

// Place a bet with real Solana transaction
export const placeBet = async (poolId, betData, wallet) => {
    try {
        if (!wallet || !wallet.publicKey || !wallet.signTransaction) {
            throw new Error('Wallet not connected properly');
        }

        console.log('=== PLACING BET WITH REAL SOL TRANSACTION ===');
        console.log('1. Bet Data:', betData);

        // Create connection to Solana
        const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

        // Get pool data
        const pool = await getPoolById(poolId);

        // Create escrow address - for now using a dedicated escrow wallet
        // In production, this would be a PDA controlled by your program
        const escrowWallet = new PublicKey('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'); // Devnet example address

        // Check balances before transaction
        const beforeBalance = await connection.getBalance(wallet.publicKey);
        const escrowBeforeBalance = await connection.getBalance(escrowWallet);

        // Note: betData.amount is already in lamports from frontend conversion
        const betAmountLamports = betData.amount;

        console.log('2. Creating bet transaction...', {
            amount: betData.amount,
            amountSOL: betData.amount / LAMPORTS_PER_SOL,
            position: betData.position,
            escrowWallet: escrowWallet.toString(),
            walletBalance: `${beforeBalance / LAMPORTS_PER_SOL} SOL`,
            escrowBalance: `${escrowBeforeBalance / LAMPORTS_PER_SOL} SOL`
        });

        if (beforeBalance < betAmountLamports + 5000) { // Add buffer for transaction fees
            throw new Error(`Insufficient balance. You have ${(beforeBalance / LAMPORTS_PER_SOL).toFixed(4)} SOL but need ${(betAmountLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL plus transaction fees`);
        }

        // Transaction retry logic with fresh blockhash
        let retryCount = 0;
        const maxRetries = 3;
        let signature = null;

        while (retryCount < maxRetries) {
            try {
                console.log(`3. Creating bet transaction (attempt ${retryCount + 1}/${maxRetries})...`);

                // Create transfer transaction
                const transaction = new Transaction().add(
                    ComputeBudgetProgram.setComputeUnitPrice({
                        microLamports: 5000, // Add priority fee for faster processing
                    }),
                    SystemProgram.transfer({
                        fromPubkey: wallet.publicKey,
                        toPubkey: escrowWallet,
                        lamports: betAmountLamports,
                    })
                );

                // Get FRESH blockhash right before signing
                console.log('   Fetching fresh blockhash...');
                const latestBlockhash = await connection.getLatestBlockhash('finalized');
                transaction.recentBlockhash = latestBlockhash.blockhash;
                transaction.feePayer = wallet.publicKey;

                console.log('   Requesting wallet signature...');
                console.log('   Blockhash:', latestBlockhash.blockhash.slice(0, 8) + '...');

                // Sign transaction
                const signedTx = await wallet.signTransaction(transaction);

                console.log('   Sending transaction...');
                // Send transaction immediately after signing
                signature = await connection.sendRawTransaction(signedTx.serialize(), {
                    skipPreflight: false,
                    preflightCommitment: 'finalized',
                    maxRetries: 3,
                });

                console.log('4. Transaction sent successfully:', signature);
                console.log('   View on Solana Explorer: https://explorer.solana.com/tx/' + signature + '?cluster=devnet');

                // If we get here, transaction was sent successfully
                break;

            } catch (txError) {
                retryCount++;
                console.error(`Bet transaction attempt ${retryCount} failed:`, txError.message);

                if (txError.message.includes('Blockhash not found') ||
                    txError.message.includes('Simulation failed') ||
                    txError.message.includes('blockhash')) {

                    if (retryCount < maxRetries) {
                        console.log(`   Blockhash expired, retrying with fresh blockhash... (${retryCount}/${maxRetries})`);
                        // Wait a bit before retry
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        continue;
                    } else {
                        throw new Error(`Bet transaction failed after ${maxRetries} attempts with blockhash issues. Please try again.`);
                    }
                } else {
                    // Different error, don't retry
                    throw txError;
                }
            }
        }

        // Confirm transaction with improved strategy
        if (signature) {
            try {
                console.log('5. Confirming transaction...');
                const confirmation = await connection.confirmTransaction(signature, 'confirmed');

                if (confirmation.value.err) {
                    throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
                }

                console.log('5. Transaction confirmed successfully!');
            } catch (confirmError) {
                console.warn('Transaction confirmation timed out, checking final status...');

                // Even if confirmation times out, check if transaction actually succeeded
                try {
                    const txResult = await connection.getSignatureStatus(signature);
                    if (txResult.value && !txResult.value.err) {
                        console.log('5. Transaction actually succeeded (confirmed by status check)');
                    } else if (txResult.value && txResult.value.err) {
                        throw new Error(`Transaction failed: ${JSON.stringify(txResult.value.err)}`);
                    } else {
                        // Transaction might still be processing - proceed anyway since we have the signature
                        console.log('5. Transaction status unknown, but proceeding with bet placement...');
                    }
                } catch (statusError) {
                    console.warn('Could not check transaction status, proceeding anyway:', statusError.message);
                }
            }

            // Check balances after transaction
            try {
                const afterBalance = await connection.getBalance(wallet.publicKey);
                const escrowAfterBalance = await connection.getBalance(escrowWallet);

                console.log('6. Balance changes:', {
                    walletBefore: `${beforeBalance / LAMPORTS_PER_SOL} SOL`,
                    walletAfter: `${afterBalance / LAMPORTS_PER_SOL} SOL`,
                    walletChange: `${(afterBalance - beforeBalance) / LAMPORTS_PER_SOL} SOL`,
                    escrowBefore: `${escrowBeforeBalance / LAMPORTS_PER_SOL} SOL`,
                    escrowAfter: `${escrowAfterBalance / LAMPORTS_PER_SOL} SOL`,
                    escrowChange: `${(escrowAfterBalance - escrowBeforeBalance) / LAMPORTS_PER_SOL} SOL`
                });
            } catch (balanceError) {
                console.warn('Could not fetch post-transaction balances:', balanceError.message);
            }
        } else {
            throw new Error('Failed to send transaction after all retry attempts');
        }

        // Send to backend
        const response = await fetch(`${API_URL}/pools/${poolId}/bet`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: betData.amount,
                position: betData.position,
                user: wallet.publicKey.toString(),
                transactionSignature: signature
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to place bet');
        }

        console.log('7. Bet recorded in database:', data);
        return data;

    } catch (error) {
        console.error('Error placing bet:', error);
        throw error;
    }
};

export const getUserBets = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/users/${userId}/bets`);
        return response.json();
    } catch (error) {
        console.error('Error fetching user bets:', error);
        throw error;
    }
};

export const endPool = async (poolId, finalMetric) => {
    try {
        const response = await fetch(`${API_URL}/pools/${poolId}/end`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ finalMetric }),
        });
        return response.json();
    } catch (error) {
        console.error('Error ending pool:', error);
        throw error;
    }
};

export const getPoolStats = async () => {
    try {
        const response = await fetch(`${API_URL}/stats`);
        return response.json();
    } catch (error) {
        console.error('Error fetching pool stats:', error);
        throw error;
    }
};

// Update pool status
export const updatePoolStatus = async (poolId, status) => {
    try {
        const response = await fetch(`${API_URL}/pools/${poolId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status }),
        });

        if (!response.ok) {
            throw new Error('Failed to update pool status');
        }

        return response.json();
    } catch (error) {
        console.error('Error updating pool status:', error);
        throw error;
    }
};

// Get pool by URL
export const getPoolByUrl = async (postUrl) => {
    try {
        const response = await fetch(`${API_URL}/pools/url/${encodeURIComponent(postUrl)}`);

        if (!response.ok) {
            throw new Error('Failed to fetch pool');
        }

        return response.json();
    } catch (error) {
        console.error('Error fetching pool:', error);
        throw error;
    }
};

// Claim rewards from a pool
export const claimRewards = async (poolId, wallet) => {
    try {
        if (!wallet || !wallet.publicKey) {
            throw new Error('Wallet not connected');
        }

        // For now, use simple backend call - can be enhanced with Solana program later
        const response = await fetch(`${API_URL}/pools/${poolId}/claim`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user: wallet.publicKey.toString(),
                transactionSignature: `claim_${Date.now()}`
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to claim rewards');
        }
        return data;
    } catch (error) {
        console.error('Error claiming rewards:', error);
        throw error;
    }
};

// Clear localStorage cache
export const clearCache = () => {
    try {
        localStorage.removeItem('pools');
        localStorage.removeItem('bets');
        localStorage.removeItem('userData');
        console.log('Cache cleared successfully');
        return true;
    } catch (error) {
        console.error('Error clearing cache:', error);
        return false;
    }
};

// Delete all pools and bets from backend
export const deleteAllPoolsAndBets = async () => {
    try {
        const response = await fetch(`${API_URL}/pools`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to delete pools and bets');
        }

        const data = await response.json();
        console.log('All pools and bets deleted successfully:', data);
        return data;
    } catch (error) {
        console.error('Error deleting pools and bets:', error);
        throw error;
    }
};

// Complete reset - clears both frontend cache and backend data
export const completeReset = async () => {
    try {
        await deleteAllPoolsAndBets();
        clearCache();
        console.log('Complete reset successful');
        return true;
    } catch (error) {
        console.error('Error during complete reset:', error);
        throw error;
    }
};

// ===== HEART TRANSACTIONS FOR MUSIC PLATFORMS =====

// Create a heart transaction for Spotify/Apple Music
export const createHeartTransaction = async (poolId, userWallet) => {
    try {
        console.log('Creating heart transaction for pool:', poolId);

        if (!window.solana || !window.solana.isPhantom) {
            throw new Error('Phantom wallet not found. Please install Phantom wallet.');
        }

        // Connect wallet if not connected
        if (!window.solana.isConnected) {
            await window.solana.connect();
        }

        // Create a simple transaction to record the heart (no SOL transfer)
        // This creates a signature that proves the user's intent to heart
        const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
        const publicKey = window.solana.publicKey;

        // Create a minimal transaction (0 SOL transfer to self)
        const transaction = new Transaction().add(
            SystemProgram.transfer({
                fromPubkey: publicKey,
                toPubkey: publicKey, // Transfer to self
                lamports: 0, // 0 SOL transfer (just for signature)
            })
        );

        const { blockhash } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = publicKey;

        // Sign the transaction
        const signedTransaction = await window.solana.signTransaction(transaction);

        // We don't need to send this transaction, just use the signature
        // In production, you might want to send it for on-chain verification
        const signature = `heart_${Date.now()}_${publicKey.toString()}_${poolId}`;

        // Send heart to backend
        const response = await fetch(`${API_URL}/pools/${poolId}/heart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user: publicKey.toString(),
                transactionSignature: signature
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create heart transaction');
        }

        const result = await response.json();
        console.log('Heart transaction created successfully:', result);

        return {
            success: true,
            heartCount: result.heartCount,
            transactionSignature: signature,
            heartedAt: result.heartedAt
        };

    } catch (error) {
        console.error('Error creating heart transaction:', error);
        throw new Error(error.message || 'Failed to create heart transaction');
    }
};

// Get heart count for a pool
export const getHeartCount = async (poolId) => {
    try {
        const response = await fetch(`${API_URL}/pools/${poolId}/hearts`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching heart count:', error);
        throw error;
    }
};

// Check if user has hearted a pool
export const getHeartStatus = async (poolId, userWallet) => {
    try {
        const response = await fetch(`${API_URL}/pools/${poolId}/hearts/${userWallet}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching heart status:', error);
        throw error;
    }
};

// ===== ADMIN API FUNCTIONS =====

// Admin authentication
export const verifyAdminAccess = async (walletAddress) => {
    try {
        const response = await fetch(`${API_URL}/admin/stats`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ walletAddress })
        });

        return response.ok;
    } catch (error) {
        console.error('Error verifying admin access:', error);
        return false;
    }
};

// Get all users
export const getAdminUsers = async (page = 1, limit = 50) => {
    try {
        const response = await fetch(`${API_URL}/admin/users?page=${page}&limit=${limit}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching admin users:', error);
        throw error;
    }
};

// Get user details
export const getAdminUserDetails = async (walletAddress) => {
    try {
        const response = await fetch(`${API_URL}/admin/users/${walletAddress}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch user details');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching user details:', error);
        throw error;
    }
};

// Update user role
export const updateAdminUserRole = async (walletAddress, role) => {
    try {
        const response = await fetch(`${API_URL}/admin/users/${walletAddress}/role`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ role })
        });

        if (!response.ok) {
            throw new Error('Failed to update user role');
        }

        return await response.json();
    } catch (error) {
        console.error('Error updating user role:', error);
        throw error;
    }
};

// Get all pools
export const getAdminPools = async (page = 1, limit = 50, status = null) => {
    try {
        let url = `${API_URL}/admin/pools?page=${page}&limit=${limit}`;
        if (status) {
            url += `&status=${status}`;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch pools');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching admin pools:', error);
        throw error;
    }
};

// Get pool details
export const getAdminPoolDetails = async (poolId) => {
    try {
        const response = await fetch(`${API_URL}/admin/pools/${poolId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch pool details');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching pool details:', error);
        throw error;
    }
};

// Update pool status
export const updateAdminPoolStatus = async (poolId, status) => {
    try {
        const response = await fetch(`${API_URL}/admin/pools/${poolId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status })
        });

        if (!response.ok) {
            throw new Error('Failed to update pool status');
        }

        return await response.json();
    } catch (error) {
        console.error('Error updating pool status:', error);
        throw error;
    }
};

// Get platform statistics
export const getAdminStats = async () => {
    try {
        const response = await fetch(`${API_URL}/admin/stats`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch platform stats');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        throw error;
    }
};

// Get recent activity
export const getAdminRecentActivity = async (limit = 20) => {
    try {
        const response = await fetch(`${API_URL}/admin/activity?limit=${limit}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch recent activity');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        throw error;
    }
};

export { Connection, SystemProgram, Transaction, PublicKey, LAMPORTS_PER_SOL }; 