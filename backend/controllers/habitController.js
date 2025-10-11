// controllers/habitController.js
const GamificationService = require('../models/GamificationService');
const User = require('../models/User');
const Habit = require('../models/Habit');
const RecommendationService = require('../models/RecommendationService'); // Asegúrate de importar el servicio

const habitController = {
  recordHabits: async (req, res) => {
    try {
      const { userId, ...habits } = req.body;
      let entry, userStatsUpdate;

      const existingEntry = await Habit.findTodayByUserId(userId);

      const habitPayload = {
        user_id: userId,
        entry_date: new Date().toISOString().split('T')[0],
        ...habits
      };

      if (existingEntry) {
        // --- ACTUALIZAR HÁBITO ---
        entry = await Habit.update(existingEntry.id, habitPayload);
        userStatsUpdate = await User.findById(userId);

      } else {
        // --- SECUENCIA DE CREACIÓN DE HÁBITO ---
        // 1. Creamos el hábito
        entry = await Habit.create(habitPayload);
        
        // 2. Actualizamos las estadísticas del usuario
        userStatsUpdate = await User.updateStats(userId, 50);
        
        // 3. Revisamos los logros
        await GamificationService.checkAndAwardAchievements(userId);

        // 4. Y FINALMENTE, GENERAMOS RECOMENDACIONES
        await RecommendationService.generateAndSaveRecommendations(userId);
      }

      res.status(200).json({
        message: 'Hábitos registrados exitosamente.',
        entry: entry,
        updatedUser: {
          streak: userStatsUpdate.streak,
          total_points: userStatsUpdate.total_points,
        }
      });
    }  catch (error) {
        console.error('Error al registrar hábitos:', error.message);
        console.error(error.stack);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = habitController;
