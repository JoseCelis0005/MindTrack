const UserHabit = require('../models/UserHabit');
const User = require('../models/User');
const GamificationService = require('../models/GamificationService');

const userHabitsController = {
  // Registrar hábitos del usuario
  recordUserHabits: async (req, res) => {
    try {
      const { userId, habits } = req.body; // habits es un array de { habit_id, value }
      
      console.log('🟢 Registrando hábitos para usuario:', userId);
      console.log('📊 Hábitos recibidos:', habits);

      if (!userId || !habits || !Array.isArray(habits)) {
        return res.status(400).json({ error: 'userId y array de hábitos son requeridos' });
      }

      let userStatsUpdate;
      const today = new Date().toISOString().split('T')[0];

      // Verificar si ya tiene registros hoy
      const existingEntries = await UserHabit.findTodayByUserId(userId);
      const hasEntriesToday = existingEntries.length > 0;

      // Guardar cada hábito
      const savedHabits = [];
      for (const habit of habits) {
        const existingEntry = existingEntries.find(entry => entry.habit_id === habit.habit_id);
        
        if (existingEntry) {
          // Actualizar entrada existente
          const updated = await UserHabit.update(existingEntry.id, { value: habit.value });
          savedHabits.push(updated);
        } else {
          // Crear nueva entrada
          const newEntry = await UserHabit.create({
            user_id: userId,
            habit_id: habit.habit_id,
            value: habit.value,
            entry_date: today
          });
          savedHabits.push(newEntry);
        }
      }

      // Solo dar puntos si es la primera vez que registra hoy
      if (!hasEntriesToday) {
        // Actualizar estadísticas del usuario
        userStatsUpdate = await User.updateStats(userId, 50);
        
        // Revisar logros
        try {
          await GamificationService.checkAndAwardAchievements(userId);
          console.log('✅ Logros verificados');
        } catch (achievementError) {
          console.error('⚠️ Error en logros:', achievementError.message);
        }
      } else {
        userStatsUpdate = await User.findById(userId);
      }

      res.status(200).json({
        message: hasEntriesToday ? 'Hábitos actualizados exitosamente' : 'Hábitos registrados exitosamente! +50 puntos 🎉',
        savedHabits,
        updatedUser: {
          streak: userStatsUpdate.streak,
          total_points: userStatsUpdate.total_points,
        },
        isNewEntry: !hasEntriesToday
      });

    } catch (error) {
      console.error('❌ Error al registrar hábitos:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  // Obtener hábitos del usuario para hoy
  getUserHabitsToday: async (req, res) => {
    try {
      const { userId } = req.query;
      
      if (!userId) {
        return res.status(400).json({ error: 'userId es requerido' });
      }

      const userHabits = await UserHabit.findTodayByUserId(userId);
      res.json(userHabits);
    } catch (error) {
      console.error('❌ Error al obtener hábitos del usuario:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
};

module.exports = userHabitsController;