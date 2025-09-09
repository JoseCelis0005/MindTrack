const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');
const authenticateToken = require('../middleware/authenticateToken'); // Middleware para proteger rutas

// POST /api/habits/record
// Ruta protegida que requiere un token de autenticación
router.post('/record', authenticateToken, habitController.recordHabits);

module.exports = router;
