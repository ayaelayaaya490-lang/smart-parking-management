const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const ParkingSlot = require('../models/ParkingSlot');
const Device = require('../models/device');

const getReservations = async (req, res) => {
    try {
        const filter = req.user.role === 'ADMIN'
            ? {}
            : { user: req.user.id };

        const reservations = await Reservation.find(filter)
            .populate('slot', 'slotNumber location status')
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        res.json({ reservations });
    } catch (error) {
        console.error('Get reservations error:', error.message);
        res.status(500).json({
            message: 'Impossible de charger les réservations.'
        });
    }
};

const createReservation = async (req, res) => {
    let reservedSlot = null;

    try {
        const { slotId } = req.body;

        if (!mongoose.isValidObjectId(slotId)) {
            return res.status(400).json({
                message: 'Identifiant de place invalide.'
            });
        }

        const slot = await ParkingSlot.findById(slotId);

        if (!slot) {
            return res.status(404).json({
                message: 'Place introuvable.'
            });
        }

        if (!slot.device) {
            return res.status(400).json({
                message: 'Cette place ne possède aucun appareil associé.'
            });
        }

        if (req.user.role !== 'ADMIN') {
            const authorizedDevice = await Device.findOne({
                _id: slot.device,
                authorizedUsers: req.user.id
            });

            if (!authorizedDevice) {
                return res.status(403).json({
                    message: 'Vous ne pouvez pas réserver cette place.'
                });
            }
        }

        reservedSlot = await ParkingSlot.findOneAndUpdate(
            {
                _id: slotId,
                status: 'AVAILABLE'
            },
            {
                $set: { status: 'RESERVED' }
            },
            { new: true }
        );

        if (!reservedSlot) {
            return res.status(409).json({
                message: 'Cette place n’est plus disponible.'
            });
        }

        const reservation = await Reservation.create({
            slot: reservedSlot._id,
            user: req.user.id,
            slotNumber: reservedSlot.slotNumber,
            status: 'ACTIVE'
        });

        const populatedReservation = await Reservation.findById(reservation._id)
            .populate('slot', 'slotNumber location status')
            .populate('user', 'name email');

        res.status(201).json({
            message: 'Réservation créée avec succès.',
            reservation: populatedReservation
        });
    } catch (error) {
        if (reservedSlot) {
            await ParkingSlot.updateOne(
                {
                    _id: reservedSlot._id,
                    status: 'RESERVED'
                },
                {
                    $set: { status: 'AVAILABLE' }
                }
            );
        }

        console.error('Create reservation error:', error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Cette place possède déjà une réservation active.'
            });
        }

        res.status(500).json({
            message: 'Impossible de créer la réservation.'
        });
    }
};

const cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant de réservation invalide.'
            });
        }

        const filter = {
            _id: id,
            status: 'ACTIVE'
        };

        if (req.user.role !== 'ADMIN') {
            filter.user = req.user.id;
        }

        const reservation = await Reservation.findOneAndUpdate(
            filter,
            { $set: { status: 'CANCELLED' } },
            { new: true }
        );

        if (!reservation) {
            return res.status(404).json({
                message: 'Réservation active introuvable ou vous ne possédez pas cette réservation.'
            });
        }

        await ParkingSlot.updateOne(
            {
                _id: reservation.slot,
                status: 'RESERVED'
            },
            {
                $set: { status: 'AVAILABLE' }
            }
        );

        res.json({
            message: 'Réservation annulée avec succès.',
            reservation
        });
    } catch (error) {
        console.error('Cancel reservation error:', error.message);
        res.status(500).json({
            message: 'Impossible d’annuler la réservation.'
        });
    }
};

module.exports = {
    getReservations,
    createReservation,
    cancelReservation
};