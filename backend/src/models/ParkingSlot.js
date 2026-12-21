const mongoose = require('mongoose');
const parkingSlotSchema = new mongoose.Schema({
    slotNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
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
parkingSlotSchema.index({ status: 1, device: 1 });
module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);