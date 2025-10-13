const supabase = require('../config/supabaseClient');

class ActivityService {
  static async recordHabitActivity(userId, habitId, value, points) {
    const { error } = await supabase
      .from('user_activity')
      .insert([{
        user_id: userId,
        activity_type: 'habit_recorded',
        activity_data: {
          habit_id: habitId,
          value: value,
          points: points
        },
        points_earned: points
      }]);

    if (error) console.error('Error registrando actividad:', error);
  }

  static async recordLevelUp(userId, newLevel) {
    const { error } = await supabase
      .from('user_activity')
      .insert([{
        user_id: userId,
        activity_type: 'level_up',
        activity_data: {
          new_level: newLevel
        },
        points_earned: 0
      }]);

    if (error) console.error('Error registrando nivel:', error);
  }

  static async recordAchievementUnlock(userId, achievementId) {
    const { error } = await supabase
      .from('user_activity')
      .insert([{
        user_id: userId,
        activity_type: 'achievement_unlocked',
        activity_data: {
          achievement_id: achievementId
        },
        points_earned: 0
      }]);

    if (error) console.error('Error registrando logro:', error);
  }

  // Obtener actividad reciente del usuario
  static async getUserActivity(userId, limit = 10) {
    const { data, error } = await supabase
      .from('user_activity')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  }
}

module.exports = ActivityService;