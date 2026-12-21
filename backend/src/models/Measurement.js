const mongoose = require('mongoose');
const measurementSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        trim: true
    },
    slotNumber: {
        type: String,
        required: true,
        trim: true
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
        required: true
    }
}, {
    timestamps: true
});
measurementSchema.index({ deviceId: 1, timestamp: -1 });
measurementSchema.index({ slotNumber: 1, timestamp: -1 });
measurementSchema.index({ timestamp: -1, occupied: 1 });
module.exports = mongoose.model('Measurement', measurementSchema);