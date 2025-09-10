const { supabase } = require('../config/supabaseClient');
const jwt = require('jsonwebtoken');
const DailyEntry = require('../models/DailyEntry');
const UserPoint = require('../models/UserPoint');
const UserAchievement = require('../models/UserAchievement');

const processController = {
  // Obtener todos los usuarios
    getProcess: async (req, res) => {
    try {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'ID de usuario requerido'
        });
      }

      // 1. Obtener información del usuario (incluyendo streak y total_points)
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('username, email, role, streak, total_points, level, next_level')
        .eq('id', id)
        .single();

      if (userError) throw userError;

      // 2. Obtener logros del usuario
      let userAchievements = [];
      try {
        const userAchievementsData = await UserAchievement.getByUserId(id);
        userAchievements = userAchievementsData.map(item => ({
          id: item.achievements.id,
          name: item.achievements.name,
          description: item.achievements.description,
          icon: item.achievements.icon,
          points_value: item.achievements.points_value,
          unlocked: true,
          unlocked_at: item.unlocked_at
        }));
      } catch (error) {
        console.error('Error obteniendo logros:', error);
      }

      // 3. Calcular éxito semanal
      const weeklySuccess = await calculateWeeklySuccess(id);

      res.json({
        success: true,
        stats: {
          username: userData.username,
          email: userData.email,
          role: userData.role,
          streak: userData.streak || 0,
          total_points: userData.total_points || 0,
          level: userData.level || 1,
          next_level: userData.next_level || 1000,
          weekly_success: weeklySuccess,
          achievements: userAchievements,
          last_updated: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Error en getProcess:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
};

// Función auxiliar para calcular éxito semanal
async function calculateWeeklySuccess(userId) {
  try {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const { data, error } = await supabase
      .from('daily_entries')
      .select('entry_date, exercise_minutes, study_hours')
      .eq('user_id', userId)
      .gte('entry_date', oneWeekAgo.toISOString().split('T')[0]);

    if (error || !data || data.length === 0) return 0;

    const successfulDays = data.filter(day => 
      (day.exercise_minutes && day.exercise_minutes > 0) || 
      (day.study_hours && day.study_hours > 0)
    ).length;

    return Math.round((successfulDays / data.length) * 100);
  } catch (error) {
    console.error('Error calculando éxito semanal:', error);
    return 0;
  }
}

module.exports = processController;