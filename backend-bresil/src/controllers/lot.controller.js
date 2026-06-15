const { pool } = require('../models/db');

exports.getLots = async (req, res) => {
  try {
    const { entrepot_id, statut, ordre } = req.query;
    let query = `
      SELECT l.*, e.nom as exploitation_nom, en.nom as entrepot_nom,
        EXTRACT(DAY FROM NOW() - l.date_stockage) AS jours_stockage
      FROM lots l
      LEFT JOIN exploitations e ON l.exploitation_id = e.id
      LEFT JOIN entrepots en ON l.entrepot_id = en.id
      WHERE 1=1
    `;
    const params = [];

    if (entrepot_id) { params.push(entrepot_id); query += ` AND l.entrepot_id = $${params.length}`; }
    if (statut) { params.push(statut); query += ` AND l.statut = $${params.length}`; }

    // FIFO : trier par date de stockage (les plus anciens en premier)
    query += ` ORDER BY l.date_stockage ${ordre === 'desc' ? 'DESC' : 'ASC'}`;

    const { rows } = await pool.query(query, params);
    res.json({ success: true, data: rows, count: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getLotById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(`
      SELECT l.*, e.nom as exploitation_nom, en.nom as entrepot_nom,
        EXTRACT(DAY FROM NOW() - l.date_stockage) AS jours_stockage
      FROM lots l
      LEFT JOIN exploitations e ON l.exploitation_id = e.id
      LEFT JOIN entrepots en ON l.entrepot_id = en.id
      WHERE l.id = $1 OR l.lot_id = $1
    `, [id]);

    if (!rows[0]) return res.status(404).json({ success: false, message: 'Lot introuvable' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createLot = async (req, res) => {
  try {
    const { lot_id, exploitation_id, entrepot_id, poids_kg, qualite, notes } = req.body;
    if (!lot_id || !exploitation_id || !entrepot_id) {
      return res.status(400).json({ success: false, message: 'lot_id, exploitation_id et entrepot_id sont requis' });
    }
    const { rows } = await pool.query(`
      INSERT INTO lots (lot_id, exploitation_id, entrepot_id, pays, poids_kg, qualite, notes)
      VALUES ($1, $2, $3, 'bresil', $4, $5, $6) RETURNING *
    `, [lot_id, exploitation_id, entrepot_id, poids_kg, qualite, notes]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ success: false, message: 'lot_id déjà existant' });
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateLotStatut = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;
    if (!['conforme', 'en_alerte', 'perime'].includes(statut)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }
    const { rows } = await pool.query(
      `UPDATE lots SET statut = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [statut, id]
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Lot introuvable' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteLot = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM lots WHERE id = $1`, [id]);
    res.json({ success: true, message: 'Lot supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
