const path = require('path');
require('../backend/node_modules/dotenv').config({
    path: path.join(__dirname, '../backend/.env')
});
const mongoose = require('../backend/node_modules/mongoose');
const bcrypt = require('../backend/node_modules/bcryptjs');
const User = require('../backend/src/models/user');
const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const existingAdmin = await User.findOne({ role: 'ADMIN' });
        if (existingAdmin) {
            console.log('Admin already exists');
            return;
        }
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;
        if (!name || !email || !password || password.length < 8) {
            throw new Error('Set valid ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'ADMIN'
        });
        console.log('Admin created successfully');
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
};
createAdmin();