import React, { useState, useEffect } from 'react';
import { getAllUsers, updateUserRole } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './UserManagement.css';
import { Link } from 'react-router-dom';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user: adminUser } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await getAllUsers();
        // No mostrar al admin actual en la lista para evitar que se quite el rol a sí mismo
        setUsers(response.data.users.filter(u => u.id !== adminUser.id));
      } catch (err) {
        setError('Error al cargar los usuarios.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [adminUser.id]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      setError('');
      setSuccess('');
      await updateUserRole(userId, newRole);
      
      // Actualizar el estado local del usuario modificado
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      setSuccess(`Rol del usuario actualizado a "${newRole}".`);
      
      // Limpiar mensaje de éxito después de unos segundos
      setTimeout(() => setSuccess(''), 3000);

    } catch (err) {
      setError('Error al actualizar el rol del usuario.');
    }
  };

  if (loading) {
    return <div>Cargando usuarios...</div>;
  }

  return (
    <div className="admin-container">
      <div className="admin-card">
        <Link to="/dashboard" className="back-link">&larr; Volver al Dashboard</Link>
        <h2>Gestión de Usuarios</h2>
        <p>Asigna y modifica los roles de los usuarios del sistema.</p>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="user-list">
          <table>
            <thead>
              <tr>
                <th>Nombre de Usuario</th>
                <th>Email</th>
                <th>Rol Actual</th>
                <th>Cambiar Rol</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  </td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="role-select"
                    >
                      <option value="student">student</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
