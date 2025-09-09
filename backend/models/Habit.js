const db = require('../config/db'); // Tu archivo de conexión a la base de datos

const Habit = {
  create: async (habitData) => {
    const {
      user_id,
      entry_date,
      stress_level,
      study_hours,
      sleep_hours,
      exercise_minutes,
      diet_quality,
    } = habitData;

    // Consulta SQL parametrizada para evitar inyección SQL
    const query = `
      INSERT INTO daily_entries (user_id, entry_date, stress_level, study_hours, sleep_hours, exercise_minutes, diet_quality)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    
    const values = [
      user_id,
      entry_date,
      stress_level,
      study_hours,
      sleep_hours,
      exercise_minutes,
      diet_quality,
    ];

    try {
      const { rows } = await db.query(query, values);
      return rows[0];
    } catch (error) {
      console.error('Error al insertar en daily_entries:', error);
      throw error;
    }
  },
};

module.exports = Habit;
