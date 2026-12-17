const Measurement = require('../models/Measurement');

const getMeasurements = async (req, res) => {
    try {
        const { deviceId, slotNumber } = req.query;

        const filter = {};

        if (deviceId) filter.deviceId = deviceId;
        if (slotNumber) filter.slotNumber = slotNumber;

        const measurements = await Measurement.find(filter)
            .sort({ timestamp: -1 })
            .limit(100);

        res.json(measurements);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getMeasurements };