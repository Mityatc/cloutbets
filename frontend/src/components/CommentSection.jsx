import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Comment from './Comment';
import { getPoolComments, createComment } from '../services/commentApi';

function CommentSection({ poolId }) {
    const { publicKey } = useWallet();
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const userWallet = publicKey?.toString();

    // Load comments
    const loadComments = async (pageNum = 1, reset = false) => {
        try {
            if (pageNum === 1) setLoading(true);
            
            const data = await getPoolComments(poolId, pageNum, 20);
            
            if (reset || pageNum === 1) {
                setComments(data.comments);
            } else {
                setComments(prev => [...prev, ...data.comments]);
            }
            
            setHasMore(pageNum < data.pagination.pages);
            setPage(pageNum);
            setError(null);
        } catch (err) {
            console.error('Error loading comments:', err);
            setError('Failed to load comments');
        } finally {
            setLoading(false);
        }
    };

    // Load comments on mount
    useEffect(() => {
        if (poolId) {
            loadComments(1, true);
        }
    }, [poolId]);

    // Handle new comment submission
    const handleSubmitComment = async () => {
        if (!newComment.trim() || !userWallet || isSubmitting) return;

        setIsSubmitting(true);
        try {
            await createComment(userWallet, poolId, newComment.trim());
            setNewComment('');
            // Reload comments to show new one
            await loadComments(1, true);
        } catch (error) {
            console.error('Error creating comment:', error);
            alert('Failed to create comment');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle comment updates (likes, edits, deletes)
    const handleCommentUpdate = () => {
        loadComments(1, true);
    };

    // Load more comments
    const loadMoreComments = () => {
        if (!loading && hasMore) {
            loadComments(page + 1, false);
        }
    };

    return (
        <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                💬 Comments ({comments.length})
            </h3>

            {/* New Comment Form */}
            {userWallet ? (
                <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Share your thoughts about this pool..."
                        className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white resize-none focus:outline-none focus:border-cyan-400"
                        rows="3"
                        maxLength={500}
                    />
                    <div className="flex justify-between items-center mt-3">
                        <span className="text-white/40 text-sm">
                            {newComment.length}/500
                        </span>
                        <button
                            onClick={handleSubmitComment}
                            disabled={!newComment.trim() || isSubmitting}
                            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-400 hover:to-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                        >
                            {isSubmitting ? 'Posting...' : 'Post Comment'}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10 text-center">
                    <p className="text-white/60 mb-3">Connect your wallet to join the discussion</p>
                    <WalletMultiButton className="!bg-gradient-to-r !from-cyan-500 !to-green-500 hover:!from-cyan-400 hover:!to-green-400" />
                </div>
            )}

            {/* Comments List */}
            {loading && page === 1 ? (
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto"></div>
                    <p className="text-white/60 mt-2">Loading comments...</p>
                </div>
            ) : error ? (
                <div className="text-center py-8">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button
                        onClick={() => loadComments(1, true)}
                        className="px-4 py-2 bg-red-500 hover:bg-red-400 text-white rounded-lg"
                    >
                        Try Again
                    </button>
                </div>
            ) : comments.length === 0 ? (
                <div className="text-center py-8">
                    <div className="text-4xl mb-4">💭</div>
                    <p className="text-white/60 mb-2">No comments yet</p>
                    <p className="text-white/40 text-sm">Be the first to share your thoughts!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {comments.map((comment) => (
                        <Comment
                            key={comment._id}
                            comment={{...comment, poolId}}
                            onUpdate={handleCommentUpdate}
                        />
                    ))}

                    {/* Load More Button */}
                    {hasMore && (
                        <div className="text-center pt-4">
                            <button
                                onClick={loadMoreComments}
                                disabled={loading}
                                className="px-6 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white rounded-lg transition-colors"
                            >
                                {loading ? 'Loading...' : 'Load More Comments'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default CommentSection; 