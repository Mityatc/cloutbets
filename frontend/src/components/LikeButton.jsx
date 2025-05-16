import { useWallet } from '@solana/wallet-adapter-react';
import { Connection, PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { useState } from 'react';
import { PROGRAM_ID } from '../config/constants';

const LOCAL_RPC_URL = 'http://127.0.0.1:8899';

export const LikeButton = ({ trackId }) => {
  const { publicKey, sendTransaction } = useWallet();
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLike = async () => {
    if (!publicKey) {
      alert('Please connect your wallet first!');
      return;
    }

    try {
      setIsLoading(true);
      const connection = new Connection(LOCAL_RPC_URL, 'confirmed');
      
      // Create instruction data
      // Format: [instruction_index, track_id_length, track_id_bytes]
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

      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      console.log('Transaction sent:', signature);

      // Wait for confirmation
      const confirmation = await connection.confirmTransaction(signature, 'confirmed');
      console.log('Transaction confirmed:', confirmation);

      if (confirmation.value.err) {
        throw new Error('Transaction failed');
      }
      
      setIsLiked(true);
    } catch (error) {
      console.error('Error liking track:', error);
      alert('Failed to like track. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={isLoading || isLiked}
      className={`flex items-center justify-center p-2 rounded-full transition-all ${
        isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
      } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        fill={isLiked ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  );
}; 