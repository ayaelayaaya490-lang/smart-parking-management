const mqtt = require('mqtt');
let mqttClient;
let connectionPromise;
const connectMQTT = () => {
    if (mqttClient?.connected) return Promise.resolve(mqttClient);
    if (connectionPromise) return connectionPromise;
    if (!process.env.MQTT_URL) {
        return Promise.reject(new Error('MQTT_URL est manquant dans le fichier .env'));
    }
    mqttClient = mqtt.connect(process.env.MQTT_URL, {
        username: process.env.MQTT_USERNAME || undefined,
        password: process.env.MQTT_PASSWORD || undefined,
        reconnectPeriod: 5000,
        connectTimeout: 10000,
        clean: true
    });
    connectionPromise = new Promise((resolve, reject) => {
        const onConnect = () => {
            console.log('Connexion au broker MQTT réussie.');
            cleanup();
            resolve(mqttClient);
        };
        const onError = (error) => {
            console.error('Erreur MQTT:', error.message);
        };
        const onClose = () => {
            if (!mqttClient.connected) connectionPromise = null;
        };
        const cleanup = () => {
            mqttClient.removeListener('connect', onConnect);
            mqttClient.removeListener('error', onError);
        };
        mqttClient.on('connect', onConnect);
        mqttClient.on('error', onError);
        mqttClient.on('close', onClose);
        mqttClient.on('reconnect', () => console.log('Reconnexion au broker MQTT...'));
        mqttClient.on('offline', () => console.log('Client MQTT hors ligne.'));
    });
    return connectionPromise;
};
const publishMessage = (topic, message) => {
    return new Promise((resolve, reject) => {
        if (!topic) return reject(new Error('Sujet MQTT manquant'));
        if (!mqttClient || !mqttClient.connected) {
            return reject(new Error('Broker MQTT non connecté'));
        }
        mqttClient.publish(topic, JSON.stringify(message), { qos: 1 }, error => {
            if (error) return reject(error);
            resolve();
        });
    });
};
const getMQTTClient = () => mqttClient;
module.exports = { connectMQTT, publishMessage, getMQTTClient };