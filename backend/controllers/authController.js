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
      
      if (!req.user) {
        return res.status(401).json({ error: 'Usuario no autenticado' });
      }

      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, username, role, created_at, streak, total_points')
        .eq('id', req.user.userId)
        .single();

      if (error) {
        console.error('Error buscando usuario en Supabase:', error);
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      if (!user) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      res.json({ 
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          streak: user.streak,
          total_points: user.total_points,
          created_at: user.created_at
        }
      });

    } catch (error) {
      console.error('Error en getProfile:', error);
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
  },

  updateProfile: async (req, res) => {
    try {
      const { id, username, email, currentPassword, newPassword } = req.body;

      console.log('📨 Datos recibidos para actualizar:', { id, username, email });

      // Verificar si el usuario existe
      const { data: existingUser, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();

      if (userError || !existingUser) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      // Verificar contraseña actual si se quiere cambiar la contraseña
      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ error: 'La contraseña actual es requerida' });
        }

        // Verificar contraseña actual
        const isValidPassword = await bcrypt.compare(currentPassword, existingUser.password_hash);
        if (!isValidPassword) {
          return res.status(401).json({ error: 'Contraseña actual incorrecta' });
        }

        // Hashear nueva contraseña
        const saltRounds = 10;
        const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

        // Actualizar usuario con nueva contraseña
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          .update({ 
            username, 
            email, 
            password_hash: newPasswordHash
            //updated_at: new Date().toISOString()
          })
          .eq('id', id)
          .select('id, username, email, role, streak, total_points, created_at');

        if (updateError) {
          console.error('Error updating user:', updateError);
          return res.status(400).json({ error: 'Error al actualizar el usuario' });
        }

        return res.json({ 
          message: 'Perfil y contraseña actualizados correctamente',
          user: updatedUser[0]
        });
      }

      // Actualizar solo username y email (sin cambiar contraseña)
      const { data: updatedUser, error: updateError } = await supabase
        .from('users')
        .update({ 
          username, 
          email
          //updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select('id, username, email, role, streak, total_points, created_at');

      if (updateError) {
        console.error('Error updating user:', updateError);
        return res.status(400).json({ error: 'Error al actualizar el usuario' });
      }

      res.json({ 
        message: 'Perfil actualizado correctamente',
        user: updatedUser[0]
      });

    } catch (error) {
      console.error('Error en update profile:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  deleteProfile: async (req, res) => {
    try {
      const { id } = req.body;

      // Eliminar usuario de la base de datos
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting user:', error);
        return res.status(500).json({ error: 'Error al eliminar la cuenta' });
      }

      res.json({ message: 'Cuenta eliminada correctamente' });

    } catch (error) {
      console.error('Error deleting account:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
};

module.exports = authController;