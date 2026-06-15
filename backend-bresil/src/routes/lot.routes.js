const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/lot.controller');

router.get('/', ctrl.getLots);
router.get('/:id', ctrl.getLotById);
router.post('/', ctrl.createLot);
router.patch('/:id/statut', ctrl.updateLotStatut);
router.delete('/:id', ctrl.deleteLot);

module.exports = router;
