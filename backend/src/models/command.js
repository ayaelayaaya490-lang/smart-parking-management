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
    }
}, {
    timestamps: true
});
module.exports = mongoose.model('Command', commandSchema);