const mongoose = require('mongoose');
const parkingSessionSchema = new mongoose.Schema({
    deviceId: { type: String, required: true, trim: true },
    slotNumber: { type: String, required: true, trim: true },
    entryTime: { type: Date, required: true },
    exitTime: { type: Date, default: null },
    durationSeconds: { type: Number, default: null },
    source: { type: String, enum: ['real', 'simulated'], required: true }
}, { timestamps: true });
parkingSessionSchema.index({ slotNumber: 1, entryTime: -1 });
parkingSessionSchema.index({ deviceId: 1, entryTime: -1 });
parkingSessionSchema.index(
    { slotNumber: 1 },
    { unique: true, partialFilterExpression: { exitTime: null } }
);
module.exports = mongoose.model('ParkingSession', parkingSessionSchema);