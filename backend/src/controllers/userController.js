const User = require('../models/user');
const mongoose = require('mongoose');
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
const getUserById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Identifiant utilisateur invalide' });
        }
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json(user);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Identifiant utilisateur invalide' });
        }
        const { name, email, role, isActive } = req.body;
        const updates = {};
        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({ message: 'Nom invalide' });
            }
            updates.name = name.trim();
        }
        if (email !== undefined) {
            if (typeof email !== 'string') {
                return res.status(400).json({ message: 'Adresse e-mail invalide' });
            }
            const normalizedEmail = email.toLowerCase().trim();
            if (!/^[a-zA-Z0-9._%+-]+@etu\.uae\.ac\.ma$/.test(normalizedEmail)) {
                return res.status(400).json({ message: 'Adresse e-mail institutionnelle invalide' });
            }
            updates.email = normalizedEmail;
        }
        if (role !== undefined) {
            if (!['ADMIN', 'USER'].includes(role)) {
                return res.status(400).json({ message: 'Rôle invalide' });
            }
            updates.role = role;
        }
        if (isActive !== undefined) {
            if (typeof isActive !== 'boolean') {
                return res.status(400).json({ message: 'État du compte invalide' });
            }
            updates.isActive = isActive;
        }
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: 'Aucune donnée valide à modifier' });
        }
        if (id === req.user.id && updates.role === 'USER') {
            return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre rôle administrateur' });
        }
        if (id === req.user.id && updates.isActive === false) {
            return res.status(400).json({ message: 'Vous ne pouvez pas désactiver votre propre compte' });
        }
        if (updates.email) {
            const existingUser = await User.findOne({ email: updates.email, _id: { $ne: id } });
            if (existingUser) {
                return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée' });
            }
        }
        const user = await User.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json({ message: 'Utilisateur modifié avec succès', user });
    } catch (error) {
        console.error(error.message);
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée' });
        }
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Identifiant utilisateur invalide' });
        }
        if (id === req.user.id) {
            return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
        }
        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        await require('../models/device').updateMany(
            { authorizedUsers: user._id },
            { $pull: { authorizedUsers: user._id } }
        );
        res.json({ message: 'Utilisateur supprimé avec succès' });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Erreur du serveur' });
    }
};
module.exports = { getUsers, getUserById, updateUser, deleteUser };