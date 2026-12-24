const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    slot: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ParkingSlot',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    slotNumber: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['ACTIVE', 'CANCELLED', 'USED'],
        default: 'ACTIVE'
    }
}, { timestamps: true });

reservationSchema.index(
    { slot: 1 },
    {
        unique: true,
        partialFilterExpression: { status: 'ACTIVE' }
    }
);

reservationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Reservation', reservationSchema);