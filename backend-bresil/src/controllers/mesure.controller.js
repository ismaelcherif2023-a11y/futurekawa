const { pool } = require('../models/db');

exports.getMesuresByEntrepot = async (req, res) => {
  try {
    const { entrepot_id } = req.params;
    const { limit = 100, depuis } = req.query;
    let query = `SELECT * FROM mesures WHERE entrepot_id = $1`;
    const params = [entrepot_id];
    if (depuis) { params.push(depuis); query += ` AND mesure_at >= $${params.length}`; }
    query += ` ORDER BY mesure_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);
    const { rows } = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMesuresByLot = async (req, res) => {
  try {
    const { lot_id } = req.params;
    const { rows: lot } = await pool.query(`SELECT * FROM lots WHERE id = $1 OR lot_id = $1`, [lot_id]);
    if (!lot[0]) return res.status(404).json({ success: false, message: 'Lot introuvable' });

    const { rows } = await pool.query(`
      SELECT m.* FROM mesures m
      WHERE m.entrepot_id = $1 AND m.mesure_at >= $2
      ORDER BY m.mesure_at ASC
    `, [lot[0].entrepot_id, lot[0].date_stockage]);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createMesure = async (req, res) => {
  try {
    const { entrepot_id, temperature, humidite } = req.body;
    if (!entrepot_id || temperature == null || humidite == null) {
      return res.status(400).json({ success: false, message: 'entrepot_id, temperature et humidite requis' });
    }
    const { rows } = await pool.query(
      `INSERT INTO mesures (entrepot_id, temperature, humidite, source) VALUES ($1, $2, $3, 'manuel') RETURNING *`,
      [entrepot_id, temperature, humidite]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDerniereMesure = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT DISTINCT ON (entrepot_id) entrepot_id, temperature, humidite, mesure_at
      FROM mesures ORDER BY entrepot_id, mesure_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
