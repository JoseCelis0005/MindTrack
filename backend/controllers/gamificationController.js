const GamificationService = require('../models/GamificationService');

const gamificationController = {
  // Maneja la petición para obtener el estado de todos los logros de un usuario
  getAchievementsStatus: async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required.' });
      }

      // Llama al servicio que tienes en el Canvas para obtener los datos
      const status = await GamificationService.getAchievementsStatusForUser(userId);
      
      // Devuelve los datos en formato JSON al frontend
      res.json({ achievements: status });
    } catch (error) {
      console.error('Error en getAchievementsStatus:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },
};

module.exports = gamificationController;