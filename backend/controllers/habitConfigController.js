// controllers/habitConfigController.js
const Habits = require('../models/Habits');
const Achievement = require('../models/Achievement');

const habitConfigController = {
  // Obtener todos los hábitos
  getHabits: async (req, res) => {
    try {
      const habits = await Habits.getAllActive();
      res.json(habits);
    } catch (error) {
      console.error('Error al obtener hábitos:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  // Crear nuevo hábito
  createHabit: async (req, res) => {
    try {
      const habitData = req.body;
      
      // Validaciones básicas
      if (!habitData.name || !habitData.category || !habitData.input_type) {
        return res.status(400).json({ error: 'Nombre, categoría y tipo son requeridos' });
      }

      const habit = await Habits.create(habitData);
      res.status(201).json(habit);
    } catch (error) {
      console.error('Error al crear hábito:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  // Actualizar hábito
  updateHabit: async (req, res) => {
    try {
      const { id } = req.params;
      const habitData = req.body;

      const habit = await Habits.update(id, habitData);
      res.json(habit);
    } catch (error) {
      console.error('Error al actualizar hábito:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  // Eliminar (desactivar) hábito
  deleteHabit: async (req, res) => {
    try {
      const { id } = req.params;
      
      const habit = await Habits.deactivate(id);
      res.json({ message: 'Hábito desactivado correctamente', habit });
    } catch (error) {
      console.error('Error al desactivar hábito:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  getActiveHabits: async (req, res) => {
    try {
      const habits = await Habits.getAllActive();
      res.json(habits);
    } catch (error) {
      console.error('Error al obtener hábitos activos:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  // Obtener hábitos con logros
  getHabitsWithAchievements: async (req, res) => {
    try {
      const habits = await Habits.getWithAchievements();
      res.json(habits);
    } catch (error) {
      console.error('Error al obtener hábitos con logros:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  // Vincular logro a hábito
  linkAchievement: async (req, res) => {
    try {
      const { habitId, achievementId } = req.body;
      
      if (!habitId || !achievementId) {
        return res.status(400).json({ error: 'habitId y achievementId son requeridos' });
      }

      const habit = await Habits.linkAchievement(habitId, achievementId);
      res.json({ 
        message: 'Logro vinculado exitosamente', 
        habit 
      });
    } catch (error) {
      console.error('Error al vincular logro:', error);
      res.status(500).json({ error: error.message || 'Error interno del servidor' });
    }
  },

  // Desvincular logro de hábito
  unlinkAchievement: async (req, res) => {
    try {
      const { habitId, achievementId } = req.body;
      
      if (!habitId || !achievementId) {
        return res.status(400).json({ error: 'habitId y achievementId son requeridos' });
      }

      const habit = await Habits.unlinkAchievement(habitId, achievementId);
      res.json({ 
        message: 'Logro desvinculado exitosamente', 
        habit 
      });
    } catch (error) {
      console.error('Error al desvincular logro:', error);
      res.status(500).json({ error: error.message || 'Error interno del servidor' });
    }
  },

  // Obtener logros disponibles para un hábito
  getAvailableAchievements: async (req, res) => {
    try {
      const { habitId } = req.params;
      console.log('🟢 [1] Obteniendo logros para hábito:', habitId);
      
      if (!habitId) {
        console.log('❌ [2] habitId no proporcionado');
        return res.status(400).json({ error: 'habitId es requerido' });
      }

      console.log('🟢 [3] Llamando a Habits.getAvailableAchievements');
      const achievements = await Habits.getAvailableAchievements(habitId);
      
      console.log('✅ [4] Logros encontrados:', {
        available: achievements.available?.length || 0,
        linked: achievements.linked?.length || 0
      });
      
      res.json(achievements);
      
    } catch (error) {
      res.status(500).json({ 
        error: 'Error interno del servidor',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  createAchievement: async (req, res) => {
    try {
      const achievementData = req.body;
      
      if (!achievementData.name) {
        return res.status(400).json({ error: 'El nombre del logro es requerido' });
      }

      // Esta función debe existir en tu modelo
      const achievement = await Habits.createAchievement(achievementData);
      res.status(201).json(achievement);
      
    } catch (error) {
      res.status(500).json({ 
        error: 'Error interno del servidor',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  getAllAchievements: async (req, res) => {
    try {
      console.log('🟢 Obteniendo todos los logros');
      const achievements = await Achievement.getAll(); // Usa el modelo Achievement
      res.json(achievements);
    } catch (error) {
      console.error('Error al obtener logros:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

   // Obtener logros del usuario
  getUserAchievements: async (req, res) => {
    try {
      const { userId } = req.params;
      
      console.log('🟢 Obteniendo logros del usuario:', userId);
      
      // Obtener logros desbloqueados por el usuario
      const userAchievements = await Achievement.getUserAchievements(userId);

      // Obtener todos los logros para calcular progreso
      const allAchievements = await Achievement.getAll();

      // Calcular progreso para cada logro
      const achievementsWithProgress = allAchievements.map(achievement => {
        const userAchievement = userAchievements?.find(ua => ua.achievement_id === achievement.id);
        
        return {
          ...achievement,
          unlocked: !!userAchievement,
          unlocked_at: userAchievement?.unlocked_at,
          progress: calculateAchievementProgress(userId, achievement) // Función temporal
        };
      });

      res.json(achievementsWithProgress);
      
    } catch (error) {
      console.error('❌ Error al obtener logros del usuario:', error);
      res.status(500).json({ 
        error: 'Error interno del servidor',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  // Función temporal para calcular progreso - debes implementar la lógica real
  calculateAchievementProgress: (userId, achievement) => {
    // Por ahora retornamos un progreso aleatorio
    // Debes implementar la lógica real basada en los hábitos del usuario
    return Math.floor(Math.random() * 100);
  }
};

// Exporta la función calculateAchievementProgress para usarla en otros lugares
habitConfigController.calculateAchievementProgress = (userId, achievement) => {
  // Lógica temporal - implementa según tus necesidades
  const progressMap = {
    'Estudiante Constante': 75,
    'Deportista': 60,
    'Dormilón Saludable': 45,
    'Alimentación Balanceada': 30,
    'Mente Serena': 90
  };
  
  return progressMap[achievement.name] || Math.floor(Math.random() * 100);
};

module.exports = habitConfigController;