// models/UserAchievement.js
const { supabase } = require('../config/supabaseClient');

const UserAchievement = {
  getByUserId: async (userId) => {
    const { data, error } = await supabase
      .from('user_achievements')
      .select(`
        achievement_id,
        unlocked_at,
        achievements (*)
      `)
      .eq('user_id', userId)
      .order('unlocked_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  hasAchievement: async (userId, achievementId) => {
    const { data, error } = await supabase
      .from('user_achievements')
      .select('id')
      .eq('user_id', userId)
      .eq('achievement_id', achievementId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return !!data;
  },

  unlock: async (userId, achievementId) => {
    const { data, error } = await supabase
      .from('user_achievements')
      .insert([
        { user_id: userId, achievement_id: achievementId }
      ])
      .select(`
        achievement_id,
        unlocked_at,
        achievements (*)
      `)
      .single();
    
    if (error) throw error;
    return data;
  }
};

module.exports = UserAchievement;