const supabase = require('../config/supabaseClient');

const Habit = {
  /**
   * Crea una nueva entrada de hábito en la base de datos.
   * @param {object} habitData - Los datos del hábito a registrar.
   * @returns {object} La entrada de hábito recién creada.
   */
  create: async (habitData) => {
    const {
      user_id,
      stress_level,
      study_hours,
      sleep_hours,
      exercise_minutes,
      diet_quality,
    } = habitData;

    const { data, error } = await supabase
      .from('daily_entries')
      .insert([{
        user_id,
        stress_level,
        study_hours,
        sleep_hours,
        exercise_minutes,
        diet_quality,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error al crear la entrada de hábito:', error);
      throw error;
    }
    return data;
  },
};

module.exports = Habit;