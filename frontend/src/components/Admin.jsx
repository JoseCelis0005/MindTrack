import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUsers, deleteUser } from '../services/usersApi';
import './Admin.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  // Datos de ejemplo (simulando respuesta de API)
  const mockUsers = [
    {
      id: 1,
      username: 'maria_garcia',
      email: 'maria@uts.edu.co',
      role: 'student',
      streak: 15,
      total_points: 4280,
      created_at: '2024-01-15',
      last_login: '2024-03-20'
    },
    {
      id: 2,
      username: 'carlos_rodriguez',
      email: 'carlos@uts.edu.co',
      role: 'student',
      streak: 8,
      total_points: 2150,
      created_at: '2024-02-10',
      last_login: '2024-03-20'
    },
    {
      id: 3,
      username: 'ana_martinez',
      email: 'ana@uts.edu.co',
      role: 'student',
      streak: 22,
      total_points: 5670,
      created_at: '2024-01-05',
      last_login: '2024-03-19'
    },
    {
      id: 4,
      username: 'juan_perez',
      email: 'juan@uts.edu.co',
      role: 'admin',
      streak: 30,
      total_points: 8900,
      created_at: '2024-01-01',
      last_login: '2024-03-20'
    },
    {
      id: 5,
      username: 'laura_sanchez',
      email: 'laura@uts.edu.co',
      role: 'student',
      streak: 5,
      total_points: 1200,
      created_at: '2024-03-01',
      last_login: '2024-03-20'
    }
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        // Obtener el token del contexto de autenticación
        const token = user.token; // Asegúrate de que tu AuthContext provea el token
        const usersData = await getUsers();
        setUsers(usersData);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Error al cargar los usuarios');
        setLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  // Filtrar y ordenar usuarios
  const filteredUsers = users
    .filter(user => {
      const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (sortField === 'created_at' || sortField === 'last_login') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getRoleBadge = (role) => {
    const roleStyles = {
      admin: { bg: '#dc2626', text: 'Administrador' },
      student: { bg: '#2563eb', text: 'Estudiante' }
    };
    
    const style = roleStyles[role] || { bg: '#6b7280', text: role };
    
    return (
      <span 
        className="role-badge"
        style={{ backgroundColor: style.bg }}
      >
        {style.text}
      </span>
    );
  };

  const getStatusBadge = (lastLogin) => {
    const lastLoginDate = new Date(lastLogin);
    const today = new Date();
    const diffDays = Math.floor((today - lastLoginDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return { text: 'Conectado hoy', color: '#16a34a' };
    if (diffDays === 1) return { text: 'Conectado ayer', color: '#16a34a' };
    if (diffDays <= 7) return { text: `Hace ${diffDays} días`, color: '#ca8a04' };
    return { text: 'Inactivo', color: '#dc2626' };
  };

  if (user?.role !== 'admin') {
    return (
      <div className="admin-dashboard">
        <div className="access-denied">
          <h2>⛔ Acceso Denegado</h2>
          <p>No tienes permisos para acceder al panel de administración.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-content">
          <h1>👨‍💼 Panel de Administración</h1>
          <p>Gestiona y monitorea los usuarios registrados en MindTrack</p>
        </div>
        <div className="admin-stats">
          <div className="stat-card">
            <span className="stat-number">{users.length}</span>
            <span className="stat-label">Usuarios Totales</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'student').length}</span>
            <span className="stat-label">Estudiantes</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'admin').length}</span>
            <span className="stat-label">Administradores</span>
          </div>
        </div>
      </div>

      {/* Controles de Filtrado */}
      <div className="admin-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <select 
            value={filterRole} 
            onChange={(e) => setFilterRole(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todos los roles</option>
            <option value="student">Estudiantes</option>
            <option value="admin">Administradores</option>
          </select>
          
          <select 
            value={`${sortField}-${sortOrder}`} 
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortField(field);
              setSortOrder(order);
            }}
            className="sort-select"
          >
            <option value="created_at-desc">Más recientes primero</option>
            <option value="created_at-asc">Más antiguos primero</option>
            <option value="total_points-desc">Más puntos primero</option>
            <option value="total_points-asc">Menos puntos primero</option>
            <option value="streak-desc">Mayor racha primero</option>
            <option value="streak-asc">Menor racha primero</option>
          </select>
        </div>
      </div>

      {/* Tabla de Usuarios */}
      <div className="users-table-container">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando usuarios...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p>❌ {error}</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <p>📭 No se encontraron usuarios</p>
            <small>Intenta con otros términos de búsqueda</small>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('username')}>
                  Usuario {sortField === 'username' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('email')}>
                  Email {sortField === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('role')}>
                  Rol {sortField === 'role' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('streak')}>
                  Racha {sortField === 'streak' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('total_points')}>
                  Puntos {sortField === 'total_points' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('created_at')}>
                  Registro {sortField === 'created_at' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('last_login')}>
                  Última conexión {sortField === 'last_login' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const status = getStatusBadge(user.last_login);
                return (
                  <tr key={user.id}>
                    <td>
                      <div className="user-info">
                        <span className="username">{user.username}</span>
                      </div>
                    </td>
                    <td>
                      <span className="user-email">{user.email}</span>
                    </td>
                    <td>{getRoleBadge(user.role)}</td>
                    <td>
                      <span className="streak-badge">
                        🔥 {user.streak} días
                      </span>
                    </td>
                    <td>
                      <span className="points-badge">
                        ⭐ {user.total_points.toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className="date-info">
                        {new Date(user.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span className="date-info">
                        {new Date(user.last_login).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: status.color }}
                      >
                        {status.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Resumen */}
      <div className="admin-summary">
        <h3>📊 Resumen General</h3>
        <div className="summary-grid">
          <div className="summary-card">
            <span className="summary-number">
              {Math.max(...users.map(u => u.streak))}
            </span>
            <span className="summary-label">Racha más larga</span>
          </div>
          <div className="summary-card">
            <span className="summary-number">
              {Math.max(...users.map(u => u.total_points))}
            </span>
            <span className="summary-label">Máximo de puntos</span>
          </div>
          <div className="summary-card">
            <span className="summary-number">
              {users.filter(u => new Date(u.last_login).toDateString() === new Date().toDateString()).length}
            </span>
            <span className="summary-label">Activos hoy</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;