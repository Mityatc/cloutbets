import { Connection, PublicKey, Transaction, SystemProgram, ComputeBudgetProgram } from '@solana/web3.js';
import { PROGRAM_ID, SOLANA_RPC_URL, API_URL } from '../config/constants';
import * as anchor from '@project-serum/anchor';
import { IDL } from '../config/idl';
import { createHash } from 'crypto';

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

// Pool API calls
export const createPool = async (wallet, poolData) => {
    try {
        if (!wallet || !wallet.publicKey) {
            throw new Error('Wallet not connected');
        }

        const connection = new Connection(SOLANA_RPC_URL, 'confirmed');
        const provider = new anchor.AnchorProvider(connection, wallet, {
            commitment: 'confirmed',
            preflightCommitment: 'confirmed',
        });
        const program = new anchor.Program(IDL, PROGRAM_ID, provider);

        // Use timestamp for nonce
        const now = Math.floor(Date.now() / 1000);
        const lastByte = now & 0xFF;

        console.log('=== PDA Derivation Debug Info ===');
        console.log('1. Connection Info:');
        console.log('- RPC URL:', SOLANA_RPC_URL);
        console.log('- Commitment:', connection.commitment);

        console.log('\n2. Program Info:');
        console.log('- Program ID:', program.programId.toString());
        console.log('- Program ID bytes:', program.programId.toBuffer().toString('hex'));

        console.log('\n3. Nonce Info:');
        console.log('- Timestamp:', now);
        console.log('- Last byte:', lastByte);
        console.log('- Nonce bytes:', new Uint8Array([lastByte]).toString('hex'));

        // Find the PDA for the pool
        const [poolPda, poolBump] = await PublicKey.findProgramAddress(
            [
                Buffer.from("pool"),
                wallet.publicKey.toBuffer(),
                Buffer.from([lastByte])
            ],
            program.programId
        );

        console.log('\n4. PDA Info:');
        console.log('- Derived PDA:', poolPda.toString());
        console.log('- PDA bytes:', poolPda.toBuffer().toString('hex'));
        console.log('- Bump:', poolBump);
        console.log('================================');

        // Convert platform and metricType to the correct enum format for Anchor
        const platformEnum = { [poolData.platform.toLowerCase()]: {} };
        const metricTypeEnum = { [poolData.metricType.toLowerCase()]: {} };

        console.log('Creating pool with data:', {
            postUrl: poolData.postUrl,
            platform: platformEnum,
            metricType: metricTypeEnum,
            targetValue: new anchor.BN(poolData.targetValue).toString(),
            endTime: new anchor.BN(poolData.endTime).toString()
        });

        // Create the pool transaction
        const tx = await program.methods
            .createPool(
                poolData.postUrl,
                platformEnum,
                metricTypeEnum,
                new anchor.BN(poolData.targetValue),
                new anchor.BN(poolData.endTime)
            )
            .accounts({
                creator: wallet.publicKey,
                pool: poolPda,
                systemProgram: SystemProgram.programId,
            })
            .preInstructions([
                ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 1000 })
            ])
            .rpc();

        console.log('Transaction sent:', tx);
        console.log('Pool created with PDA:', poolPda.toString());

        // Send to backend
        const response = await fetch(`${API_URL}/pools`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...poolData,
                creator: wallet.publicKey.toString(),
                poolAddress: poolPda.toString(),
                transactionSignature: tx,
                nonce: lastByte
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to create pool in backend');
        }

        return await response.json();
    } catch (error) {
        console.error('Error creating pool:', error);
        // Log complete error details
        if (error.logs) {
            console.error('Program Logs:', error.logs);
        }
        if (error.error) {
            console.error('Error Details:', {
                code: error.error.code,
                message: error.error.message,
                name: error.error.name,
                logs: error.error.logs
            });
        }
        // Log the full error object
        console.error('Full Error Object:', JSON.stringify(error, null, 2));
        throw error;
    }
};

export const getPools = async (filters = {}) => {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        return makeRequest(`${API_URL}/pools?${queryParams}`);
    } catch (error) {
        console.error('Error fetching pools:', error);
        throw error;
    }
};

export const getPoolById = async (id) => {
    try {
        return makeRequest(`${API_URL}/pools/${id}`);
    } catch (error) {
        console.error('Error fetching pool:', error);
        throw error;
    }
};

export const placeBet = async (poolId, betData, wallet) => {
    try {
        if (!wallet || !wallet.publicKey) {
            throw new Error('Wallet not connected');
        }

        console.log('Placing bet with data:', { poolId, betData });

        // Create Solana connection and provider
        const connection = new Connection(SOLANA_RPC_URL, 'confirmed');
        const provider = new anchor.AnchorProvider(connection, wallet, {
            commitment: 'confirmed',
            preflightCommitment: 'confirmed',
        });
        const program = new anchor.Program(IDL, PROGRAM_ID, provider);

        // Convert poolId to PublicKey
        const poolPublicKey = new PublicKey(poolId);

        // Place the bet
        const tx = await program.methods
            .placeBet(
                new anchor.BN(betData.amount),
                betData.position === 'favor'
            )
            .accounts({
                bettor: wallet.publicKey,
                pool: poolPublicKey,
                systemProgram: SystemProgram.programId,
            })
            .rpc();

        console.log('Transaction sent:', tx);

        // Update bet data with transaction signature
        betData.transactionSignature = tx;

        // Send to backend
        const response = await fetch(`${API_URL}/pools/${poolId}/bet`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...betData,
                user: wallet.publicKey.toString(),
            }),
        });
        const data = await response.json();
        console.log('Bet placement response:', data);
        if (!response.ok) {
            throw new Error(data.message || 'Failed to place bet');
        }
        return data;
    } catch (error) {
        console.error('Error in placeBet:', error);
        throw error;
    }
};

export const getUserBets = async (userId) => {
    const response = await fetch(`${API_URL}/users/${userId}/bets`);
    return response.json();
};

export const endPool = async (poolId, finalMetric) => {
    const response = await fetch(`${API_URL}/pools/${poolId}/end`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ finalMetric }),
    });
    return response.json();
};

export const getPoolStats = async () => {
    const response = await fetch(`${API_URL}/stats`);
    return response.json();
};

// Solana transaction helpers
export const createLikeTransaction = async (publicKey, trackId) => {
    const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

    // Create instruction data
    const trackIdBytes = Buffer.from(trackId);
    const instructionData = Buffer.from([
        0, // instruction index for like
        trackIdBytes.length,
        ...trackIdBytes
    ]);

    // Create transaction
    const transaction = new Transaction().add({
        keys: [
            { pubkey: publicKey, isSigner: true, isWritable: true },
            { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        ],
        programId: PROGRAM_ID,
        data: instructionData,
    });

    // Get recent blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = publicKey;

    return { transaction, connection };
}; 