const request = require('supertest');
const app = require('../src/server');

describe('🧪 API FutureKawa — Backend Brésil', () => {

  describe('GET /api/health', () => {
    it('doit retourner status OK', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('OK');
      expect(res.body.pays).toBe('bresil');
    });
  });

  describe('GET /api/lots', () => {
    it('doit retourner la liste des lots', async () => {
      const res = await request(app).get('/api/lots');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('doit trier par date de stockage (FIFO)', async () => {
      const res = await request(app).get('/api/lots');
      const lots = res.body.data;
      if (lots.length > 1) {
        const dates = lots.map(l => new Date(l.date_stockage).getTime());
        for (let i = 1; i < dates.length; i++) {
          expect(dates[i]).toBeGreaterThanOrEqual(dates[i - 1]);
        }
      }
    });

    it('doit filtrer par statut', async () => {
      const res = await request(app).get('/api/lots?statut=conforme');
      expect(res.statusCode).toBe(200);
      res.body.data.forEach(l => expect(l.statut).toBe('conforme'));
    });
  });

  describe('POST /api/lots', () => {
    it('doit créer un nouveau lot', async () => {
      const res = await request(app).post('/api/lots').send({
        lot_id: `LOT-TEST-${Date.now()}`,
        exploitation_id: 1,
        entrepot_id: 1,
        poids_kg: 1000,
        qualite: 'Grade A',
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.pays).toBe('bresil');
    });

    it('doit refuser un lot sans lot_id', async () => {
      const res = await request(app).post('/api/lots').send({ exploitation_id: 1, entrepot_id: 1 });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/mesures', () => {
    it('doit retourner les dernières mesures', async () => {
      const res = await request(app).get('/api/mesures/dernieres');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('doit retourner les mesures par entrepôt', async () => {
      const res = await request(app).get('/api/mesures/entrepot/1');
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/mesures', () => {
    it('doit créer une mesure manuelle', async () => {
      const res = await request(app).post('/api/mesures').send({
        entrepot_id: 1,
        temperature: 29.5,
        humidite: 54.0,
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('doit refuser une mesure incomplète', async () => {
      const res = await request(app).post('/api/mesures').send({ entrepot_id: 1 });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/alertes', () => {
    it('doit retourner les alertes', async () => {
      const res = await request(app).get('/api/alertes');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

});
