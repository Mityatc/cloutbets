import { API_URL } from '../config/constants';

// Get comments for a pool
export const getPoolComments = async (poolId, page = 1, limit = 20) => {
    try {
        const response = await fetch(`${API_URL}/pools/${poolId}/comments?page=${page}&limit=${limit}`);

        if (!response.ok) {
            throw new Error('Failed to fetch comments');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching comments:', error);
        throw error;
    }
};

// Create a new comment
export const createComment = async (walletAddress, poolId, content, parentComment = null) => {
    try {
        const response = await fetch(`${API_URL}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                walletAddress,
                poolId,
                content,
                parentComment
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create comment');
        }

        const data = await response.json();
        return data.comment;
    } catch (error) {
        console.error('Error creating comment:', error);
        throw error;
    }
};

// Like/unlike a comment
export const toggleCommentLike = async (commentId, walletAddress) => {
    try {
        const response = await fetch(`${API_URL}/comments/${commentId}/like`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                walletAddress
            })
        });

        if (!response.ok) {
            throw new Error('Failed to toggle like');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error toggling like:', error);
        throw error;
    }
};

// Edit a comment
export const editComment = async (commentId, walletAddress, content) => {
    try {
        const response = await fetch(`${API_URL}/comments/${commentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                walletAddress,
                content
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to edit comment');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error editing comment:', error);
        throw error;
    }
};

// Delete a comment
export const deleteComment = async (commentId, walletAddress) => {
    try {
        const response = await fetch(`${API_URL}/comments/${commentId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                walletAddress
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete comment');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error deleting comment:', error);
        throw error;
    }
}; 