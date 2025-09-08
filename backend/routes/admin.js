const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Rutas de administración de usuarios
router.get('/get-users', adminController.getUsers);
router.delete('/delete-user', adminController.deleteUser);

module.exports = router;