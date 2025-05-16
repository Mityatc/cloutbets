import mongoose from 'mongoose';

const poolSchema = new mongoose.Schema({
    creator: {
        type: String,
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    platform: {
        type: String,
        required: true,
        enum: ['twitter', 'youtube', 'reddit', 'spotify', 'apple-music']
    },
    contentUrl: {
        type: String,
        required: true
    },
    target: {
        type: Number,
        required: true
    },
    metric: {
        type: String,
        required: true,
        enum: ['likes', 'views', 'comments', 'shares', 'plays']
    },
    endTime: {
        type: Date,
        required: true
    },
    favorAmount: {
        type: Number,
        default: 0
    },
    againstAmount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['active', 'ended', 'cancelled'],
        default: 'active'
    },
    winner: {
        type: String,
        enum: ['favor', 'against', 'pending'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Pool', poolSchema); 