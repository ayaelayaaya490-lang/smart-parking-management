const mongoose = require('mongoose');
const { getMQTTClient } = require('../services/mqttService');
const Measurement = require('../models/Measurement');
const Device = require('../models/device');
const ParkingSlot = require('../models/ParkingSlot');
const Alert = require('../models/Alert');
const Command = require('../models/command');
const Reservation = require('../models/Reservation');
const ParkingSession = require('../models/ParkingSession');
const handleTelemetry = async (payload) => {
    const { deviceId, slotNumber, occupied, source, timestamp } = payload;
    if (
        typeof deviceId !== 'string' ||
        !deviceId.trim() ||
        typeof slotNumber !== 'string' ||
        !slotNumber.trim() ||
        typeof occupied !== 'boolean' ||
        !['real', 'simulated'].includes(source)
    ) {
        console.error('Invalid telemetry received');
        return;
    }
    const measurementDate = timestamp ? new Date(timestamp) : new Date();
    if (Number.isNaN(measurementDate.getTime())) return;
    const device = await Device.findOne({ deviceId });
    if (!device) {
        console.error('Unknown device:', deviceId);
        return;
    }
    const slot = await ParkingSlot.findOne({
        slotNumber,
        device: device._id
    });
    if (!slot) {
        console.error('Parking slot not found:', slotNumber);
        return;
    }
    const previousStatus = slot.status;
    await Measurement.create({
        deviceId,
        slotNumber,
        occupied,
        source,
        timestamp: measurementDate
    });
   const activeSession = await ParkingSession.findOne({
    slotNumber,
    deviceId,
    exitTime: null
});
if (occupied && !activeSession) {
    try {
        await ParkingSession.create({
            deviceId,
            slotNumber,
            entryTime: measurementDate,
            source
        });
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
}
if (!occupied && activeSession) {
    const durationSeconds = Math.max(
        0,
        Math.floor((measurementDate.getTime() - activeSession.entryTime.getTime()) / 1000)
    );
    activeSession.exitTime = measurementDate;
    activeSession.durationSeconds = durationSeconds;
    await activeSession.save();
} 
if (occupied) {
    await Reservation.updateOne(
        {
            slot: slot._id,
            status: 'ACTIVE'
        },
        {
            $set: { status: 'USED' }
        }
    );
}
    device.status = 'ONLINE';
    device.lastSeen = new Date();
    device.offlineAlertSent = false;
    await device.save();
    let newStatus = previousStatus;
    if (previousStatus === 'OUT_OF_SERVICE') {
        newStatus = 'OUT_OF_SERVICE';
    } else if (occupied) {
        newStatus = 'OCCUPIED';
    } else if (previousStatus === 'RESERVED') {
        newStatus = 'RESERVED';
    } else {
        newStatus = 'AVAILABLE';
    }
    if (newStatus !== previousStatus) {
        slot.status = newStatus;
        await slot.save();
        await Alert.create({
            deviceId,
            slotNumber,
            type: 'PARKING_EVENT',
            message: `L'etat de la place ${slotNumber} a change : ${newStatus}.`
        });
    }
};
const handleCommandAcknowledgement = async (payload) => {
    const { commandId, deviceId, status, errorMessage } = payload;
    if (
        !mongoose.Types.ObjectId.isValid(commandId) ||
        typeof deviceId !== 'string' ||
        !['EXECUTED', 'FAILED'].includes(status)
    ) {
        console.error('Invalid command acknowledgement');
        return;
    }
    const command = await Command.findOne({
        _id: commandId,
        deviceId,
        status: 'SENT'
    });
    if (!command) {
        console.error('Command not found or already processed:', commandId);
        return;
    }
    command.status = status;
    if (status === 'EXECUTED') {
        command.executedAt = new Date();
        command.errorMessage = null;
    } else {
        command.errorMessage = errorMessage || 'Echec de l execution de la commande.';
    }
    await command.save();
};
const handleDeviceStatus = async (payload) => {
    const { deviceId, status } = payload;
    if (
        typeof deviceId !== 'string' ||
        !['ONLINE', 'OFFLINE'].includes(status)
    ) return;
    const device = await Device.findOne({ deviceId });
    if (!device) return;
    const wasOfflineAlertSent = device.offlineAlertSent;
    device.status = status;
    if (status === 'ONLINE') {
        device.lastSeen = new Date();
        device.offlineAlertSent = false;
    }
    await device.save();
    if (status === 'OFFLINE' && !wasOfflineAlertSent) {
        await Alert.create({
            deviceId,
            slotNumber: 'N/A',
            type: 'DEVICE_OFFLINE',
            message: `L'appareil ${deviceId} est hors ligne.`
        });
        device.offlineAlertSent = true;
        await device.save();
    }
};
const startMQTTHandler = () => {
    const client = getMQTTClient();
    if (!client || !client.connected) {
        console.error('MQTT client is not connected');
        return;
    }
    const telemetryTopic = process.env.MQTT_TELEMETRY_TOPIC;
    const ackTopic = process.env.MQTT_ACK_TOPIC;
    const statusTopic = process.env.MQTT_STATUS_TOPIC;
    const topics = [telemetryTopic, ackTopic, statusTopic].filter(Boolean);
    if (topics.length === 0) {
        console.error('No MQTT topics configured');
        return;
    }
    client.subscribe(topics, { qos: 1 }, error => {
        if (error) {
            console.error('MQTT subscription error:', error.message);
        } else {
            console.log('Subscribed to MQTT topics:', topics.join(', '));
        }
    });
    client.on('message', async (topic, message) => {
        try {
            const payload = JSON.parse(message.toString());
            if (topic === telemetryTopic) {
                await handleTelemetry(payload);
            } else if (topic === ackTopic) {
                await handleCommandAcknowledgement(payload);
            } else if (topic === statusTopic) {
                await handleDeviceStatus(payload);
            }
        } catch (error) {
            console.error('MQTT message processing error:', error.message);
        }
    });
};
module.exports = startMQTTHandler;