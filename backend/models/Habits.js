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

  // Obtener hábitos con información de logros vinculados
  getWithAchievements: async () => {
    const { data: habits, error } = await supabase
      .from('habits')
      .select(`
        *,
        achievements:achievements(*)
      `)
      .eq('is_active', true)
      .order('category', { ascending: true });

    if (error) throw error;

    // Procesar los logros vinculados
    const habitsWithAchievements = habits.map(habit => {
      let linkedAchievements = [];
      
      try {
        if (habit.linked_achievements && Array.isArray(habit.linked_achievements)) {
          linkedAchievements = habit.linked_achievements.map(achId => {
            const achievement = habit.achievements?.find(a => a.id === achId);
            return achievement || { id: achId, name: 'Logro no encontrado' };
          });
        }
      } catch (e) {
        console.error('Error procesando logros vinculados:', e);
      }

      return {
        ...habit,
        linked_achievements_data: linkedAchievements
      };
    });

    return habitsWithAchievements;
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
  },

  // Vincular un logro a un hábito
  linkAchievement: async (habitId, achievementId) => {
    // Primero obtener el hábito actual
    const { data: habit, error: fetchError } = await supabase
      .from('habits')
      .select('linked_achievements')
      .eq('id', habitId)
      .single();

    if (fetchError) throw fetchError;

    const currentAchievements = habit.linked_achievements || [];
    
    // Evitar duplicados
    if (currentAchievements.includes(achievementId)) {
      throw new Error('Este logro ya está vinculado al hábito');
    }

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
  },

  // Desvincular un logro de un hábito
  unlinkAchievement: async (habitId, achievementId) => {
    const { data: habit, error: fetchError } = await supabase
      .from('habits')
      .select('linked_achievements')
      .eq('id', habitId)
      .single();

    if (fetchError) throw fetchError;

    const currentAchievements = habit.linked_achievements || [];
    const updatedAchievements = currentAchievements.filter(id => id !== achievementId);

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
  },

  // Obtener logros disponibles para vincular
  getAvailableAchievements: async (habitId) => {
    try {
      
      // Obtener todos los logros
      const { data: allAchievements, error } = await supabase
        .from('achievements')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('❌ [Habits] Error obteniendo logros:', error);
        throw error;
      }

      console.log(`🟢 [Habits] Total de logros encontrados: ${allAchievements.length}`);

      // Obtener logros ya vinculados a este hábito
      const { data: habit, error: habitError } = await supabase
        .from('habits')
        .select('linked_achievements')
        .eq('id', habitId)
        .single();

      if (habitError && habitError.code !== 'PGRST116') {
        console.error('❌ [Habits] Error obteniendo hábito:', habitError);
        throw habitError;
      }

      const linkedIds = habit?.linked_achievements || [];

      // Separar logros disponibles y vinculados
      const available = allAchievements.filter(ach => !linkedIds.includes(ach.id));
      const linked = allAchievements.filter(ach => linkedIds.includes(ach.id));

      return { available, linked };
    } catch (error) {
      console.error('❌ [Habits] Error en getAvailableAchievements:', error);
      throw error;
    }
  },

  createAchievement: async (achievementData) => {
    const { data, error } = await supabase
      .from('achievements')
      .insert([achievementData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};

module.exports = Habits;