const mongoose = require('mongoose');
const deviceSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    team: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['ONLINE', 'OFFLINE'],
        default: 'OFFLINE'
    },
    lastSeen: {
        type: Date,
        default: null
    },
    offlineAlertSent: {
        type: Boolean,
        default: false
    },
    authorizedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, { timestamps: true });
deviceSchema.index({ status: 1, lastSeen: 1 });
module.exports = mongoose.model('Device', deviceSchema);