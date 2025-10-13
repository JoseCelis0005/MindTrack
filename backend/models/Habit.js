const supabase = require('../config/supabaseClient');

const Habit = {
  /**
   * Busca una entrada de hábito para el usuario en la fecha actual
   */
  findTodayByUserId: async (userId) => {
    const today = new Date().toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from('daily_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('entry_date', today)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 es "no encontrado"
      console.error('Error al buscar entrada de hoy:', error);
      throw error;
    }
    
    return data; // Retorna null si no encuentra
  },

  /**
   * Crea una nueva entrada de hábito
   */
  create: async (habitData) => {
    const { data, error } = await supabase
      .from('daily_entries')
      .insert([habitData])
      .select()
      .single();

    if (error) {
      console.error('Error al crear la entrada de hábito:', error);
      throw error;
    }
    return data;
  },
  
  update: async (id, habitData) => {
    const { data, error } = await supabase
      .from('daily_entries')
      .update(habitData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar la entrada de hábito:', error);
      throw error;
    }
    return data;
  }
};

module.exports = Habit;