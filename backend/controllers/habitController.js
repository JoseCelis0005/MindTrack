// Importamos el módulo. Puede ser el cliente directamente o un objeto que lo contiene.
const supabaseModule = require('../config/supabaseClient');
// Nos aseguramos de obtener el cliente de Supabase real, sin importar cómo fue exportado.
const supabase = supabaseModule.supabase || supabaseModule;

const habitController = {
  recordHabits: async (req, res) => {
    try {
      const {
        userId,
        stress_level,
        study_hours,
        sleep_hours,
        exercise_minutes,
        diet_quality,
      } = req.body;

      const today = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD

      // 1. Verificar si ya existe una entrada para este usuario hoy.
      const { data: existingEntry, error: selectError } = await supabase
        .from('daily_entries')
        .select('id')
        .eq('user_id', userId)
        .eq('entry_date', today)
        .single();

      // Ignoramos el error 'PGRST116' que significa "no se encontraron filas", lo cual es esperado.
      if (selectError && selectError.code !== 'PGRST116') {
        throw selectError;
      }

      let entry;
      let updatedUserStats;

      const habitPayload = {
        user_id: userId,
        entry_date: today,
        stress_level,
        study_hours,
        sleep_hours,
        exercise_minutes,
        diet_quality: String(diet_quality),
      };

      if (existingEntry) {
        // --- ACTUALIZAR ENTRADA EXISTENTE ---
        // La entrada ya existe, solo la actualizamos. No se suman puntos ni racha.
        const { data: updatedEntry, error: updateEntryError } = await supabase
          .from('daily_entries')
          .update(habitPayload)
          .eq('id', existingEntry.id)
          .select()
          .single();
        
        if (updateEntryError) throw updateEntryError;
        entry = updatedEntry;

        // Obtenemos las estadísticas actuales para devolverlas al frontend.
        const { data: currentUserStats, error: userError } = await supabase
          .from('users')
          .select('total_points, streak')
          .eq('id', userId)
          .single();

        if (userError) throw userError;
        updatedUserStats = currentUserStats;

      } else {
        // --- INSERTAR NUEVA ENTRADA ---
        // No existe entrada, así que la creamos y actualizamos las estadísticas.
        const { data: newEntry, error: insertError } = await supabase
          .from('daily_entries')
          .insert(habitPayload)
          .select()
          .single();

        if (insertError) throw insertError;
        entry = newEntry;

        // Ahora actualizamos los puntos y la racha del usuario.
        const { data: currentUser, error: userError } = await supabase
          .from('users')
          .select('total_points, streak')
          .eq('id', userId)
          .single();
        
        if (userError) throw userError;

        const pointsEarned = 50;
        const newTotalPoints = currentUser.total_points + pointsEarned;
        const newStreak = currentUser.streak + 1;

        const { data: statsAfterUpdate, error: updateStatsError } = await supabase
          .from('users')
          .update({
            total_points: newTotalPoints,
            streak: newStreak,
          })
          .eq('id', userId)
          .select('total_points, streak')
          .single();
          
        if (updateStatsError) throw updateStatsError;
        updatedUserStats = statsAfterUpdate;
      }

      // 4. Enviar una respuesta exitosa al frontend.
      res.status(200).json({ // Usamos 200 OK ya que puede ser una actualización o creación.
        message: 'Hábitos registrados exitosamente.',
        entry: entry,
        updatedUser: {
          streak: updatedUserStats.streak,
          total_points: updatedUserStats.total_points,
        }
      });

    } catch (error) {
      console.error('Error al registrar hábitos:', error);
      res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = habitController;