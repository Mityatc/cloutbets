import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { toggleCommentLike, editComment, deleteComment, createComment } from '../services/commentApi';

function Comment({ comment, onUpdate, onReply }) {
    const { publicKey } = useWallet();
    const [isLiking, setIsLiking] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isReplying, setIsReplying] = useState(false);
    const [editContent, setEditContent] = useState(comment.content);
    const [replyContent, setReplyContent] = useState('');
    const [showReplies, setShowReplies] = useState(false);

    const userWallet = publicKey?.toString();
    const isOwner = userWallet === comment.user.walletAddress;
    const hasLiked = userWallet && comment.likedBy.includes(userWallet);

    const handleLike = async () => {
        if (!userWallet || isLiking) return;
        
        setIsLiking(true);
        try {
            await toggleCommentLike(comment._id, userWallet);
            onUpdate();
        } catch (error) {
            console.error('Error liking comment:', error);
        } finally {
            setIsLiking(false);
        }
    };

    const handleEdit = async () => {
        if (!editContent.trim()) return;
        
        try {
            await editComment(comment._id, userWallet, editContent.trim());
            setIsEditing(false);
            onUpdate();
        } catch (error) {
            console.error('Error editing comment:', error);
            alert('Failed to edit comment');
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this comment?')) return;
        
        try {
            await deleteComment(comment._id, userWallet);
            onUpdate();
        } catch (error) {
            console.error('Error deleting comment:', error);
            alert('Failed to delete comment');
        }
    };

    const handleReply = async () => {
        if (!replyContent.trim()) return;
        
        try {
            const newReply = await createComment(userWallet, comment.poolId, replyContent.trim(), comment._id);
            setReplyContent('');
            setIsReplying(false);
            onUpdate(); // Refresh comments to show new reply
        } catch (error) {
            console.error('Error creating reply:', error);
            alert('Failed to create reply');
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        
        if (diffInHours < 1) {
            return `${Math.floor(diffInHours * 60)}m ago`;
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)}h ago`;
        } else {
            return `${Math.floor(diffInHours / 24)}d ago`;
        }
    };

    return (
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            {/* Comment Header */}
            <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-green-500 flex items-center justify-center overflow-hidden">
                    {comment.user.avatarUrl ? (
                        <img 
                            src={comment.user.avatarUrl} 
                            alt={comment.user.displayName}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="text-white text-sm font-bold">
                            {comment.user.displayName.charAt(0).toUpperCase()}
                        </span>
                    )}
                </div>
                <div className="flex-1">
                    <p className="text-white font-semibold text-sm">{comment.user.displayName}</p>
                    <p className="text-white/60 text-xs">
                        {formatTime(comment.createdAt)}
                        {comment.isEdited && (
                            <span className="ml-2 text-white/40">(edited)</span>
                        )}
                    </p>
                </div>
            </div>

            {/* Comment Content */}
            {isEditing ? (
                <div className="mb-3">
                    <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white resize-none focus:outline-none focus:border-cyan-400"
                        rows="3"
                        maxLength={500}
                    />
                    <div className="flex justify-end space-x-2 mt-2">
                        <button
                            onClick={() => setIsEditing(false)}
                            className="px-3 py-1 text-white/60 hover:text-white text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleEdit}
                            className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-white rounded text-sm"
                        >
                            Save
                        </button>
                    </div>
                </div>
            ) : (
                <p className="text-white/90 mb-3 leading-relaxed">{comment.content}</p>
            )}

            {/* Comment Actions */}
            <div className="flex items-center space-x-4 text-sm">
                {/* Like Button */}
                <button
                    onClick={handleLike}
                    disabled={!userWallet || isLiking}
                    className={`flex items-center space-x-1 transition-colors ${
                        hasLiked 
                            ? 'text-red-400 hover:text-red-300' 
                            : 'text-white/60 hover:text-red-400'
                    } ${!userWallet ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                    <span>{hasLiked ? '❤️' : '🤍'}</span>
                    <span>{comment.likes}</span>
                </button>

                {/* Reply Button */}
                {userWallet && (
                    <button
                        onClick={() => setIsReplying(!isReplying)}
                        className="text-white/60 hover:text-cyan-400 transition-colors"
                    >
                        💬 Reply
                    </button>
                )}

                {/* Show Replies */}
                {comment.replies && comment.replies.length > 0 && (
                    <button
                        onClick={() => setShowReplies(!showReplies)}
                        className="text-white/60 hover:text-white transition-colors"
                    >
                        {showReplies ? '▼' : '▶'} {comment.replies.length} replies
                    </button>
                )}

                {/* Owner Actions */}
                {isOwner && (
                    <div className="flex items-center space-x-2 ml-auto">
                        <button
                            onClick={() => setIsEditing(true)}
                            className="text-white/60 hover:text-cyan-400 transition-colors"
                        >
                            ✏️ Edit
                        </button>
                        <button
                            onClick={handleDelete}
                            className="text-white/60 hover:text-red-400 transition-colors"
                        >
                            🗑️ Delete
                        </button>
                    </div>
                )}
            </div>

            {/* Reply Form */}
            {isReplying && (
                <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10">
                    <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Write a reply..."
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white resize-none focus:outline-none focus:border-cyan-400"
                        rows="2"
                        maxLength={500}
                    />
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-white/40 text-xs">
                            {replyContent.length}/500
                        </span>
                        <div className="space-x-2">
                            <button
                                onClick={() => {
                                    setIsReplying(false);
                                    setReplyContent('');
                                }}
                                className="px-3 py-1 text-white/60 hover:text-white text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReply}
                                disabled={!replyContent.trim()}
                                className="px-3 py-1 bg-green-500 hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded text-sm"
                            >
                                Reply
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Replies */}
            {showReplies && comment.replies && comment.replies.length > 0 && (
                <div className="mt-4 space-y-3 pl-4 border-l-2 border-white/10">
                    {comment.replies.map((reply) => (
                        <Comment
                            key={reply._id}
                            comment={reply}
                            onUpdate={onUpdate}
                            onReply={onReply}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Comment; 