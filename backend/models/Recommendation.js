// models/Recommendation.js
const supabase = require('../config/supabaseClient');

const Recommendation = {
  // Obtener recomendaciones no leídas del usuario
  getUnreadByUserId: async (userId) => {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .eq('is_read', false)
      .order('generated_at', { ascending: false })
      .limit(5);

    if (error) throw error;
    return data;
  },

  // Obtener historial de recomendaciones
  getHistoryByUserId: async (userId, limit = 10) => {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('generated_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  // Crear nueva recomendación
  create: async (recommendationData) => {
    const { data, error } = await supabase
      .from('recommendations')
      .insert([recommendationData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Marcar recomendación como leída
  markAsRead: async (recommendationId) => {
    const { data, error } = await supabase
      .from('recommendations')
      .update({ is_read: true })
      .eq('id', recommendationId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Obtener hábitos recientes del usuario para análisis
  getUserHabitsForAnalysis: async (userId, days = 7) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('user_habits')
      .select(`
        *,
        habits (*)
      `)
      .eq('user_id', userId)
      .gte('entry_date', startDate.toISOString().split('T')[0])
      .order('entry_date', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Obtener estadísticas del usuario
  getUserStats: async (userId) => {
    const { data, error } = await supabase
      .from('users')
      .select('streak, total_points, current_level')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  }
};

module.exports = Recommendation;