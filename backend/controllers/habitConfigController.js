// controllers/habitConfigController.js
const Habits = require('../models/Habits');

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
      const { data: achievements, error } = await supabase
        .from('achievements')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      
      res.json(achievements);
    } catch (error) {
      console.error('Error al obtener logros:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
};

module.exports = habitConfigController;