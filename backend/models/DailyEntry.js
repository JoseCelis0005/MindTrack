// models/DailyEntry.js
const { supabase } = require('../config/supabaseClient');

const DailyEntry = {
  // Obtener todas las entradas de un usuario
  getByUserId: async (userId) => {
    const { data, error } = await supabase
      .from('daily_entries')
      .select('*')
      .eq('user_id', userId)
      .order('entry_date', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Obtener entrada por fecha y usuario
  getByDate: async (userId, date) => {
    const { data, error } = await supabase
      .from('daily_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('entry_date', date)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 es "no rows returned"
    return data;
  },

  // Crear una nueva entrada diaria
  create: async (entryData) => {
    const { data, error } = await supabase
      .from('daily_entries')
      .insert([entryData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Actualizar una entrada existente
  update: async (id, entryData) => {
    const { data, error } = await supabase
      .from('daily_entries')
      .update(entryData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Eliminar una entrada
  delete: async (id) => {
    const { error } = await supabase
      .from('daily_entries')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  // Obtener estadísticas de la semana
  getWeeklyStats: async (userId) => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const { data, error } = await supabase
      .from('daily_entries')
      .select('entry_date, exercise_minutes, study_hours, sleep_hours, stress_level')
      .eq('user_id', userId)
      .gte('entry_date', oneWeekAgo.toISOString().split('T')[0])
      .order('entry_date', { ascending: false });
    
    if (error) throw error;
    return data;
  }
};

module.exports = DailyEntry;