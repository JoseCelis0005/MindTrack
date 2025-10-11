const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');

// 👇 Ruta GET solo para probar en el navegador
router.get('/record', (req, res) => {
  res.json({ message: 'Ruta de registro de hábitos activa' });
});

// POST /api/habits/record
router.post('/record', habitController.recordHabits);

module.exports = router;
