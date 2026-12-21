const mongoose = require('mongoose');
const Device = require('../models/device');
const Command = require('../models/command');
const { publishMessage } = require('../services/mqttService');
const sendCommand = async (req, res) => {
    try {
        const { deviceId, command } = req.body;
        if (
            typeof deviceId !== 'string' ||
            !deviceId.trim() ||
            !['LED_ON', 'LED_OFF'].includes(command)
        ) {
            return res.status(400).json({
                message: 'Les données de la commande sont invalides.'
            });
        }
        const device = await Device.findOne({ deviceId: deviceId.trim() });
        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable.'
            });
        }
        if (
            req.user.role !== 'ADMIN' &&
            !device.authorizedUsers.some(id => id.toString() === req.user.id)
        ) {
            return res.status(403).json({
                message: 'Vous n’êtes pas autorisé à contrôler cet appareil.'
            });
        }
        if (device.status !== 'ONLINE') {
            return res.status(503).json({
                message: 'Impossible d’envoyer la commande : appareil hors ligne.'
            });
        }
        const topic = process.env.MQTT_COMMAND_TOPIC;
        if (!topic) {
            return res.status(500).json({
                message: 'Le topic MQTT des commandes n’est pas configuré.'
            });
        }
        const newCommand = await Command.create({
            deviceId: device.deviceId,
            command,
            userId: req.user.id,
            status: 'PENDING'
        });
        try {
            await publishMessage(topic, {
                commandId: newCommand._id.toString(),
                deviceId: device.deviceId,
                command,
                timestamp: new Date().toISOString()
            });
            newCommand.status = 'SENT';
            await newCommand.save();
            return res.status(200).json({
                message: 'Commande envoyée. En attente de confirmation de l’appareil.',
                command: newCommand
            });
        } catch (mqttError) {
            newCommand.status = 'FAILED';
            newCommand.errorMessage = 'Le broker MQTT est indisponible.';
            await newCommand.save();
            return res.status(503).json({
                message: 'Impossible d’envoyer la commande via MQTT.'
            });
        }
    } catch (error) {
        console.error('Send command error:', error.message);
        return res.status(500).json({
            message: 'Erreur interne du serveur.'
        });
    }
};
const getCommands = async (req, res) => {
    try {
        let filter = {};
        if (req.user.role !== 'ADMIN') {
            const devices = await Device.find({
                authorizedUsers: req.user.id
            }).select('deviceId');
            const deviceIds = devices.map(device => device.deviceId);
            filter = {
                userId: req.user.id,
                deviceId: { $in: deviceIds }
            };
        }
        const commands = await Command.find(filter)
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 })
            .limit(100);
        return res.status(200).json({
            count: commands.length,
            commands
        });
    } catch (error) {
        console.error('Get commands error:', error.message);
        return res.status(500).json({
            message: 'Erreur interne du serveur.'
        });
    }
};
const getCommandById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Identifiant de commande invalide.'
            });
        }
        const command = await Command.findById(req.params.id)
            .populate('userId', 'name email role');
        if (!command) {
            return res.status(404).json({
                message: 'Commande introuvable.'
            });
        }
        if (req.user.role !== 'ADMIN') {
            const device = await Device.findOne({
                deviceId: command.deviceId,
                authorizedUsers: req.user.id
            });
            if (
                !device ||
                command.userId._id.toString() !== req.user.id
            ) {
                return res.status(403).json({
                    message: 'Accès non autorisé à cette commande.'
                });
            }
        }
        return res.status(200).json({ command });
    } catch (error) {
        console.error('Get command error:', error.message);
        return res.status(500).json({
            message: 'Erreur interne du serveur.'
        });
    }
};
module.exports = {
    sendCommand,
    getCommands,
    getCommandById
};