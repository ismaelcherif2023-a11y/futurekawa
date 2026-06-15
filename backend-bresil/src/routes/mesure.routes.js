const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mesure.controller');

router.get('/dernieres', ctrl.getDerniereMesure);
router.get('/entrepot/:entrepot_id', ctrl.getMesuresByEntrepot);
router.get('/lot/:lot_id', ctrl.getMesuresByLot);
router.post('/', ctrl.createMesure);

module.exports = router;
