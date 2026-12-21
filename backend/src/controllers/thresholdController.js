const Threshold = require('../models/Threshold');
const getThresholds = async (req, res) => {
    try {
        const thresholds = await Threshold.find()
            .populate('updatedBy', 'name email')
            .sort({ name: 1 });
        return res.status(200).json(thresholds);
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
const createThreshold = async (req, res) => {
    try {
        const { name, value, unit, description } = req.body;
        if (!name || typeof value !== 'number' || !unit || value < 1) {
            return res.status(400).json({ message: 'Données de seuil invalides.' });
        }
        const threshold = await Threshold.create({
            name,
            value,
            unit,
            description,
            updatedBy: req.user.id
        });
        return res.status(201).json({
            message: 'Seuil créé avec succès.',
            threshold
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Ce seuil existe déjà.' });
        }
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
const updateThreshold = async (req, res) => {
    try {
        const { value, unit, description } = req.body;
        if (value !== undefined && (typeof value !== 'number' || value < 1)) {
            return res.status(400).json({ message: 'Valeur du seuil invalide.' });
        }
        const threshold = await Threshold.findById(req.params.id);
        if (!threshold) {
            return res.status(404).json({ message: 'Seuil introuvable.' });
        }
        if (value !== undefined) threshold.value = value;
        if (unit !== undefined) threshold.unit = unit;
        if (description !== undefined) threshold.description = description;
        threshold.updatedBy = req.user.id;
        await threshold.save();
        return res.status(200).json({
            message: 'Seuil modifié avec succès.',
            threshold
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
const deleteThreshold = async (req, res) => {
    try {
        const threshold = await Threshold.findByIdAndDelete(req.params.id);
        if (!threshold) {
            return res.status(404).json({ message: 'Seuil introuvable.' });
        }
        return res.status(200).json({ message: 'Seuil supprimé avec succès.' });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
module.exports = {
    getThresholds,
    createThreshold,
    updateThreshold,
    deleteThreshold
};