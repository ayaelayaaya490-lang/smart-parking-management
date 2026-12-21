const Device = require('../models/device');
const Alert = require('../models/Alert');
const Threshold = require('../models/Threshold');
let monitorInterval = null;
const getOfflineTimeout = async () => {
    const threshold = await Threshold.findOne({
        name: 'OFFLINE_TIMEOUT_SECONDS'
    });
    return threshold ? threshold.value : 60;
};
const checkOfflineDevices = async () => {
    try {
        const timeoutSeconds = await getOfflineTimeout();
        const cutoff = new Date(Date.now() - timeoutSeconds * 1000);
        const devices = await Device.find({
            status: 'ONLINE',
            $or: [
                { lastSeen: { $lte: cutoff } },
                { lastSeen: null, createdAt: { $lte: cutoff } }
            ]
        });
        for (const device of devices) {
            device.status = 'OFFLINE';
            device.offlineAlertSent = true;
            await device.save();
            await Alert.create({
                deviceId: device.deviceId,
                slotNumber: 'N/A',
                type: 'DEVICE_OFFLINE',
                message: `L'appareil ${device.deviceId} est hors ligne.`
            });
        }
    } catch (error) {
        console.error('Offline monitor error:', error.message);
    }
};
const startOfflineMonitor = () => {
    if (monitorInterval) return;
    checkOfflineDevices();
    monitorInterval = setInterval(checkOfflineDevices, 15000);
    console.log('Offline monitor started successfully');
};
module.exports = {
    startOfflineMonitor,
    checkOfflineDevices
};