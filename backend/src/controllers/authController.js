const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Tous les champs sont obligatoires'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        if (!/^[a-zA-Z0-9._%+-]+@etu\.uae\.ac\.ma$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Seules les adresses e-mail institutionnelles sont autorisées'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Le mot de passe doit contenir au moins 8 caractères'
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Cette adresse e-mail existe déjà'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'USER'
        });

        res.status(201).json({
            message: 'Utilisateur inscrit avec succès',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Erreur lors de l’inscription :', error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'L’adresse e-mail et le mot de passe sont obligatoires'
            });
        }

        const user = await User.findOne({
        email: email.toLowerCase().trim(),
        isActive: true
        }).select('+password');
        if (!user) {
            return res.status(401).json({
                message: 'Adresse e-mail ou mot de passe invalide'
            });
        }
    const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: 'Adresse e-mail ou mot de passe invalide'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            message: 'Connexion réussie',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Erreur lors de la connexion :', error.message);
        res.status(500).json({
            message: 'Erreur du serveur'
        });
    }
};

module.exports = { register, login };