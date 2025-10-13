const supabase = require('../config/supabaseClient');

const UserHabit = {
  // Encontrar hábitos del usuario para hoy
  findTodayByUserId: async (userId) => {
    const today = new Date().toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from('user_habits')
      .select(`
        *,
        habits (*)
      `)
      .eq('user_id', userId)
      .eq('entry_date', today);

    if (error) {
      console.error('Error al buscar hábitos del usuario:', error);
      throw error;
    }
    return data;
  },

  // Crear nuevo registro de hábito del usuario
  create: async (userHabitData) => {
    const { data, error } = await supabase
      .from('user_habits')
      .insert([userHabitData])
      .select(`
        *,
        habits (*)
      `)
      .single();

    if (error) {
      console.error('Error al crear user_habit:', error);
      throw error;
    }
    return data;
  },

  // Actualizar registro existente
  update: async (id, updateData) => {
    const { data, error } = await supabase
      .from('user_habits')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        habits (*)
      `)
      .single();

    if (error) {
      console.error('Error al actualizar user_habit:', error);
      throw error;
    }
    return data;
  }
};

module.exports = UserHabit;