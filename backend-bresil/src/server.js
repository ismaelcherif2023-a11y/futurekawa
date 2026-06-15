require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { initDB } = require('./models/db');
const { connectMQTT } = require('./services/mqtt.service');
const { startAlertScheduler } = require('./services/alert.service');

const lotRoutes = require('./routes/lot.routes');
const mesureRoutes = require('./routes/mesure.routes');
const alerteRoutes = require('./routes/alerte.routes');
const healthRoutes = require('./routes/health.routes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/lots', lotRoutes);
app.use('/api/mesures', mesureRoutes);
app.use('/api/alertes', alerteRoutes);

// Démarrage
async function start() {
  try {
    await initDB();
    console.log('✅ Base de données initialisée');

    connectMQTT();
    console.log('✅ MQTT connecté');

    startAlertScheduler();
    console.log('✅ Scheduler alertes démarré');

    app.listen(process.env.PORT || 3001, () => {
      console.log(`🚀 Backend Brésil lancé sur le port ${process.env.PORT || 3001}`);
    });
  } catch (err) {
    console.error('❌ Erreur démarrage:', err);
    process.exit(1);
  }
}

start();
module.exports = app;
