const UserHabit = require('../models/UserHabit');
const User = require('../models/User');
const Level = require('../models/Level');
const ActivityService = require('../services/ActivityService');
const PointService = require('../services/PointService');
const AchievementService = require('../services/AchievementService');

const userHabitsController = {
    // Registrar hábitos del usuario
    recordUserHabits: async (req, res) => {
      try {
        const { userId, habits } = req.body;
        
        console.log('🟢 Registrando hábitos para usuario:', userId);

        if (!userId || !habits || !Array.isArray(habits)) {
          return res.status(400).json({ error: 'userId y array de hábitos son requeridos' });
        }

        const today = new Date().toISOString().split('T')[0];
        const existingEntries = await UserHabit.findTodayByUserId(userId);
        const hasEntriesToday = existingEntries.length > 0;

        // Guardar cada hábito y calcular puntos
        let totalPointsEarned = 20;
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

            // Calcular puntos solo para hábitos nuevos
            const points = await PointService.calculateHabitPoints(habit.habit_id, habit.value);
            totalPointsEarned += points;

            // Registrar puntos en user_points
            await PointService.recordPoints(
              userId, 
              points, 
              `Hábito registrado: ${habit.habit_id}`, 
              'habit', 
              habit.habit_id
            );

            // Registrar actividad
            await ActivityService.recordHabitActivity(userId, habit.habit_id, habit.value, points);
          }
        }

        let userStatsUpdate;
        let levelUp = false;

        if (!hasEntriesToday && totalPointsEarned > 0) {
          // Actualizar estadísticas del usuario usando el nuevo método
          userStatsUpdate = await User.updateStats(userId, totalPointsEarned);
          
          // Verificar si hubo cambio de nivel comparando con el estado anterior
          const previousUserData = await User.findById(userId);
          if (userStatsUpdate.current_level !== previousUserData.current_level) {
            levelUp = true;
            // Registrar actividad de nivel
            await ActivityService.recordLevelUp(userId, userStatsUpdate.current_level);
          }

          // Verificar logros
          await AchievementService.checkHabitAchievements(userId, savedHabits);
          
        } else {
          // Solo obtener datos actualizados del usuario
          userStatsUpdate = await User.findById(userId);
        }

        // Obtener información completa del nivel
        const userWithLevel = await User.findByIdWithLevel(userId);

        res.status(200).json({
          message: hasEntriesToday ? 
            'Hábitos actualizados exitosamente' : 
            `Hábitos registrados exitosamente! +${totalPointsEarned} puntos 🎉`,
          savedHabits,
          updatedUser: {
            streak: userStatsUpdate.streak,
            total_points: userStatsUpdate.total_points,
            current_level: userStatsUpdate.current_level,
            level_data: userWithLevel?.level_data,
            next_level_data: userWithLevel?.next_level_data,
            level_up: levelUp
          },
          points_earned: totalPointsEarned,
          isNewEntry: !hasEntriesToday
        });

      } catch (error) {
        console.error('❌ Error al registrar hábitos:', error);
        res.status(500).json({ 
          error: 'Error interno del servidor',
          details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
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