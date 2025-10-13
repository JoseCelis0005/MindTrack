const supabase = require('../config/supabaseClient');
const User = require('../models/User');

const adminController = {
    // Obtener todos los usuarios
    getUsers: async (req, res) => {
        try {
            const today = new Date().toISOString().split('T')[0];
            
            const { data: users, error } = await supabase
                .from('users')
                .select('id, username, email, role, streak, total_points, created_at')
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error al obtener usuarios:', error);
                return res.status(500).json({ message: 'Error al obtener usuarios' });
            }

            const { data: activeUsers, error: activeError } = await supabase
                .from('daily_entries')
                .select('user_id')
                .eq('entry_date', today)
                .not('user_id', 'is', null);

            if (activeError) {
                console.error('Error al obtener usuarios activos:', activeError);
            }

            const activeUserIds = new Set();
            if (activeUsers) {
                activeUsers.forEach(entry => {
                activeUserIds.add(entry.user_id);
                });
            }

            // Formato para frontend
            const formattedUsers = users.map(user => ({
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                streak: user.streak || 0,
                total_points: user.total_points || 0,
                created_at: user.created_at,
                has_entries_today: activeUserIds.has(user.id),
                last_login: user.created_at // temporal
            }));

            res.json(formattedUsers);
        } catch (error) {
            console.error('Error en getUsers:', error);
            res.status(500).json({ message: 'Error interno del servidor' });
        }
    },

    // Eliminar usuario
    deleteUser: async (req, res) => {
        try {
            const { id } = req.body;

            // No permitir que un admin se elimine a sí mismo
            if (id === req.user.id) {
                return res.status(400).json({ message: 'No puedes eliminarte a ti mismo' });
            }

            const user = await User.findByIdAndDelete(id);

            if (!user) {
                return res.status(404).json({ message: 'Usuario no encontrado' });
            }

            res.json({ message: 'Usuario eliminado correctamente' });
            } catch (error) {
            console.error('Error deleting user:', error);
            res.status(500).json({ message: 'Error interno del servidor' });
            }
        }
    };

module.exports = adminController;