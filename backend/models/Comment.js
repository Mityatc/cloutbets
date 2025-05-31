import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    poolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pool',
        required: true
    },
    walletAddress: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true,
        maxlength: 500
    },
    likes: {
        type: Number,
        default: 0
    },
    likedBy: [{
        type: String // wallet addresses
    }],
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
        default: null
    },
    replies: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment'
    }],
    isEdited: {
        type: Boolean,
        default: false
    },
    editedAt: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for efficient queries
commentSchema.index({ poolId: 1, createdAt: -1 });
commentSchema.index({ walletAddress: 1 });
commentSchema.index({ parentComment: 1 });

// Virtual to populate user data
commentSchema.virtual('user', {
    ref: 'User',
    localField: 'walletAddress',
    foreignField: 'walletAddress',
    justOne: true
});

commentSchema.set('toJSON', { virtuals: true });
commentSchema.set('toObject', { virtuals: true });

export default mongoose.model('Comment', commentSchema); 