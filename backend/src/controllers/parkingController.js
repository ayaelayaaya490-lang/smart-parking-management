const ParkingSlot = require('../models/ParkingSlot');
const Device = require('../models/device');
const mongoose = require('mongoose');
const getAllSlots = async (req, res) => {
    try {
        let filter = {};
        if (req.user.role !== 'ADMIN') {
            const devices = await Device.find({
                authorizedUsers: req.user.id
            }).select('_id');
            const deviceIds = devices.map(device => device._id);
            filter = { device: { $in: deviceIds } };
        }
        const slots = await ParkingSlot.find(filter).populate('device');
        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const createSlot = async (req, res) => {
    try {
        const { slotNumber, location, device } = req.body;
        if (!slotNumber || !location) {
            return res.status(400).json({ message: 'Slot number and location are required' });
        }
        if (device && !mongoose.isValidObjectId(device)) {
            return res.status(400).json({ message: 'Invalid device ID' });
        }
        if (device) {
            const existingDevice = await Device.findById(device);
            if (!existingDevice) {
                return res.status(404).json({ message: 'Device not found' });
            }
        }
        const existingSlot = await ParkingSlot.findOne({ slotNumber });
        if (existingSlot) {
            return res.status(409).json({ message: 'Parking slot already exists' });
        }
        const slot = await ParkingSlot.create({
            slotNumber,
            location,
            device: device || null
        });
        res.status(201).json(slot);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const deleteSlot = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid slot ID' });
        }
        const slot = await ParkingSlot.findByIdAndDelete(req.params.id);
        if (!slot) {
            return res.status(404).json({ message: 'Parking slot not found' });
        }
        res.json({ message: 'Parking slot deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
module.exports = { getAllSlots, createSlot, deleteSlot };