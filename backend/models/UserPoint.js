// models/UserPoint.js - Versión adaptada
const { supabase } = require('../config/supabaseClient');

const UserPoint = {
  getByUserId: async (userId) => {
    const { data, error } = await supabase
      .from('user_points')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error en getByUserId:', error);
      throw error;
    }
    return data;
  },

  getTotalByUserId: async (userId) => {
    try {
      // Primero intentar usar la columna total_points de users
      const { data, error } = await supabase
        .from('users')
        .select('total_points')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return data.total_points || 0;
      
    } catch (error) {
      console.log('Usando suma de user_points como fallback');
      // Fallback: sumar puntos de la tabla user_points
      const { data, error: pointsError } = await supabase
        .from('user_points')
        .select('points')
        .eq('user_id', userId);
      
      if (pointsError) throw pointsError;
      
      const totalPoints = data.reduce((sum, record) => sum + (record.points || 0), 0);
      return totalPoints;
    }
  },

  addPoints: async (pointsData) => {
    const { data, error } = await supabase
      .from('user_points')
      .insert([pointsData])
      .select()
      .single();
    
    if (error) throw error;
    
    // Actualizar también el total_points en users si existe la columna
    try {
      await supabase.rpc('increment_user_points', {
        user_id: pointsData.user_id,
        points_to_add: pointsData.points
      });
    } catch (rpcError) {
      console.log('Función increment_user_points no disponible, continuando...');
    }
    
    return data;
  }
};

module.exports = UserPoint;