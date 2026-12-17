const { getMQTTClient } = require('../services/mqttService');
const Measurement = require('../models/Measurement');
const Device = require('../models/device');
const ParkingSlot = require('../models/ParkingSlot');
const startMQTTHandler = () => {
    const client = getMQTTClient();
    const topic = process.env.MQTT_TELEMETRY_TOPIC;
    if (!client || !topic) {
        console.error('MQTT client or telemetry topic is missing');
        return;
    }
    client.subscribe(topic, { qos: 1 }, (error) => {
        if (error) console.error('MQTT subscription error:', error.message);
        else console.log('Subscribed to telemetry topic:', topic);
    });
    client.on('message', async (receivedTopic, payload) => {
        if (receivedTopic !== topic) return;
        try {
            const data = JSON.parse(payload.toString());
            const { deviceId, slotNumber, occupied, source, timestamp } = data;
            if (!deviceId || !slotNumber || typeof occupied !== 'boolean' || !['real', 'simulated'].includes(source)) {
                console.error('Invalid telemetry data');
                return;
            }
            const measurementDate = timestamp ? new Date(timestamp) : new Date();
            if (Number.isNaN(measurementDate.getTime())) {
                console.error('Invalid measurement timestamp');
                return;
            }
            const device = await Device.findOneAndUpdate(
                { deviceId },
                { status: 'ONLINE', lastSeen: new Date() },
                { new: true }
            );
            if (!device) {
                console.error('Unknown device:', deviceId);
                return;
            }
            await Measurement.create({
                deviceId,
                slotNumber,
                occupied,
                source,
                timestamp: measurementDate
            });
            await ParkingSlot.findOneAndUpdate(
                { slotNumber },
                { status: occupied ? 'OCCUPIED' : 'AVAILABLE' }
            );
            console.log('Measurement saved:', deviceId, slotNumber, source);
        } catch (error) {
            console.error('MQTT message error:', error.message);
        }
    });
};
module.exports = startMQTTHandler;