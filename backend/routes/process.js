const express = require('express');
const router = express.Router();
const process = require('../controllers/processController');

// Rutas de administración de usuarios
router.get('/get-process', process.getProcess);

module.exports = router;