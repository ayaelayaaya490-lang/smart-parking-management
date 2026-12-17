const mqtt = require('mqtt');
let mqttClient;
const connectMQTT = () => {
    if (mqttClient) return mqttClient;
    mqttClient = mqtt.connect(process.env.MQTT_URL, {
        username: process.env.MQTT_USERNAME || undefined,
        password: process.env.MQTT_PASSWORD || undefined,
        reconnectPeriod: 5000,
        connectTimeout: 10000
    });
    mqttClient.on('connect', () => {
        console.log('MQTT connected successfully');
    });
    mqttClient.on('error', (error) => {
        console.error('MQTT error:', error.message);
    });
    mqttClient.on('reconnect', () => {
        console.log('Reconnecting to MQTT broker...');
    });
    return mqttClient;
};
const publishMessage = (topic, message) => {
    return new Promise((resolve, reject) => {
        if (!mqttClient || !mqttClient.connected) {
            return reject(new Error('MQTT broker is not connected'));
        }
        mqttClient.publish(topic, JSON.stringify(message), { qos: 1 }, (error) => {
            if (error) return reject(error);
            resolve();
        });
    });
};
const getMQTTClient = () => mqttClient;
module.exports = { connectMQTT, publishMessage, getMQTTClient };