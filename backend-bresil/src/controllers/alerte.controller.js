const { pool } = require('../models/db');
const { verifierConditionsStockage } = require('../services/alert.service');

exports.getAlertes = async (req, res) => {
  try {
    const { resolved, type, limit = 50 } = req.query;
    let query = `
      SELECT a.*, l.lot_id as lot_reference, en.nom as entrepot_nom
      FROM alertes a
      LEFT JOIN lots l ON a.lot_id = l.id
      LEFT JOIN entrepots en ON a.entrepot_id = en.id
      WHERE 1=1
    `;
    const params = [];
    if (resolved !== undefined) { params.push(resolved === 'true'); query += ` AND a.resolved = $${params.length}`; }
    if (type) { params.push(type); query += ` AND a.type = $${params.length}`; }
    query += ` ORDER BY a.created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);
    const { rows } = await pool.query(query, params);
    res.json({ success: true, data: rows, count: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.resolveAlerte = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `UPDATE alertes SET resolved = TRUE WHERE id = $1 RETURNING *`, [id]
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Alerte introuvable' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.triggerCheck = async (req, res) => {
  try {
    await verifierConditionsStockage();
    res.json({ success: true, message: 'Vérification déclenchée manuellement' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
