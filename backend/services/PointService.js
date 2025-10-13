const supabase = require('../config/supabaseClient');

class PointService {
  static async calculateHabitPoints(habitId, value) {
    try {
      // Obtener configuración del hábito
      const { data: habit, error } = await supabase
        .from('habits')
        .select('base_points, point_calculation, min_value, max_value')
        .eq('id', habitId)
        .single();

      if (error || !habit) {
        console.error('Error obteniendo hábito para cálculo de puntos:', error);
        return 10; // Puntos por defecto
      }

      const config = habit.point_calculation || { type: 'fixed', value: habit.base_points || 10 };

      switch (config.type) {
        case 'fixed':
          return config.value || habit.base_points || 10;
        
        case 'proportional':
          const range = habit.max_value - habit.min_value;
          if (range === 0) return habit.base_points || 10;
          
          const progress = (value - habit.min_value) / range;
          return Math.round((config.base || 20) * progress);
        
        case 'threshold':
          if (config.thresholds && Array.isArray(config.thresholds)) {
            for (const threshold of config.thresholds) {
              if (value >= threshold.min && value <= threshold.max) {
                return threshold.points;
              }
            }
          }
          return config.default || habit.base_points || 10;
        
        default:
          return habit.base_points || 10;
      }
    } catch (error) {
      console.error('Error en calculateHabitPoints:', error);
      return 10; // Puntos por defecto en caso de error
    }
  }

  // Registrar puntos en user_points
  static async recordPoints(userId, points, reason, sourceType = 'habit', sourceId = null) {
    const { error } = await supabase
      .from('user_points')
      .insert([{
        user_id: userId,
        points: points,
        reason: reason,
        source_type: sourceType,
        source_id: sourceId
      }]);

    if (error) {
      console.error('Error registrando puntos:', error);
      throw error;
    }
  }
}

module.exports = PointService;