const mqtt = require('mqtt');
const { pool } = require('../models/db');

let client;

function connectMQTT() {
  const host = process.env.MQTT_HOST || 'localhost';
  const port = process.env.MQTT_PORT || 1883;
  const topic = `${process.env.MQTT_TOPIC_PREFIX || 'futurekawa/bresil'}/#`;

  client = mqtt.connect(`mqtt://${host}:${port}`, {
    reconnectPeriod: 5000,
    connectTimeout: 10000,
  });

  client.on('connect', () => {
    console.log(`✅ MQTT connecté à ${host}:${port}`);
    client.subscribe(topic, (err) => {
      if (!err) console.log(`📡 Abonné au topic: ${topic}`);
    });
  });

  client.on('message', async (topic, message) => {
    try {
      const payload = JSON.parse(message.toString());
      console.log(`📨 Message MQTT reçu: ${topic}`, payload);

      // Format attendu: { entrepot_id, temperature, humidite }
      if (payload.entrepot_id && payload.temperature && payload.humidite) {
        await pool.query(
          `INSERT INTO mesures (entrepot_id, temperature, humidite, source) VALUES ($1, $2, $3, 'iot')`,
          [payload.entrepot_id, payload.temperature, payload.humidite]
        );
        console.log(`💾 Mesure sauvegardée: T=${payload.temperature}°C H=${payload.humidite}%`);
      }
    } catch (err) {
      console.error('❌ Erreur traitement message MQTT:', err.message);
    }
  });

  client.on('error', (err) => {
    console.error('❌ Erreur MQTT:', err.message);
  });

  client.on('reconnect', () => {
    console.log('🔄 Reconnexion MQTT...');
  });

  return client;
}

function publishMessage(topic, payload) {
  if (client && client.connected) {
    client.publish(topic, JSON.stringify(payload));
  }
}

module.exports = { connectMQTT, publishMessage };
