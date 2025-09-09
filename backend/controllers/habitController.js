const Habit = require('../models/Habit');
const User = require('../models/User'); // Asumimos que tienes un modelo de usuario para actualizar puntos/racha

const habitController = {
  recordHabits: async (req, res) => {
    try {
      // 1. Obtener el ID del usuario desde el token (inyectado por el middleware de autenticación)
      const { userId } = req.user;

      // 2. Extraer los datos de los hábitos del cuerpo de la petición
      const {
        stress_level,
        study_hours,
        sleep_hours,
        exercise_minutes,
        diet_quality,
      } = req.body;
      
      // 3. Crear el objeto de datos para la base de datos
      const habitData = {
        user_id: userId,
        entry_date: new Date(), // La fecha actual
        stress_level,
        study_hours,
        sleep_hours,
        exercise_minutes,
        diet_quality,
      };

      // 4. Guardar la nueva entrada en la base de datos usando el modelo
      const newEntry = await Habit.create(habitData);

      // 5. (Opcional pero recomendado) Calcular puntos y actualizar racha del usuario
      const pointsEarned = 50; // Puntos base por registrar
      // Aquí podrías añadir lógica para dar más puntos (ej. por horas de estudio)
      
      const updatedUser = await User.updateStats(userId, pointsEarned);

      // 6. Enviar una respuesta exitosa al frontend
      res.status(201).json({
        message: 'Hábitos registrados exitosamente.',
        entry: newEntry,
        updatedUser: { // Envía los datos actualizados del usuario
            streak: updatedUser.streak,
            total_points: updatedUser.total_points,
        }
      });

    } catch (error) {
      console.error('Error al registrar hábitos:', error);
      res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = habitController;
