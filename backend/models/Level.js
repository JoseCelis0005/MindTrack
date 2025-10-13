const supabase = require('../config/supabaseClient');

const Level = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('levels')
      .select('*')
      .order('level_number', { ascending: true });

    if (error) throw error;
    return data;
  },

  getByPoints: async (points) => {
    const { data, error } = await supabase
      .from('levels')
      .select('*')
      .lte('min_points', points)
      .gte('max_points', points)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  getByLevelNumber: async (levelNumber) => {
    const { data, error } = await supabase
      .from('levels')
      .select('*')
      .eq('level_number', levelNumber)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  getNextLevel: async (currentLevel) => {
    const { data, error } = await supabase
      .from('levels')
      .select('*')
      .gt('level_number', currentLevel)
      .order('level_number', { ascending: true })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  getPreviousLevel: async (currentLevel) => {
    const { data, error } = await supabase
      .from('levels')
      .select('*')
      .lt('level_number', currentLevel)
      .order('level_number', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }
};

module.exports = Level;