const Measurement = require('../models/Measurement');
const Device = require('../models/device');
const mongoose = require('mongoose');
const getMeasurements = async (req, res) => {
    try {
        const filter = {};
        if (req.user.role !== 'ADMIN') {
            const devices = await Device.find({ authorizedUsers: req.user.id }).select('deviceId');
            const deviceIds = devices.map(device => device.deviceId);
            filter.deviceId = { $in: deviceIds };
        }
        if (req.query.deviceId) {
            if (typeof req.query.deviceId !== 'string') {
                return res.status(400).json({ message: 'Identifiant de l’appareil invalide' });
            }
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
                return res.status(400).json({ message: 'Source de mesure invalide' });
            }
            filter.source = req.query.source;
        }
        if (req.query.startDate || req.query.endDate) {
            filter.timestamp = {};
            if (req.query.startDate) {
                const startDate = new Date(req.query.startDate);
                if (Number.isNaN(startDate.getTime())) {
                    return res.status(400).json({ message: 'Date de début invalide' });
                }
                filter.timestamp.$gte = startDate;
            }
            if (req.query.endDate) {
                const endDate = new Date(req.query.endDate);
                if (Number.isNaN(endDate.getTime())) {
                    return res.status(400).json({ message: 'Date de fin invalide' });
                }
                filter.timestamp.$lte = endDate;
            }
            if (filter.timestamp.$gte && filter.timestamp.$lte && filter.timestamp.$gte > filter.timestamp.$lte) {
                return res.status(400).json({ message: 'La date de début doit précéder la date de fin' });
            }
        }
        const measurements = await Measurement.find(filter).sort({ timestamp: -1 }).limit(500);
        res.json({
            count: measurements.length,
            measurements
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
const getMeasurementById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Identifiant de mesure invalide' });
        }
        const measurement = await Measurement.findById(id);
        if (!measurement) {
            return res.status(404).json({ message: 'Mesure introuvable' });
        }
        if (req.user.role !== 'ADMIN') {
            const device = await Device.findOne({
                deviceId: measurement.deviceId,
                authorizedUsers: req.user.id
            });
            if (!device) {
                return res.status(403).json({ message: 'Accès non autorisé à cette mesure' });
            }
        }
        res.json(measurement);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
module.exports = { getMeasurements, getMeasurementById };