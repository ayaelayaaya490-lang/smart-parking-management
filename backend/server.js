require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const parkingRoutes = require('./src/routes/parkingRoutes');
const measurementRoutes = require('./src/routes/measurementRoutes');
const userRoutes = require('./src/routes/userRoutes');
const deviceRoutes = require('./src/routes/deviceRoutes');
const commandRoutes = require('./src/routes/commandRoutes');
const { connectMQTT } = require('./src/services/mqttService');
const startMQTTHandler = require('./src/mqtt/mqttHandler');
const alertRoutes = require('./src/routes/alertRoutes');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/users', userRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/commands', commandRoutes);
app.use('/api/alerts', alertRoutes);
app.get('/', (req, res) => {
    res.json({
        message: 'Smart Parking API is running'
    });
});
const startServer = async () => {
    await connectDB();
    connectMQTT();
    startMQTTHandler();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};
startServer();
