const mongoose = require('mongoose');
const alertSchema = new mongoose.Schema({
    deviceId: { type: String, required: true },
    slotNumber: { type: String, required: true },
    message: { type: String, required: true },
    type: {
        type: String,
        enum: ['DEVICE_OFFLINE', 'PARKING_EVENT', 'SYSTEM'],
        required: true
    },
    isRead: { type: Boolean, default: false }
}, { timestamps: true });
module.exports = mongoose.model('Alert', alertSchema);