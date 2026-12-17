const mongoose = require('mongoose');
const measurementSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        index: true
    },
    slotNumber: {
        type: String,
        required: true
    },
    occupied: {
        type: Boolean,
        required: true
    },
    source: {
        type: String,
        enum: ['real', 'simulated'],
        required: true
    },
    timestamp: {
        type: Date,
        required: true,
        index: true
    }
}, {
    timestamps: true
});
measurementSchema.index({ deviceId: 1, timestamp: -1 });
module.exports = mongoose.model('Measurement', measurementSchema);