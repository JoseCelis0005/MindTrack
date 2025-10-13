// controllers/habitController.js
const GamificationService = require('../services/GamificationService');
const User = require('../models/User');
const Habit = require('../models/Habit');
const RecommendationService = require('../models/RecommendationService'); // Asegúrate de importar el servicio

const habitController = {
  recordHabits: async (req, res) => {
    try {
      const { userId, ...habits } = req.body;

      // Validar que userId existe
      if (!userId) {
        return res.status(400).json({ error: 'userId es requerido' });
      }

      let entry, userStatsUpdate;

      // Buscar entrada existente para hoy
      const existingEntry = await Habit.findTodayByUserId(userId);

      const habitPayload = {
        user_id: userId,
        entry_date: new Date().toISOString().split('T')[0],
        ...habits
      };

      if (existingEntry) {
        // --- ACTUALIZAR HÁBITO EXISTENTE ---
        entry = await Habit.update(existingEntry.id, habitPayload);
        userStatsUpdate = await User.findById(userId);
        
      } else {
        // --- CREAR NUEVO HÁBITO ---
        
        // 1. Crear el hábito
        entry = await Habit.create(habitPayload);
        
        // 2. Actualizar estadísticas del usuario (solo si es nueva entrada)
        userStatsUpdate = await User.updateStats(userId, 50);
        
        // 3. Revisar logros
        try {
          await GamificationService.checkAndAwardAchievements(userId);
          console.log('✅ Logros verificados');
        } catch (achievementError) {
          console.error('⚠️ Error en logros:', achievementError.message);
          // No detenemos el flujo por errores en logros
        }

        // 4. Generar recomendaciones
        try {
          await RecommendationService.generateAndSaveRecommendations(userId);
          console.log('✅ Recomendaciones generadas');
        } catch (recommendationError) {
          console.error('⚠️ Error en recomendaciones:', recommendationError.message);
          // No detenemos el flujo por errores en recomendaciones
        }
      }

      res.status(200).json({
        message: 'Hábitos registrados exitosamente.',
        entry: entry,
        updatedUser: {
          streak: userStatsUpdate?.streak || 0,
          total_points: userStatsUpdate?.total_points || 0,
        }
      });

    } catch (error) {
      
      // Detalles específicos del error de Supabase
      if (error.code) {
        console.error('📌 Código de error:', error.code);
        console.error('📌 Detalles:', error.details);
        console.error('📌 Hint:', error.hint);
      }
      
      res.status(500).json({ 
        error: 'Error interno del servidor.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },
};

module.exports = habitController;
