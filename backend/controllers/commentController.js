import Comment from '../models/Comment.js';
import User from '../models/User.js';
import Pool from '../models/Pool.js';

// Get comments for a specific pool
export const getPoolComments = async (req, res) => {
    try {
        const { poolId } = req.params;
        const { page = 1, limit = 20 } = req.query;

        // Verify pool exists
        const pool = await Pool.findById(poolId);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        // Get top-level comments (no parent)
        const comments = await Comment.find({
            poolId,
            parentComment: null
        })
            .populate({
                path: 'user',
                select: 'displayName avatarUrl walletAddress'
            })
            .populate({
                path: 'replies',
                populate: {
                    path: 'user',
                    select: 'displayName avatarUrl walletAddress'
                }
            })
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const totalComments = await Comment.countDocuments({
            poolId,
            parentComment: null
        });

        res.json({
            success: true,
            comments: comments.map(comment => ({
                _id: comment._id,
                content: comment.content,
                likes: comment.likes,
                likedBy: comment.likedBy,
                isEdited: comment.isEdited,
                editedAt: comment.editedAt,
                createdAt: comment.createdAt,
                updatedAt: comment.updatedAt,
                user: comment.user ? {
                    walletAddress: comment.user.walletAddress,
                    displayName: comment.user.displayName || `User ${comment.user.walletAddress.slice(0, 8)}...`,
                    avatarUrl: comment.user.avatarUrl
                } : {
                    walletAddress: comment.walletAddress,
                    displayName: `User ${comment.walletAddress.slice(0, 8)}...`,
                    avatarUrl: null
                },
                replies: comment.replies.map(reply => ({
                    _id: reply._id,
                    content: reply.content,
                    likes: reply.likes,
                    likedBy: reply.likedBy,
                    isEdited: reply.isEdited,
                    editedAt: reply.editedAt,
                    createdAt: reply.createdAt,
                    updatedAt: reply.updatedAt,
                    user: reply.user ? {
                        walletAddress: reply.user.walletAddress,
                        displayName: reply.user.displayName || `User ${reply.user.walletAddress.slice(0, 8)}...`,
                        avatarUrl: reply.user.avatarUrl
                    } : {
                        walletAddress: reply.walletAddress,
                        displayName: `User ${reply.walletAddress.slice(0, 8)}...`,
                        avatarUrl: null
                    }
                }))
            })),
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: totalComments,
                pages: Math.ceil(totalComments / limit)
            }
        });

    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ error: 'Failed to fetch comments' });
    }
};

// Create a new comment
export const createComment = async (req, res) => {
    try {
        const { poolId, content, parentComment = null } = req.body;
        const { walletAddress } = req.body; // From authenticated user

        if (!poolId || !content || !walletAddress) {
            return res.status(400).json({
                error: 'Missing required fields: poolId, content, walletAddress'
            });
        }

        if (content.length > 500) {
            return res.status(400).json({
                error: 'Comment too long. Maximum 500 characters.'
            });
        }

        // Verify pool exists
        const pool = await Pool.findById(poolId);
        if (!pool) {
            return res.status(404).json({ error: 'Pool not found' });
        }

        // If replying to a comment, verify parent exists
        if (parentComment) {
            const parent = await Comment.findById(parentComment);
            if (!parent) {
                return res.status(404).json({ error: 'Parent comment not found' });
            }
        }

        // Create comment
        const comment = new Comment({
            poolId,
            walletAddress,
            content: content.trim(),
            parentComment
        });

        await comment.save();

        // If this is a reply, add to parent's replies array
        if (parentComment) {
            await Comment.findByIdAndUpdate(parentComment, {
                $push: { replies: comment._id }
            });
        }

        // Populate user data for response
        await comment.populate({
            path: 'user',
            select: 'displayName avatarUrl walletAddress'
        });

        const responseComment = {
            _id: comment._id,
            content: comment.content,
            likes: comment.likes,
            likedBy: comment.likedBy,
            isEdited: comment.isEdited,
            editedAt: comment.editedAt,
            createdAt: comment.createdAt,
            updatedAt: comment.updatedAt,
            user: comment.user ? {
                walletAddress: comment.user.walletAddress,
                displayName: comment.user.displayName || `User ${comment.user.walletAddress.slice(0, 8)}...`,
                avatarUrl: comment.user.avatarUrl
            } : {
                walletAddress: comment.walletAddress,
                displayName: `User ${comment.walletAddress.slice(0, 8)}...`,
                avatarUrl: null
            },
            replies: []
        };

        res.status(201).json({
            success: true,
            comment: responseComment
        });

    } catch (error) {
        console.error('Error creating comment:', error);
        res.status(500).json({ error: 'Failed to create comment' });
    }
};

// Like/unlike a comment
export const toggleCommentLike = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { walletAddress } = req.body;

        if (!walletAddress) {
            return res.status(400).json({ error: 'Wallet address required' });
        }

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ error: 'Comment not found' });
        }

        const hasLiked = comment.likedBy.includes(walletAddress);

        if (hasLiked) {
            // Remove like
            comment.likedBy = comment.likedBy.filter(addr => addr !== walletAddress);
            comment.likes = Math.max(0, comment.likes - 1);
        } else {
            // Add like
            comment.likedBy.push(walletAddress);
            comment.likes += 1;
        }

        await comment.save();

        res.json({
            success: true,
            liked: !hasLiked,
            likes: comment.likes
        });

    } catch (error) {
        console.error('Error toggling comment like:', error);
        res.status(500).json({ error: 'Failed to toggle like' });
    }
};

// Edit a comment
export const editComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { content, walletAddress } = req.body;

        if (!content || !walletAddress) {
            return res.status(400).json({
                error: 'Content and wallet address required'
            });
        }

        if (content.length > 500) {
            return res.status(400).json({
                error: 'Comment too long. Maximum 500 characters.'
            });
        }

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ error: 'Comment not found' });
        }

        // Verify ownership
        if (comment.walletAddress !== walletAddress) {
            return res.status(403).json({ error: 'Not authorized to edit this comment' });
        }

        // Update comment
        comment.content = content.trim();
        comment.isEdited = true;
        comment.editedAt = new Date();

        await comment.save();

        res.json({
            success: true,
            message: 'Comment updated successfully'
        });

    } catch (error) {
        console.error('Error editing comment:', error);
        res.status(500).json({ error: 'Failed to edit comment' });
    }
};

// Delete a comment
export const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { walletAddress } = req.body;

        if (!walletAddress) {
            return res.status(400).json({ error: 'Wallet address required' });
        }

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ error: 'Comment not found' });
        }

        // Verify ownership
        if (comment.walletAddress !== walletAddress) {
            return res.status(403).json({ error: 'Not authorized to delete this comment' });
        }

        // If this is a top-level comment, delete all replies
        if (!comment.parentComment) {
            await Comment.deleteMany({ parentComment: commentId });
        } else {
            // Remove from parent's replies array
            await Comment.findByIdAndUpdate(comment.parentComment, {
                $pull: { replies: commentId }
            });
        }

        await Comment.findByIdAndDelete(commentId);

        res.json({
            success: true,
            message: 'Comment deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).json({ error: 'Failed to delete comment' });
    }
}; 