const mongoose = require('mongoose');
const parkingSlotSchema = new mongoose.Schema({
    slotNumber: { type: String, required: true, unique: true },
    location: { type: String, required: true },
    status: {
        type: String,
        enum: ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'OUT_OF_SERVICE'],
        default: 'AVAILABLE'
    },
    device: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Device',
        default: null
    }
}, { timestamps: true });
module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);