const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

// Rutas públicas
router.post('/login', authController.login);
router.post('/register', authController.register);

// Rutas protegidas
router.get('/profile', authenticateToken, authController.getProfile);
router.put('/profile', authenticateToken, authController.updateProfile);

// Ruta de ejemplo para admin (solo accesible por administradores)
router.get('/admin-dashboard', authenticateToken, roleAuth(['admin']), (req, res) => {
  res.json({ message: 'Bienvenido al panel de administración', user: req.user });
});

module.exports = router;