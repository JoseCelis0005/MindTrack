// models/Achievement.js
const  supabase  = require('../config/supabaseClient');

const Achievement = {

  findByName: async (name) => {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('name', name)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // Ignora el error "no encontrado"
    return data;
  },
  // Obtener todos los logros
  getAll: async () => {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .order('points_value', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Obtener un logro por ID
  getById: async (id) => {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Crear un nuevo logro
  create: async (achievementData) => {
    const { data, error } = await supabase
      .from('achievements')
      .insert([achievementData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Actualizar un logro
  update: async (id, achievementData) => {
    const { data, error } = await supabase
      .from('achievements')
      .update(achievementData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Eliminar un logro
  delete: async (id) => {
    const { error } = await supabase
      .from('achievements')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  }
};

module.exports = Achievement;