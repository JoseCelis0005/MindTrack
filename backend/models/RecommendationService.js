// backend/models/RecommendationService.js
const supabase = require('../config/supabaseClient');

const RecommendationService = {
  /**
   * Analiza los hábitos recientes de un usuario, genera recomendaciones y las guarda en la BD.
   * @param {number} userId - El ID del usuario.
   */
  async generateAndSaveRecommendations(userId) {
    try {
      console.log(`[Recommender] Iniciando análisis para userId: ${userId}`);

      // 1. Obtenemos los últimos 7 registros de hábitos del usuario
      const { data: recentHabits, error } = await supabase
        .from('daily_entries')
        .select('stress_level, sleep_hours, study_hours')
        .eq('user_id', userId)
        .order('entry_date', { ascending: false })
        .limit(7);

      if (error) throw error;
      if (!recentHabits || recentHabits.length < 3) {
        console.log('[Recommender] No hay suficientes datos para generar recomendaciones.');
        return; 
      }

      const recommendationsToCreate = new Set(); 

      // 2. "IA" Simple: Un motor de reglas
      const avgStress = recentHabits.reduce((sum, entry) => sum + entry.stress_level, 0) / recentHabits.length;
      const avgSleep = recentHabits.reduce((sum, entry) => sum + Number(entry.sleep_hours), 0) / recentHabits.length;

      if (avgStress > 6.5) {
        recommendationsToCreate.add("Hemos notado que tus niveles de estrés han sido altos. Considera dedicar 10 minutos a la meditación o a una caminata corta.");
      }
      if (avgSleep < 6) {
        recommendationsToCreate.add("Estás durmiendo menos de 6 horas en promedio. Un buen descanso es clave para la concentración. Intenta apagar las pantallas 30 minutos antes de acostarte.");
      }

      // 3. Guardar las nuevas recomendaciones en la base de datos
      if (recommendationsToCreate.size > 0) {
        const payload = Array.from(recommendationsToCreate).map(text => ({
          user_id: userId,
          recommendation_text: text,
        }));

        const { error: insertError } = await supabase.from('recommendations').insert(payload);
        if (insertError) throw insertError;

        console.log(`[Recommender] Se guardaron ${payload.length} nuevas recomendaciones para userId: ${userId}`);
      }

    } catch (error) {
      console.error('Error al generar o guardar recomendaciones:', error);
    }
  }
};

module.exports = RecommendationService;