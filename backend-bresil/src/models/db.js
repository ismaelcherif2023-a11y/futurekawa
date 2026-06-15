const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS exploitations (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(100) NOT NULL,
        pays VARCHAR(50) NOT NULL DEFAULT 'bresil',
        localisation VARCHAR(200),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS entrepots (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(100) NOT NULL,
        exploitation_id INTEGER REFERENCES exploitations(id),
        capacite_tonnes DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lots (
        id SERIAL PRIMARY KEY,
        lot_id VARCHAR(50) UNIQUE NOT NULL,
        exploitation_id INTEGER REFERENCES exploitations(id),
        entrepot_id INTEGER REFERENCES entrepots(id),
        pays VARCHAR(50) NOT NULL DEFAULT 'bresil',
        date_stockage TIMESTAMP NOT NULL DEFAULT NOW(),
        poids_kg DECIMAL(10,2),
        qualite VARCHAR(50),
        statut VARCHAR(20) DEFAULT 'conforme' CHECK (statut IN ('conforme', 'en_alerte', 'perime')),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS mesures (
        id SERIAL PRIMARY KEY,
        entrepot_id INTEGER REFERENCES entrepots(id),
        lot_id INTEGER REFERENCES lots(id),
        temperature DECIMAL(5,2) NOT NULL,
        humidite DECIMAL(5,2) NOT NULL,
        source VARCHAR(50) DEFAULT 'iot',
        mesure_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS alertes (
        id SERIAL PRIMARY KEY,
        lot_id INTEGER REFERENCES lots(id),
        entrepot_id INTEGER REFERENCES entrepots(id),
        type VARCHAR(50) NOT NULL CHECK (type IN ('temperature', 'humidite', 'peremption', 'combinee')),
        message TEXT NOT NULL,
        valeur_mesuree DECIMAL(5,2),
        seuil_attendu DECIMAL(5,2),
        email_envoye BOOLEAN DEFAULT FALSE,
        email_destinataire VARCHAR(200),
        resolved BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Données de démonstration
    await client.query(`
      INSERT INTO exploitations (nom, pays, localisation)
      VALUES 
        ('Fazenda São Paulo', 'bresil', 'São Paulo, Brésil'),
        ('Fazenda Minas', 'bresil', 'Minas Gerais, Brésil')
      ON CONFLICT DO NOTHING;
    `);

    await client.query(`
      INSERT INTO entrepots (nom, exploitation_id, capacite_tonnes)
      VALUES
        ('Entrepôt Principal SP', 1, 500.00),
        ('Entrepôt Secondaire SP', 1, 250.00),
        ('Entrepôt MG', 2, 300.00)
      ON CONFLICT DO NOTHING;
    `);

    await client.query(`
      INSERT INTO lots (lot_id, exploitation_id, entrepot_id, pays, date_stockage, poids_kg, qualite, statut)
      VALUES
        ('LOT-BR-2024-001', 1, 1, 'bresil', NOW() - INTERVAL '400 days', 5000, 'Grade A', 'perime'),
        ('LOT-BR-2024-002', 1, 1, 'bresil', NOW() - INTERVAL '200 days', 3000, 'Grade B', 'conforme'),
        ('LOT-BR-2025-001', 2, 3, 'bresil', NOW() - INTERVAL '30 days', 8000, 'Grade A', 'conforme'),
        ('LOT-BR-2025-002', 1, 2, 'bresil', NOW() - INTERVAL '10 days', 2000, 'Grade A+', 'conforme')
      ON CONFLICT (lot_id) DO NOTHING;
    `);

    await client.query(`
      INSERT INTO mesures (entrepot_id, temperature, humidite, mesure_at)
      VALUES
        (1, 29.5, 54.0, NOW() - INTERVAL '2 hours'),
        (1, 30.2, 56.5, NOW() - INTERVAL '1 hour'),
        (1, 28.8, 53.0, NOW() - INTERVAL '30 minutes'),
        (1, 31.5, 58.0, NOW() - INTERVAL '10 minutes'),
        (2, 27.0, 52.0, NOW() - INTERVAL '1 hour'),
        (3, 32.5, 57.0, NOW() - INTERVAL '1 hour')
      ON CONFLICT DO NOTHING;
    `);

  } finally {
    client.release();
  }
}

module.exports = { pool, initDB };
