const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');
// La autenticación del token ha sido removida para pruebas
// const authenticateToken = require('../middleware/auth'); // No lo necesitamos aquí

// POST /api/habits/record
// Ruta AHORA PÚBLICA para registrar hábitos.
// IMPORTANTE: Se debe enviar el 'userId' en el cuerpo de la petición.
router.post('/record', habitController.recordHabits);

module.exports = router;