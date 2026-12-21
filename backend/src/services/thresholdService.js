const Threshold = require('../models/Threshold');
const initializeThresholds = async () => {
    try {
        await Threshold.updateOne(
            { name: 'OFFLINE_TIMEOUT_SECONDS' },
            {
                $setOnInsert: {
                    name: 'OFFLINE_TIMEOUT_SECONDS',
                    value: 60,
                    unit: 'seconds',
                    description: 'Durée avant de considérer un appareil comme hors ligne.'
                }
            },
            { upsert: true }
        );
        console.log('Default thresholds initialized');
    } catch (error) {
        console.error('Threshold initialization error:', error.message);
    }
};
module.exports = initializeThresholds;