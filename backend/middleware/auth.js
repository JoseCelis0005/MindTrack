const jwt = require('jsonwebtoken');
const { supabase } = require('../config/supabaseClient');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    console.log('🔐 Token recibido:', token ? '✅ Presente' : '❌ Faltante');
    
    if (!token) {
      return res.status(401).json({ error: 'Token de acceso requerido' });
    }

    // DEBUG: Verificar la clave JWT
    console.log('🔑 JWT_SECRET existe:', !!process.env.JWT_SECRET);
    
    // Verificar el token JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔓 Token decodificado:', decoded);
    
    // Buscar usuario en Supabase
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, username, role, created_at, streak, total_points')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      console.log('❌ Usuario no encontrado en Supabase');
      return res.status(403).json({ error: 'Usuario no válido' });
    }

    console.log('✅ Usuario autenticado:', user.email);
    req.user = user;
    next();
    
  } catch (error) {
    console.error('❌ Error en autenticación:', error.message);
    console.error('📌 Stack:', error.stack);
    return res.status(403).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = authenticateToken;