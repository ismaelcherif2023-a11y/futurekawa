const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/alerte.controller');

router.get('/', ctrl.getAlertes);
router.patch('/:id/resolve', ctrl.resolveAlerte);
router.post('/check', ctrl.triggerCheck);

module.exports = router;
