import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, deleteAccount } from '../services/profileApi';
import './Profile.css';

const Profile = () => {
   const { user, setUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Validaciones
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setMessage('Las nuevas contraseñas no coinciden');
      setLoading(false);
      return;
    }

    if (formData.newPassword && !formData.currentPassword) {
      setMessage('Debes ingresar tu contraseña actual para cambiarla');
      setLoading(false);
      return;
    }

    try {
      // Preparar datos para enviar al backend
      const updateData = {
        id: user.id,
        username: formData.username,
        email: formData.email
      };

      // Solo agregar campos de contraseña si se están cambiando
      if (formData.currentPassword && formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      // Llamar al backend
      const response = await updateProfile(updateData);

      // Actualizar el contexto del usuario
      setUser({
        ...user,
        username: formData.username,
        email: formData.email
      });

      setMessage('Perfil actualizado correctamente');
      
      // Resetear formulario
      setTimeout(() => {
        setIsEditing(false);
        setFormData({
          username: formData.username,
          email: formData.email,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setMessage('');
      }, 2000);

    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      
      if (error.response?.status === 401) {
        setMessage('Contraseña actual incorrecta');
      } else if (error.response?.data?.error) {
        setMessage(error.response.data.error);
      } else {
        setMessage('Error al actualizar el perfil. Intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      setLoading(true);

      const resp = await deleteAccount(user.id);

      setTimeout(() => {
        logout();
        setMessage('Cuenta eliminada correctamente');
      }, 1000);

    } catch (error) {
      console.error('Error al eliminar cuenta:', error);
      setMessage('Error al eliminar la cuenta');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="profile-container">Cargando...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>👤 Mi Perfil</h1>
        <p>Gestiona tu información personal y configuración de cuenta</p>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar">
            <div className="avatar-circle">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <h2>{user.username}</h2>
            <p className="user-role">{user.role}</p>
          </div>

          <div className="profile-stats">
            <div className="profile-stat">
              <span className="stat-value">{user.streak || 0}</span>
              <span className="stat-label">Días de racha</span>
            </div>
            <div className="profile-stat">
              <span className="stat-value">{user.total_points || 0}</span>
              <span className="stat-label">Puntos totales</span>
            </div>
            <div className="profile-stat">
              <span className="stat-value">Nvl. {Math.floor((user.total_points || 0) / 1000) + 1}</span>
              <span className="stat-label">Nivel actual</span>
            </div>
          </div>
        </div>

        <div className="profile-form-card">
          <div className="form-header">
            <h3>Información Personal</h3>
            {!isEditing ? (
              <button 
                className="edit-btn"
                onClick={() => setIsEditing(true)}
              >
                ✏️ Editar
              </button>
            ) : (
              <button 
                className="cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    username: user.username,
                    email: user.email,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                  });
                  setMessage('');
                }}
              >
                ❌ Cancelar
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-group">
              <label htmlFor="username">Nombre de usuario:</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'disabled' : ''}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email:</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'disabled' : ''}
              />
            </div>

            {isEditing && (
              <>
                <div className="password-section">
                  <h4>Cambiar contraseña</h4>
                  
                  <div className="form-group">
                    <label htmlFor="currentPassword">Contraseña actual:</label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      placeholder="Ingresa tu contraseña actual"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="newPassword">Nueva contraseña:</label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      placeholder="Mínimo 6 caracteres"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirmar nueva contraseña:</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repite la nueva contraseña"
                    />
                  </div>
                </div>
              </>
            )}

            {message && (
              <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
                {message}
              </div>
            )}

            {isEditing && (
              <button 
                type="submit" 
                className="save-btn"
                disabled={loading}
              >
                {loading ? '⏳ Guardando...' : '💾 Guardar cambios'}
              </button>
            )}
          </form>
        </div>

        <div className="account-actions">
          <h3>Acciones de cuenta</h3>
          <div className="action-buttons">
            <button 
              className="action-btn danger"
              onClick={handleDeleteAccount}
              disabled={loading}
            >
              {loading ? '⏳' : '🗑️'} Eliminar cuenta
            </button>
            <button className="action-btn warning">
              📤 Exportar datos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;