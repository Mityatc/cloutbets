import mongoose from 'mongoose';

const poolSchema = new mongoose.Schema({
    postUrl: {
        type: String,
        required: [true, 'Post URL is required'],
        index: true,
        trim: true
    },
    platform: {
        type: String,
        required: [true, 'Platform is required'],
        enum: {
            values: ['twitter', 'youtube', 'reddit', 'spotify', 'apple'],
            message: '{VALUE} is not a valid platform'
        }
    },
    metricType: {
        type: String,
        required: [true, 'Metric type is required'],
        enum: {
            values: ['likes', 'comments', 'views', 'upvotes', 'plays'],
            message: '{VALUE} is not a valid metric type'
        }
    },
    targetValue: {
        type: Number,
        required: [true, 'Target value is required'],
        min: [1, 'Target value must be greater than 0']
    },
    endTime: {
        type: Date,
        required: [true, 'End time is required'],
        validate: {
            validator: function (v) {
                return v > new Date();
            },
            message: 'End time must be in the future'
        }
    },
    status: {
        type: String,
        enum: {
            values: ['active', 'ended', 'closed', 'cancelled', 'failed'],
            message: '{VALUE} is not a valid status'
        },
        default: 'active'
    },
    creatorWallet: {
        type: String,
        required: [true, 'Creator wallet address is required'],
        trim: true
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters long'],
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: [2, 'Description must be at least 2 characters long'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    initialBet: {
        amount: {
            type: Number,
            min: [0, 'Initial bet amount cannot be negative']
        },
        side: {
            type: String,
            enum: {
                values: ['favor', 'against'],
                message: '{VALUE} is not a valid bet side'
            }
        }
    },
    favorAmount: {
        type: Number,
        default: 0,
        min: [0, 'Favor amount cannot be negative']
    },
    againstAmount: {
        type: Number,
        default: 0,
        min: [0, 'Against amount cannot be negative']
    },
    transactionSignature: {
        type: String,
        trim: true,
        sparse: true
    },
    tokenManagerId: {
        type: String,
        trim: true,
        sparse: true
    },
    mintId: {
        type: String,
        trim: true,
        sparse: true
    },
    winner: {
        type: String,
        enum: {
            values: ['favor', 'against'],
            message: '{VALUE} is not a valid winner side'
        },
        default: null // Set when pool ends
    },
    finalMetric: {
        type: Number,
        min: [0, 'Final metric cannot be negative'],
        default: null // Set when pool ends with actual final metric value
    },
    endedAt: {
        type: Date,
        default: null // Set when pool actually ends (may be different from endTime)
    },
    failureReason: {
        type: String,
        default: null // Set if auto-ending fails
    },
    failedAt: {
        type: Date,
        default: null // Set if auto-ending fails
    },
    currentMetric: {
        type: Number,
        min: [0, 'Current metric cannot be negative'],
        default: null // Updated during metric refreshes
    },
    lastMetricUpdate: {
        type: Date,
        default: null // When metrics were last fetched
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Add compound index for uniqueness check
poolSchema.index({ postUrl: 1, status: 1 });

// Add middleware to convert Unix timestamp to Date if needed
poolSchema.pre('save', function (next) {
    // Log the document before any modifications
    console.log('Pre-save document:', {
        postUrl: this.postUrl,
        platform: this.platform,
        metricType: this.metricType,
        targetValue: this.targetValue,
        endTime: this.endTime,
        creatorWallet: this.creatorWallet,
        title: this.title,
        description: this.description,
        initialBet: this.initialBet
    });

    if (typeof this.endTime === 'number') {
        this.endTime = new Date(this.endTime * 1000);
    }

    // Log the document after modifications
    console.log('Post-modification document:', {
        postUrl: this.postUrl,
        platform: this.platform,
        metricType: this.metricType,
        targetValue: this.targetValue,
        endTime: this.endTime,
        creatorWallet: this.creatorWallet,
        title: this.title,
        description: this.description,
        initialBet: this.initialBet
    });

    next();
});

// Add error handling middleware
poolSchema.post('save', function (error, doc, next) {
    if (error.name === 'ValidationError') {
        console.error('Validation Error:', {
            errors: Object.keys(error.errors).map(key => ({
                field: key,
                message: error.errors[key].message,
                value: error.errors[key].value
            }))
        });
    }
    next(error);
});

const Pool = mongoose.model('Pool', poolSchema);

export default Pool; 