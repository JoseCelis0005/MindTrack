const supabase = require('../config/supabaseClient');
const bcrypt = require('bcryptjs');
const Level = require('./Level');

class User {
  /**
   * Busca un usuario por su email.
   * @param {string} email - El email del usuario.
   * @returns {object|null} El objeto de usuario o null si no se encuentra.
   */
  static async findByEmail(email) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = 'single row not found'
      console.error('Error al buscar usuario por email:', error);
      throw error;
    }
    return data;
  }

  /**
   * Busca un usuario por su ID.
   * @param {number} id - El ID del usuario.
   * @returns {object|null} El objeto de usuario (sin el hash de la contraseña) o null.
   */
  static async findById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, username, role, created_at, streak, total_points')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error al buscar usuario por ID:', error);
      throw error;
    }
    return data;
  }

  /**
   * Crea un nuevo usuario en la base de datos.
   * @param {object} userData - Datos del usuario (email, password, username, role).
   * @returns {object} El objeto del nuevo usuario creado.
   */
  static async create(userData) {
    const { email, password, username, role = 'student' } = userData;
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const { data, error } = await supabase
      .from('users')
      .insert([
        { email, password_hash, username, role }
      ])
      .select('id, email, username, role, created_at')
      .single();

    if (error) {
      console.error('Error al crear usuario:', error);
      throw error;
    }
    return data;
  }

  /**
   * Actualiza los datos de un usuario (por ahora, solo el username).
   * @param {number} id - El ID del usuario.
   * @param {object} userData - Los datos a actualizar (ej: { username: 'nuevoNombre' }).
   * @returns {object} El objeto del usuario actualizado.
   */
  static async update(id, userData) {
    const { username } = userData;
    const { data, error } = await supabase
      .from('users')
      .update({ username: username, updated_at: new Date() })
      .eq('id', id)
      .select('id, email, username, role, created_at, streak, total_points')
      .single();

    if (error) {
      console.error('Error al actualizar usuario:', error);
      throw error;
    }
    return data;
  }

  /**
   * Actualiza las estadísticas (puntos y racha) de un usuario llamando a una función de la base de datos (RPC).
   * @param {number} userId - El ID del usuario a actualizar.
   * @param {number} pointsEarned - La cantidad de puntos a añadir.
   * @returns {object} Un objeto con la nueva racha y el total de puntos.
   */
  static async updateStats(userId, pointsEarned) {
    const { data, error } = await supabase.rpc(
      'update_user_stats_on_habit_record',
      {
        p_user_id: userId,
        p_points_to_add: pointsEarned
      }
    );

    if (error) {
      console.error('Error al actualizar estadísticas del usuario (RPC):', error);
      throw error;
    }
    return data[0];
  }
  
  /**
   * Añade puntos de logros al total de un usuario.
   * @param {number} userId - El ID del usuario.
   * @param {number} pointsToAdd - La cantidad de puntos a añadir.
   * @returns {object} Objeto con el nuevo total de puntos.
   */
  static async addAchievementPoints(userId, pointsToAdd) {
    const currentUser = await this.findById(userId);
    if (!currentUser) throw new Error('Usuario no encontrado para sumar puntos.');
    
    const newTotalPoints = currentUser.total_points + pointsToAdd;

    const { data, error } = await supabase
      .from('users')
      .update({ total_points: newTotalPoints })
      .eq('id', userId)
      .select('id, total_points')
      .single();

    if (error) {
      console.error('Error al añadir puntos de logro:', error);
      throw error;
    }
    return data;
  }

  /**
   * Compara una contraseña en texto plano con un hash.
   * @param {string} plainPassword - La contraseña sin encriptar.
   * @param {string} hashedPassword - El hash de la contraseña guardado en la BD.
   * @returns {boolean} True si las contraseñas coinciden.
   */
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Obtiene una lista de todos los usuarios.
   * @returns {Array} Un array de objetos de usuario.
   */
  static async findAll() {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, email, role, streak, total_points, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al obtener todos los usuarios:', error);
      throw error;
    }
    return data;
  }

  static async updateStats(userId, pointsEarned) {
    try {
      // Primero obtener el usuario actual
      const { data: currentUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (fetchError) throw fetchError;

      // Calcular nuevos valores
      const newTotalPoints = (currentUser.total_points || 0) + pointsEarned;
      const newStreak = (currentUser.streak || 0) + 1;

      console.log(`🔄 Actualizando stats del usuario ${userId}: +${pointsEarned} puntos, nueva racha: ${newStreak}`);

      // Determinar nuevo nivel basado en puntos
      const newLevelData = await Level.getByPoints(newTotalPoints);
      const currentLevel = newLevelData ? newLevelData.level_number : (currentUser.current_level || 1);

      console.log(`📊 Actualizando stats - Usuario: ${userId}, Puntos: +${pointsEarned}, Total: ${newTotalPoints}, Nivel: ${currentLevel}`);

      // Actualizar usuario
      const { data, error } = await supabase
        .from('users')
        .update({
          total_points: newTotalPoints,
          streak: newStreak,
          current_level: currentLevel,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select('id, username, email, role, streak, total_points, current_level, created_at')
        .single();

      if (error) throw error;

      // Verificar si hubo cambio de nivel
      if (newLevelData && newLevelData.level_number !== (currentUser.current_level || 1)) {
        console.log(`🎉 Usuario ${userId} subió al nivel ${newLevelData.level_number}`);
        // Aquí podrías llamar a ActivityService.recordLevelUp si lo necesitas
      }

      return data;

    } catch (error) {
      console.error('Error en updateStats:', error);
      throw error;
    }
  }

  /**
   * Obtiene información completa del usuario incluyendo datos del nivel
   */
  static async findByIdWithLevel(id) {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error al buscar usuario por ID:', error);
      throw error;
    }

    if (!user) return null;

    // Obtener información del nivel actual
    if (user.current_level) {
      const levelData = await Level.getByLevelNumber(user.current_level);
      user.level_data = levelData;
    }

    // Obtener siguiente nivel
    if (user.current_level) {
      const nextLevel = await Level.getNextLevel(user.current_level);
      user.next_level_data = nextLevel;
    }

    return user;
  }

  /**
   * Actualiza solo el nivel del usuario
   */
  static async updateLevel(userId, newLevel) {
    const { data, error } = await supabase
      .from('users')
      .update({
        current_level: newLevel,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

}

module.exports = User;