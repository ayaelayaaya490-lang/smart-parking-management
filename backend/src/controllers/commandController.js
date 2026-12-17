const Device = require('../models/device');
const Command = require('../models/command');
const { publishMessage } = require('../services/mqttService');
const sendCommand = async (req, res) => {
    try {
        const { deviceId, command } = req.body;
        if (!deviceId || !['LED_ON', 'LED_OFF'].includes(command)) {
            return res.status(400).json({ message: 'Invalid command data' });
        }
        const device = await Device.findOne({ deviceId });
        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }
        if (
            req.user.role !== 'ADMIN' &&
            !device.authorizedUsers.some(id => id.toString() === req.user.id)
        ) {
            return res.status(403).json({ message: 'You are not authorized to control this device' });
        }
        const newCommand = await Command.create({
            deviceId,
            command,
            userId: req.user.id,
            status: 'PENDING'
        });
        try {
            await publishMessage(process.env.MQTT_COMMAND_TOPIC, {
                deviceId,
                command,
                timestamp: new Date().toISOString()
            });
            newCommand.status = 'SENT';
            await newCommand.save();
            res.status(200).json({
                message: 'Command sent successfully',
                command: newCommand
            });
        } catch (mqttError) {
            newCommand.status = 'FAILED';
            await newCommand.save();
            res.status(503).json({ message: 'MQTT service unavailable' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
module.exports = { sendCommand };