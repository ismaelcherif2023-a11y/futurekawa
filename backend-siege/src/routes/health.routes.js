const express = require('express');
const router = express.Router();
const axios = require('axios');

const PAYS = {
  bresil:   process.env.API_BRESIL   || 'http://localhost:3001',
  equateur: process.env.API_EQUATEUR || 'http://localhost:3002',
  colombie: process.env.API_COLOMBIE || 'http://localhost:3003',
};

router.get('/', async (req, res) => {
  const statuses = await Promise.all(
    Object.entries(PAYS).map(async ([pays, url]) => {
      try {
        await axios.get(`${url}/api/health`, { timeout: 3000 });
        return { pays, status: 'online' };
      } catch {
        return { pays, status: 'offline' };
      }
    })
  );
  res.json({ status: 'OK', siege: 'online', pays: statuses, timestamp: new Date().toISOString() });
});

module.exports = router;
