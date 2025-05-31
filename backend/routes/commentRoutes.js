import express from 'express';
import {
    getPoolComments,
    createComment,
    toggleCommentLike,
    editComment,
    deleteComment
} from '../controllers/commentController.js';

const router = express.Router();

// Get comments for a specific pool
router.get('/pools/:poolId/comments', getPoolComments);

// Create a new comment
router.post('/comments', createComment);

// Like/unlike a comment
router.post('/comments/:commentId/like', toggleCommentLike);

// Edit a comment
router.put('/comments/:commentId', editComment);

// Delete a comment
router.delete('/comments/:commentId', deleteComment);

export default router; 