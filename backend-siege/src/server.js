require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const siegeRoutes = require('./routes/siege.routes');
const healthRoutes = require('./routes/health.routes');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/health', healthRoutes);
app.use('/api', siegeRoutes);

app.listen(process.env.PORT || 3000, () => {
  console.log(`🚀 Backend Siège lancé sur le port ${process.env.PORT || 3000}`);
});

module.exports = app;
