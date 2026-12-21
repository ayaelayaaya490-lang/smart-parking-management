const ParkingSlot = require('../models/ParkingSlot');
const Device = require('../models/device');
const mongoose = require('mongoose');
const validStatuses = [
    'AVAILABLE',
    'OCCUPIED',
    'RESERVED',
    'OUT_OF_SERVICE'
];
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
        const slots = await ParkingSlot.find(filter)
            .populate('device', 'deviceId name status');
        res.json(slots);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};
const createSlot = async (req, res) => {
    try {
        const { slotNumber, location, device } = req.body;
        if (
            typeof slotNumber !== 'string' ||
            !slotNumber.trim() ||
            typeof location !== 'string' ||
            !location.trim()
        ) {
            return res.status(400).json({
                message: 'Le numéro et l’emplacement sont obligatoires'
            });
        }

        if (device && !mongoose.isValidObjectId(device)) {
            return res.status(400).json({
                message: 'Identifiant de l’appareil invalide'
            });
        }

        if (device) {
            const existingDevice = await Device.findById(device);

            if (!existingDevice) {
                return res.status(404).json({
                    message: 'Appareil introuvable'
                });
            }
        }

        const existingSlot = await ParkingSlot.findOne({
            slotNumber: slotNumber.trim()
        });

        if (existingSlot) {
            return res.status(409).json({
                message: 'Cet emplacement existe déjà'
            });
        }

        const slot = await ParkingSlot.create({
            slotNumber: slotNumber.trim(),
            location: location.trim(),
            device: device || null
        });

        res.status(201).json({
            message: 'Emplacement créé avec succès',
            slot
        });
    } catch (error) {
        console.error(error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Cet emplacement existe déjà'
            });
        }

        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const updateSlot = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de l’emplacement invalide'
            });
        }

        const updates = {};
        const { slotNumber, location, status, device } = req.body;

        if (slotNumber !== undefined) {
            if (
                typeof slotNumber !== 'string' ||
                !slotNumber.trim()
            ) {
                return res.status(400).json({
                    message: 'Numéro de place invalide'
                });
            }

            updates.slotNumber = slotNumber.trim();
        }

        if (location !== undefined) {
            if (
                typeof location !== 'string' ||
                !location.trim()
            ) {
                return res.status(400).json({
                    message: 'Emplacement invalide'
                });
            }

            updates.location = location.trim();
        }

        if (status !== undefined) {
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    message: 'Statut invalide'
                });
            }

            updates.status = status;
        }

        if (Object.prototype.hasOwnProperty.call(req.body, 'device')) {
            if (device === null || device === '') {
                updates.device = null;
            } else {
                if (!mongoose.isValidObjectId(device)) {
                    return res.status(400).json({
                        message: 'Identifiant de l’appareil invalide'
                    });
                }

                const existingDevice = await Device.findById(device);

                if (!existingDevice) {
                    return res.status(404).json({
                        message: 'Appareil introuvable'
                    });
                }

                updates.device = device;
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'Aucune donnée valide à modifier'
            });
        }

        if (updates.slotNumber) {
            const duplicate = await ParkingSlot.findOne({
                slotNumber: updates.slotNumber,
                _id: { $ne: id }
            });

            if (duplicate) {
                return res.status(409).json({
                    message: 'Ce numéro de place existe déjà'
                });
            }
        }

        const slot = await ParkingSlot.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).populate('device', 'deviceId name status');

        if (!slot) {
            return res.status(404).json({
                message: 'Emplacement introuvable'
            });
        }

        res.json({
            message: 'Emplacement modifié avec succès',
            slot
        });
    } catch (error) {
        console.error(error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Ce numéro de place existe déjà'
            });
        }

        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const deleteSlot = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Identifiant de l’emplacement invalide'
            });
        }

        const slot = await ParkingSlot.findByIdAndDelete(req.params.id);

        if (!slot) {
            return res.status(404).json({
                message: 'Emplacement introuvable'
            });
        }

        res.json({
            message: 'Emplacement supprimé avec succès'
        });
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

module.exports = {
    getAllSlots,
    createSlot,
    updateSlot,
    deleteSlot
};