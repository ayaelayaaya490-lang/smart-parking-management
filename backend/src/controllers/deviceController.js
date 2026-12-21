const Device = require('../models/device');
const User = require('../models/user');
const mongoose = require('mongoose');
const getDevices = async (req, res) => {
    try {
        const filter = req.user.role === 'ADMIN'
            ? {}
            : { authorizedUsers: req.user.id };
        const devices = await Device.find(filter)
            .populate('authorizedUsers', 'name email');
        res.json(devices);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};
const createDevice = async (req, res) => {
    try {
        const { deviceId, name, team } = req.body;
        if (
            typeof deviceId !== 'string' || !deviceId.trim() ||
            typeof name !== 'string' || !name.trim() ||
            typeof team !== 'string' || !team.trim()
        ) {
            return res.status(400).json({
                message: 'Tous les champs sont obligatoires'
            });
        }
        const normalizedDeviceId = deviceId.trim();
        const existingDevice = await Device.findOne({
            deviceId: normalizedDeviceId
        });
        if (existingDevice) {
            return res.status(409).json({
                message: 'Cet appareil existe déjà'
            });
        }

        const device = await Device.create({
            deviceId: normalizedDeviceId,
            name: name.trim(),
            team: team.trim(),
            status: 'OFFLINE'
        });

        res.status(201).json({
            message: 'Appareil créé avec succès',
            device
        });
    } catch (error) {
        console.error(error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Cet appareil existe déjà'
            });
        }

        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const updateDevice = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de l’appareil invalide'
            });
        }

        const { deviceId, name, team } = req.body;
        const updates = {};

        if (deviceId !== undefined) {
            if (typeof deviceId !== 'string' || !deviceId.trim()) {
                return res.status(400).json({
                    message: 'Identifiant de l’appareil invalide'
                });
            }
            updates.deviceId = deviceId.trim();
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({
                    message: 'Nom de l’appareil invalide'
                });
            }
            updates.name = name.trim();
        }

        if (team !== undefined) {
            if (typeof team !== 'string' || !team.trim()) {
                return res.status(400).json({
                    message: 'Équipe invalide'
                });
            }
            updates.team = team.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'Aucune donnée à modifier'
            });
        }

        const device = await Device.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        ).populate('authorizedUsers', 'name email');

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable'
            });
        }

        res.json({
            message: 'Appareil modifié avec succès',
            device
        });
    } catch (error) {
        console.error(error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Cet identifiant existe déjà'
            });
        }

        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const deleteDevice = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de l’appareil invalide'
            });
        }

        const device = await Device.findByIdAndDelete(id);

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable'
            });
        }

        await require('../models/ParkingSlot').updateMany(
            { device: device._id },
            { $set: { device: null } }
        );

        res.json({
            message: 'Appareil supprimé avec succès'
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const assignUserToDevice = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de l’appareil invalide'
            });
        }

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                message: 'Identifiant de l’utilisateur invalide'
            });
        }

        const user = await User.findOne({
            _id: userId,
            role: 'USER',
            isActive: true
        });

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur introuvable ou inactif'
            });
        }

        const device = await Device.findById(id);

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable'
            });
        }

        if (!device.authorizedUsers.some(
            userRef => userRef.toString() === userId
        )) {
            device.authorizedUsers.push(userId);
            await device.save();
        }

        res.json({
            message: 'Utilisateur associé à l’appareil avec succès',
            device
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const removeUserFromDevice = async (req, res) => {
    try {
        const { id, userId } = req.params;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(userId)
        ) {
            return res.status(400).json({
                message: 'Identifiant invalide'
            });
        }

        const device = await Device.findById(id);

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable'
            });
        }

        device.authorizedUsers = device.authorizedUsers.filter(
            userRef => userRef.toString() !== userId
        );

        await device.save();

        res.json({
            message: 'Autorisation de l’utilisateur supprimée',
            device
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

module.exports = {
    getDevices,
    createDevice,
    updateDevice,
    deleteDevice,
    assignUserToDevice,
    removeUserFromDevice
};