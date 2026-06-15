const cron = require('node-cron');
const nodemailer = require('nodemailer');
const { pool } = require('../models/db');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendAlertEmail(alerte) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.RESPONSABLE_EMAIL,
      subject: `🚨 Alerte FutureKawa — ${alerte.type.toUpperCase()} — Brésil`,
      html: `
        <h2>⚠️ Alerte FutureKawa</h2>
        <p><strong>Type :</strong> ${alerte.type}</p>
        <p><strong>Message :</strong> ${alerte.message}</p>
        <p><strong>Date :</strong> ${new Date().toLocaleString('fr-FR')}</p>
        <p><strong>Pays :</strong> Brésil</p>
        ${alerte.valeur_mesuree ? `<p><strong>Valeur mesurée :</strong> ${alerte.valeur_mesuree}</p>` : ''}
        ${alerte.seuil_attendu ? `<p><strong>Seuil attendu :</strong> ${alerte.seuil_attendu}</p>` : ''}
        <hr>
        <p><em>FutureKawa — Système de surveillance automatique</em></p>
      `,
    });
    console.log(`📧 Email alerte envoyé à ${process.env.RESPONSABLE_EMAIL}`);
    return true;
  } catch (err) {
    console.error('❌ Erreur envoi email:', err.message);
    return false;
  }
}

async function verifierConditionsStockage() {
  try {
    const tempIdeale = parseFloat(process.env.TEMP_IDEALE || 29);
    const humIdeale = parseFloat(process.env.HUMIDITE_IDEALE || 55);
    const tempTolerance = parseFloat(process.env.TEMP_TOLERANCE || 3);
    const humTolerance = parseFloat(process.env.HUMIDITE_TOLERANCE || 2);

    // Récupérer les dernières mesures par entrepôt
    const { rows: mesures } = await pool.query(`
      SELECT DISTINCT ON (entrepot_id) 
        entrepot_id, temperature, humidite, mesure_at
      FROM mesures
      ORDER BY entrepot_id, mesure_at DESC
    `);

    for (const mesure of mesures) {
      // Vérifier température
      if (Math.abs(mesure.temperature - tempIdeale) > tempTolerance) {
        const alerte = {
          entrepot_id: mesure.entrepot_id,
          type: 'temperature',
          message: `Température hors plage dans l'entrepôt ${mesure.entrepot_id}. Mesurée: ${mesure.temperature}°C, Idéale: ${tempIdeale}°C (±${tempTolerance}°C)`,
          valeur_mesuree: mesure.temperature,
          seuil_attendu: tempIdeale,
        };
        await creerAlerte(alerte);
      }

      // Vérifier humidité
      if (Math.abs(mesure.humidite - humIdeale) > humTolerance) {
        const alerte = {
          entrepot_id: mesure.entrepot_id,
          type: 'humidite',
          message: `Humidité hors plage dans l'entrepôt ${mesure.entrepot_id}. Mesurée: ${mesure.humidite}%, Idéale: ${humIdeale}% (±${humTolerance}%)`,
          valeur_mesuree: mesure.humidite,
          seuil_attendu: humIdeale,
        };
        await creerAlerte(alerte);
      }
    }
  } catch (err) {
    console.error('❌ Erreur vérification conditions:', err.message);
  }
}

async function verifierPeremptionLots() {
  try {
    const maxJours = parseInt(process.env.LOT_MAX_JOURS || 365);

    const { rows: lots } = await pool.query(`
      SELECT id, lot_id, date_stockage,
        EXTRACT(DAY FROM NOW() - date_stockage) AS jours_stockage
      FROM lots
      WHERE statut != 'perime'
      AND EXTRACT(DAY FROM NOW() - date_stockage) > $1
    `, [maxJours]);

    for (const lot of lots) {
      // Mettre à jour le statut
      await pool.query(`UPDATE lots SET statut = 'perime', updated_at = NOW() WHERE id = $1`, [lot.id]);

      const alerte = {
        lot_id: lot.id,
        type: 'peremption',
        message: `Lot ${lot.lot_id} stocké depuis ${Math.floor(lot.jours_stockage)} jours (limite: ${maxJours} jours). Action requise !`,
        valeur_mesuree: lot.jours_stockage,
        seuil_attendu: maxJours,
      };
      await creerAlerte(alerte);
    }
  } catch (err) {
    console.error('❌ Erreur vérification péremption:', err.message);
  }
}

async function creerAlerte(alerte) {
  try {
    const { rows } = await pool.query(`
      INSERT INTO alertes (lot_id, entrepot_id, type, message, valeur_mesuree, seuil_attendu, email_destinataire)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      alerte.lot_id || null,
      alerte.entrepot_id || null,
      alerte.type,
      alerte.message,
      alerte.valeur_mesuree || null,
      alerte.seuil_attendu || null,
      process.env.RESPONSABLE_EMAIL,
    ]);

    const emailEnvoye = await sendAlertEmail(rows[0]);
    if (emailEnvoye) {
      await pool.query(`UPDATE alertes SET email_envoye = TRUE WHERE id = $1`, [rows[0].id]);
    }

    console.log(`🚨 Alerte créée: ${alerte.type} — ${alerte.message}`);
  } catch (err) {
    console.error('❌ Erreur création alerte:', err.message);
  }
}

function startAlertScheduler() {
  // Vérifier toutes les 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    console.log('🔍 Vérification conditions de stockage...');
    await verifierConditionsStockage();
    await verifierPeremptionLots();
  });

  console.log('⏰ Scheduler alertes actif (toutes les 15 minutes)');
}

module.exports = { startAlertScheduler, creerAlerte, verifierConditionsStockage };
