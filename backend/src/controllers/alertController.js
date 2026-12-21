const Alert = require('../models/Alert');
const Device = require('../models/device');
const mongoose = require('mongoose');
const getAlerts = async (req, res) => {
    try {
        const filter = {};
        if (req.user.role !== 'ADMIN') {
            const devices = await Device.find({
                authorizedUsers: req.user.id
            }).select('deviceId');
            const deviceIds = devices.map(device => device.deviceId);
            filter.deviceId = { $in: deviceIds };
        }
        if (req.query.type) {
            if (!['DEVICE_OFFLINE', 'PARKING_EVENT', 'SYSTEM'].includes(req.query.type)) {
                return res.status(400).json({
                    message: 'Type de notification invalide'
                });
            }
            filter.type = req.query.type;
        }
        if (req.query.isRead !== undefined) {
            if (!['true', 'false'].includes(req.query.isRead)) {
                return res.status(400).json({
                    message: 'État de lecture invalide'
                });
            }
            filter.isRead = req.query.isRead === 'true';
        }
        const alerts = await Alert.find(filter)
            .sort({ createdAt: -1 })
            .limit(100);
        res.status(200).json({
            count: alerts.length,
            alerts
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des alertes :', error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};
const markAlertAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de notification invalide'
            });
        }
        const alert = await Alert.findById(id);
        if (!alert) {
            return res.status(404).json({
                message: 'Notification introuvable'
            });
        }
        if (req.user.role !== 'ADMIN') {
            const device = await Device.findOne({
                deviceId: alert.deviceId,
                authorizedUsers: req.user.id
            });
            if (!device) {
                return res.status(403).json({
                    message: 'Accès non autorisé à cette notification'
                });
            }
        }
        alert.isRead = true;
        await alert.save();
        res.json({
            message: 'Notification marquée comme lue',
            alert
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la notification :', error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};
const deleteAlert = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de notification invalide'
            });
        }
        const alert = await Alert.findById(id);
        if (!alert) {
            return res.status(404).json({
                message: 'Notification introuvable'
            });
        }
        if (req.user.role !== 'ADMIN') {
            const device = await Device.findOne({
                deviceId: alert.deviceId,
                authorizedUsers: req.user.id
            });
            if (!device) {
                return res.status(403).json({
                    message: 'Accès non autorisé à cette notification'
                });
            }
        }
        await alert.deleteOne();
        res.json({
            message: 'Notification supprimée avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression de la notification :', error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};
module.exports = {
    getAlerts,
    markAlertAsRead,
    deleteAlert
};