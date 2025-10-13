const supabase = require('../config/supabaseClient');
const ActivityService = require('./ActivityService');

class AchievementService {
  // Verificar logros basados en hábitos registrados
  static async checkHabitAchievements(userId, userHabits) {
    try {
      // Obtener todos los logros
      const { data: allAchievements, error } = await supabase
        .from('achievements')
        .select('*');

      if (error) throw error;

      // Obtener logros ya desbloqueados por el usuario
      const { data: unlockedAchievements } = await supabase
        .from('user_achievements')
        .select('achievement_id')
        .eq('user_id', userId);

      const unlockedIds = unlockedAchievements?.map(u => u.achievement_id) || [];

      // Verificar cada logro
      for (const achievement of allAchievements) {
        if (unlockedIds.includes(achievement.id)) continue;

        const isUnlocked = await this.checkAchievementConditions(userId, achievement, userHabits);
        
        if (isUnlocked) {
          await this.unlockAchievement(userId, achievement.id);
        }
      }
    } catch (error) {
      console.error('Error verificando logros:', error);
    }
  }

  static async checkAchievementConditions(userId, achievement, userHabits) {
    // Aquí implementarías la lógica específica para cada logro
    // Por ahora, un ejemplo simple
    const conditions = achievement.conditions || {};
    
    if (conditions.type === 'habit_streak') {
      return await this.checkHabitStreak(userId, conditions);
    }
    
    if (conditions.type === 'habit_value') {
      return this.checkHabitValue(conditions, userHabits);
    }

    return false;
  }

  static async checkHabitStreak(userId, conditions) {
    const { data: user } = await supabase
      .from('users')
      .select('streak')
      .eq('id', userId)
      .single();

    return user && user.streak >= conditions.min_streak;
  }

  static checkHabitValue(conditions, userHabits) {
    const habit = userHabits.find(h => h.habit_id === conditions.habit_id);
    return habit && habit.value >= conditions.min_value;
  }

  static async unlockAchievement(userId, achievementId) {
    const { error } = await supabase
      .from('user_achievements')
      .insert([{
        user_id: userId,
        achievement_id: achievementId
      }]);

    if (error) {
      console.error('Error desbloqueando logro:', error);
      throw error;
    }

    // Registrar actividad
    await ActivityService.recordAchievementUnlock(userId, achievementId);

    console.log(`✅ Logro ${achievementId} desbloqueado para usuario ${userId}`);
  }

  // Obtener logros del usuario
  static async getUserAchievements(userId) {
    const { data, error } = await supabase
      .from('user_achievements')
      .select(`
        *,
        achievements (*)
      `)
      .eq('user_id', userId)
      .order('unlocked_at', { ascending: false });

    if (error) throw error;
    return data;
  }
}

module.exports = AchievementService;