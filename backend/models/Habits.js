// models/Habit.js
const supabase = require('../config/supabaseClient');

const Habits = {
  // Obtener todos los hábitos activos
  getAllActive: async () => {
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('is_active', true)
      .order('category', { ascending: true });

    if (error) {
      console.error('Error al obtener hábitos:', error);
      throw error;
    }
    return data;
  },

  // Crear nuevo hábito
  create: async (habitData) => {
    const { data, error } = await supabase
      .from('habits')
      .insert([habitData])
      .select()
      .single();

    if (error) {
      console.error('Error al crear hábito:', error);
      throw error;
    }
    return data;
  },

  // Actualizar hábito
  update: async (id, habitData) => {
    const { data, error } = await supabase
      .from('habits')
      .update({ ...habitData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar hábito:', error);
      throw error;
    }
    return data;
  },

  // Desactivar hábito
  deactivate: async (id) => {
    const { data, error } = await supabase
      .from('habits')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al desactivar hábito:', error);
      throw error;
    }
    return data;
  }
};

module.exports = Habits;