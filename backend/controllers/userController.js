const User = require('../models/User');

const userController = {
  getAllUsers: async (req, res) => {
    try {
      const users = await User.findAll();
      res.json({ users });
    } catch (error) {
      console.error('Error al obtener todos los usuarios:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  updateUserRole: async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;

      // Validación simple del rol
      if (!['student', 'admin'].includes(role)) {
        return res.status(400).json({ error: 'Rol no válido.' });
      }

      // Evitar que un admin se quite el rol a sí mismo si es el único
      // (Lógica más avanzada podría ser necesaria aquí)

      const updatedUser = await User.updateRole(id, role);

      if (!updatedUser) {
        return res.status(404).json({ error: 'Usuario no encontrado.' });
      }

      res.json({ message: 'Rol actualizado exitosamente.', user: updatedUser });
    } catch (error) {
      console.error('Error al actualizar el rol del usuario:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },
};

module.exports = userController;
