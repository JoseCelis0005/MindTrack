const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authController = {
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validar campos obligatorios
      if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' });
      }

      // Buscar usuario por email
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      // Verificar contraseña
      const isValidPassword = await User.comparePassword(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      // Generar token JWT (excluir password_hash del payload)
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email,
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      // Devolver respuesta exitosa (sin password_hash)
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
  },

  register: async (req, res) => {
    try {
      const { email, password, username, role = 'student' } = req.body;

      // Validaciones básicas
      if (!email || !password || !username) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
      }

      // Verificar si el usuario ya existe
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'El usuario ya existe' });
      }

      // Crear nuevo usuario
      const newUser = await User.create({ email, password, username, role });

      // Generar token JWT
      const token = jwt.sign(
        { 
          userId: newUser.id, 
          email: newUser.email,
          role: newUser.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          username: newUser.username,
          role: newUser.role,
          streak: 0,
          total_points: 0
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
      // Devolvemos solo la información segura del usuario
      const { password_hash, ...safeUser } = req.user;
      res.json({ user: safeUser });
    } catch (error) {
      console.error('Error obteniendo perfil:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }, // <-- La coma va aquí, separando las funciones
  
  updateProfile: async (req, res) => {
    try {
      const { userId } = req.user;
      const { username } = req.body;
  
      if (!username) {
        return res.status(400).json({ error: 'El nombre de usuario es requerido.' });
      }
  
      const updatedUser = await User.update(userId, { username });
  
      if (!updatedUser) {
        return res.status(404).json({ error: 'Usuario no encontrado.' });
      }
  
      // Excluimos el hash de la contraseña de la respuesta
      const { password_hash, ...safeUser } = updatedUser;

      res.json({
        message: 'Perfil actualizado exitosamente.',
        user: safeUser,
      });
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }, // <-- Se movió updateProfile aquí dentro
};

module.exports = authController;