const Device = require('../models/device');
const User = require('../models/user');
const getDevices = async (req, res) => {
    try {
        const filter = req.user.role === 'ADMIN'
            ? {}
            : { authorizedUsers: req.user.id };
        const devices = await Device.find(filter).populate('authorizedUsers', 'name email');
        res.json(devices);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const createDevice = async (req, res) => {
    try {
        const { deviceId, name, team } = req.body;
        if (!deviceId || !name || !team) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const existingDevice = await Device.findOne({ deviceId });
        if (existingDevice) {
            return res.status(409).json({ message: 'Device already exists' });
        }
        const device = await Device.create({ deviceId, name, team });
        res.status(201).json(device);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const deleteDevice = async (req, res) => {
    try {
        const device = await Device.findByIdAndDelete(req.params.id);
        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }
        res.json({ message: 'Device deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const assignUserToDevice = async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ message: 'User ID is required' });
        }
        const user = await User.findOne({ _id: userId, role: 'USER' });
        if (!user) {
            return res.status(404).json({ message: 'USER not found' });
        }
        const device = await Device.findById(req.params.id);
        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }
        if (!device.authorizedUsers.some(id => id.toString() === userId)) {
            device.authorizedUsers.push(userId);
            await device.save();
        }
        res.json({ message: 'User assigned successfully', device });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
module.exports = { getDevices, createDevice, deleteDevice, assignUserToDevice };