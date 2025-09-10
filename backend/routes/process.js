const express = require('express');
const router = express.Router();
const processController = require('../controllers/processController');

// Rutas de administración de usuarios
router.get('/get-process', processController.getProcess);

module.exports = router;