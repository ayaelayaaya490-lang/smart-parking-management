require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const parkingRoutes = require('./src/routes/parkingRoutes');
const measurementRoutes = require('./src/routes/measurementRoutes');
const userRoutes = require('./src/routes/userRoutes');
const deviceRoutes = require('./src/routes/deviceRoutes');
const commandRoutes = require('./src/routes/commandRoutes');
const alertRoutes = require('./src/routes/alertRoutes');
const auditLogRoutes = require('./src/routes/auditLogRoutes');
const thresholdRoutes = require('./src/routes/thresholdRoutes');
const statisticsRoutes = require('./src/routes/statisticsRoutes');
const initializeThresholds = require('./src/services/thresholdService');
const sessionRoutes = require('./src/routes/sessionRoutes');
const reservationRoutes = require('./src/routes/reservationRoutes');
const { startOfflineMonitor } = require('./src/services/offlineMonitor');

const { connectMQTT } = require('./src/services/mqttService');
const startMQTTHandler = require('./src/mqtt/mqttHandler');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/users', userRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/commands', commandRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/thresholds', thresholdRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/statistics', statisticsRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'Smart Parking API is running'
    });
});

const startServer = async () => {
    try {
        await connectDB();
        await initializeThresholds();
        await connectMQTT();
        startMQTTHandler();
        startOfflineMonitor();
        app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    } catch (error) {
        console.error('Server startup error:', error.message);
        process.exit(1);
    }
};
startServer();