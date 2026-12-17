const Alert = require('../models/Alert');
const Device = require('../models/device');
const getAlerts = async (req, res) => {
    try {
        let filter = {};
        if (req.user.role !== 'ADMIN') {
            const devices = await Device.find({
                authorizedUsers: req.user.id
            }).select('deviceId');
            const deviceIds = devices.map(device => device.deviceId);
            filter = { deviceId: { $in: deviceIds } };
        }
        const alerts = await Alert.find(filter)
            .sort({ createdAt: -1 })
            .limit(100);
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const markAlertAsRead = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id);
        if (!alert) {
            return res.status(404).json({ message: 'Alert not found' });
        }
        if (req.user.role !== 'ADMIN') {
            const device = await Device.findOne({
                deviceId: alert.deviceId,
                authorizedUsers: req.user.id
            });
            if (!device) {
                return res.status(403).json({ message: 'Access denied' });
            }
        }
        alert.isRead = true;
        await alert.save();
        res.json({ message: 'Alert marked as read', alert });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
module.exports = { getAlerts, markAlertAsRead };