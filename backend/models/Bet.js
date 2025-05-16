import mongoose from 'mongoose';

const betSchema = new mongoose.Schema({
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
    amount: {
        type: Number,
        required: true
    },
    position: {
        type: String,
        enum: ['favor', 'against'],
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'won', 'lost', 'refunded'],
        default: 'active'
    },
    transactionSignature: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Bet', betSchema); 