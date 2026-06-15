const express = require('express');
const router = express.Router();
const axios = require('axios');

const PAYS = {
  bresil:   process.env.API_BRESIL   || 'http://localhost:3001',
  equateur: process.env.API_EQUATEUR || 'http://localhost:3002',
  colombie: process.env.API_COLOMBIE || 'http://localhost:3003',
};

async function fetchPays(url) {
  try {
    const res = await axios.get(url, { timeout: 5000 });
    return { success: true, data: res.data.data || res.data };
  } catch {
    return { success: false, data: [] };
  }
}

// Tous les lots de tous les pays
router.get('/lots', async (req, res) => {
  try {
    const results = await Promise.all(
      Object.entries(PAYS).map(async ([pays, url]) => {
        const r = await fetchPays(`${url}/api/lots`);
        return (r.data || []).map(l => ({ ...l, pays }));
      })
    );
    const lots = results.flat().sort((a, b) => new Date(a.date_stockage) - new Date(b.date_stockage));
    res.json({ success: true, data: lots, count: lots.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Lots d'un pays spécifique
router.get('/lots/:pays', async (req, res) => {
  try {
    const { pays } = req.params;
    if (!PAYS[pays]) return res.status(404).json({ success: false, message: 'Pays introuvable' });
    const r = await fetchPays(`${PAYS[pays]}/api/lots`);
    res.json({ success: true, data: r.data, pays });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mesures d'un lot
router.get('/mesures/:pays/lot/:lot_id', async (req, res) => {
  try {
    const { pays, lot_id } = req.params;
    if (!PAYS[pays]) return res.status(404).json({ success: false, message: 'Pays introuvable' });
    const r = await fetchPays(`${PAYS[pays]}/api/mesures/lot/${lot_id}`);
    res.json({ success: true, data: r.data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toutes les alertes
router.get('/alertes', async (req, res) => {
  try {
    const results = await Promise.all(
      Object.entries(PAYS).map(async ([pays, url]) => {
        const r = await fetchPays(`${url}/api/alertes`);
        return (r.data || []).map(a => ({ ...a, pays }));
      })
    );
    const alertes = results.flat().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json({ success: true, data: alertes, count: alertes.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Dashboard global
router.get('/dashboard', async (req, res) => {
  try {
    const [lots, alertes] = await Promise.all([
      Promise.all(Object.entries(PAYS).map(async ([pays, url]) => {
        const r = await fetchPays(`${url}/api/lots`);
        return { pays, lots: r.data || [], status: r.success ? 'online' : 'offline' };
      })),
      Promise.all(Object.entries(PAYS).map(async ([pays, url]) => {
        const r = await fetchPays(`${url}/api/alertes?resolved=false&limit=5`);
        return { pays, alertes: r.data || [] };
      }))
    ]);

    const dashboard = lots.map(p => ({
      pays: p.pays,
      status: p.status,
      total_lots: p.lots.length,
      lots_conformes: p.lots.filter(l => l.statut === 'conforme').length,
      lots_en_alerte: p.lots.filter(l => l.statut === 'en_alerte').length,
      lots_perimes: p.lots.filter(l => l.statut === 'perime').length,
      alertes_actives: alertes.find(a => a.pays === p.pays)?.alertes?.length || 0,
    }));

    res.json({ success: true, data: dashboard });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
