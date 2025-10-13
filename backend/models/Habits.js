// models/Habits.js
const supabase = require('../config/supabaseClient');

const Habits = {
  getAllActive: async () => {
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('is_active', true)
      .order('category', { ascending: true });

    if (error) throw error;
    return data;
  },

  getWithAchievements: async () => {
    const { data, error } = await supabase
      .from('habits')
      .select(`
        *,
        achievements!habits_linked_achievements_fkey (*)
      `)
      .eq('is_active', true);

    if (error) throw error;
    return data;
  },

  create: async (habitData) => {
    const { data, error } = await supabase
      .from('habits')
      .insert([habitData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  update: async (id, habitData) => {
    const { data, error } = await supabase
      .from('habits')
      .update({ ...habitData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  linkAchievement: async (habitId, achievementId) => {
    // Obtener los logros actuales
    const { data: habit, error: fetchError } = await supabase
      .from('habits')
      .select('linked_achievements')
      .eq('id', habitId)
      .single();

    if (fetchError) throw fetchError;

    const currentAchievements = habit.linked_achievements || [];
    const updatedAchievements = [...currentAchievements, achievementId];

    const { data, error } = await supabase
      .from('habits')
      .update({ 
        linked_achievements: updatedAchievements,
        updated_at: new Date().toISOString()
      })
      .eq('id', habitId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = Habits;