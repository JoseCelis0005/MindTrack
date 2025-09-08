const express = require('express');
const router = express.Router();

// aquí tus rutas
router.get('/', (req, res) => {
  res.json({ message: 'Habits funcionando!' });
});

module.exports = router;