import mongoose from 'mongoose';

const heartTransactionSchema = new mongoose.Schema({
    poolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pool',
        required: true,
        index: true
    },
    user: {
        type: String,
        required: true,
        index: true
    },
    platform: {
        type: String,
        required: true,
        enum: ['spotify', 'apple']
    },
    transactionSignature: {
        type: String,
        required: true,
        unique: true // Prevent duplicate hearts
    },
    heartedAt: {
        type: Date,
        default: Date.now
    }
});

// Compound index to ensure one heart per user per pool
heartTransactionSchema.index({ poolId: 1, user: 1 }, { unique: true });

const HeartTransaction = mongoose.model('HeartTransaction', heartTransactionSchema);

export default HeartTransaction; 