const mongoose = require('mongoose');
const commandSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true
    },
    command: {
        type: String,
        enum: ['LED_ON', 'LED_OFF'],
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'SENT', 'EXECUTED', 'FAILED'],
        default: 'PENDING'
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    executedAt: {
        type: Date,
        default: null
    },
    errorMessage: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});
commandSchema.index({ deviceId: 1, createdAt: -1 });
commandSchema.index({ userId: 1, createdAt: -1 });
module.exports = mongoose.model('Command', commandSchema);