const ParkingSession = require('../models/ParkingSession');
const Device = require('../models/device');
const getSessions = async (req, res) => {
    try {
        const filter = {};
        if (req.user.role !== 'ADMIN') {
            const devices = await Device.find({
                authorizedUsers: req.user.id
            }).select('deviceId');
            const deviceIds = devices.map(device => device.deviceId);
            filter.deviceId = { $in: deviceIds };
        }
        if (req.query.deviceId) {
            if (req.user.role !== 'ADMIN' && !filter.deviceId.$in.includes(req.query.deviceId)) {
                return res.status(403).json({ message: 'Accès non autorisé à cet appareil' });
            }
            filter.deviceId = req.query.deviceId;
        }
        if (req.query.slotNumber) {
            filter.slotNumber = req.query.slotNumber;
        }
        if (req.query.source) {
            if (!['real', 'simulated'].includes(req.query.source)) {
                return res.status(400).json({ message: 'Source invalide' });
            }
            filter.source = req.query.source;
        }
        const sessions = await ParkingSession.find(filter)
            .sort({ entryTime: -1 })
            .limit(500);
        res.json({
            count: sessions.length,
            sessions
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
module.exports = { getSessions };