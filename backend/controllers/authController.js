const { supabase } = require('../config/supabaseClient');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const authController = {
  register: async (req, res) => {
    try {
      const { email, password, username, role = 'student' } = req.body;

      // Validaciones
      if (!email || !password || !username) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
      }

      // Hashear password
      const saltRounds = 10;
      const password_hash = await bcrypt.hash(password, saltRounds);

      // Insertar usuario en Supabase
      const { data, error } = await supabase
        .from('users')
        .insert([
          { 
            email, 
            password_hash, 
            username, 
            role,
            streak: 0,
            total_points: 0
          }
        ])
        .select();

      if (error) {
        if (error.code === '23505') {
          return res.status(400).json({ error: 'El email o username ya existen' });
        }
        throw error;
      }

      const user = data[0];

      // Generar JWT
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email,
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          streak: user.streak,
          total_points: user.total_points
        }
      });

    } catch (error) {
      console.error('Error en registro:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  getProfile: async (req, res) => {
    try {
      // req.user está disponible gracias al middleware authenticateToken
      res.json({ user: req.user });
    } catch (error) {
      console.error('Error obteniendo perfil:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const userId = req.user.userId;
      const { username, email } = req.body;

      // Actualizar usuario en Supabase
      const { data, error } = await supabase
        .from('users')
        .update({ username, email })
        .eq('id', userId)
        .select();

      if (error) throw error;

      res.json({
        message: 'Perfil actualizado exitosamente',
        user: data[0]
      });

    } catch (error) {
      console.error('Error actualizando perfil:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' });
      }

      // Buscar usuario en Supabase
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email);

      if (error) throw error;

      if (!users || users.length === 0) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const user = users[0];

      // Verificar password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      // Generar JWT
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email,
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          streak: user.streak,
          total_points: user.total_points
        }
      });

    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
};

module.exports = authController;