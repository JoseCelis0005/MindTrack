// controllers/habitController.js

const supabase = require('../config/supabaseClient');
const GamificationService = require('../models/GamificationService');
const User = require('../models/User');

const habitController = {
  recordHabits: async (req, res) => {
    // --- SOPLÓN #1: ¿La función se está ejecutando? ---
    console.log('\n--- [habitController] La función recordHabits FUE LLAMADA. ---');
    try {
      const { userId, ...habits } = req.body;
      console.log(`[LOG] Recibido registro para userId: ${userId}`);
      const today = new Date().toISOString().split('T')[0];

      // Verificamos si ya existe una entrada para hoy
      const { data: existingEntry, error: selectError } = await supabase
        .from('daily_entries').select('id').eq('user_id', userId).eq('entry_date', today).single();
      
      if (selectError && selectError.code !== 'PGRST116') throw selectError;

      let entry;
      let updatedUserStats;

      if (existingEntry) {
        // --- SOPLÓN #2: ¿Entró en el bloque de ACTUALIZAR? ---
        console.log('[LOG] La entrada para hoy YA EXISTE. Se procederá a actualizar.');
        
        const { data, error } = await supabase.from('daily_entries').update(habits).eq('id', existingEntry.id).select().single();
        if (error) throw error;
        entry = data;

        updatedUserStats = await User.findById(userId);
        console.log('[LOG] Datos actualizados, no se llama a GamificationService.');

      } else {
        // --- SOPLÓN #3: ¿Entró en el bloque de CREAR? ---
        console.log('[LOG] La entrada para hoy NO EXISTE. Se procederá a crear una nueva.');
        
        const { data, error } = await supabase.from('daily_entries').insert({ user_id: userId, entry_date: today, ...habits }).select().single();
        if (error) throw error;
        entry = data;
        
        const pointsFromHabit = 50;
        updatedUserStats = await User.updateStats(userId, pointsFromHabit);
        console.log('[LOG] Puntos y racha actualizados a través del modelo User.');

        // --- SOPLÓN #4: ¿Está a punto de llamar al servicio? ---
        console.log('--- ¡A punto de llamar a GamificationService! ---');
        await GamificationService.checkAndAwardAchievements(userId);
        console.log('--- ¡Llamada a GamificationService completada! ---');
      }

      res.status(200).json({
        message: 'Hábitos registrados exitosamente.',
        entry,
        updatedUser: {
          streak: updatedUserStats.streak,
          total_points: updatedUserStats.total_points,
        }
      });

    } catch (error) {
      console.error('--- [ERROR GRAVE en habitController] ---', error);
      res.status(500).json({ error: 'Error interno del servidor.' });
    }
  },
};

module.exports = habitController;