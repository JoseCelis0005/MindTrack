import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Bienvenido a MindForge</h1>
        <p>Gestiona tus hábitos y mejora tu bienestar</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Racha Actual</h3>
          <p className="stat-number">{user?.streak || 0}</p>
          <p>días consecutivos</p>
        </div>
        
        <div className="stat-card">
          <h3>Puntos Totales</h3>
          <p className="stat-number">{user?.total_points || 0}</p>
          <p>puntos acumulados</p>
        </div>
        
        <div className="stat-card">
          <h3>Tu Rol</h3>
          <p className="stat-role">{user?.role}</p>
          <p>en el sistema</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <h2>¿Qué te gustaría hacer?</h2>
        <div className="action-buttons">
          <button className="action-button primary">
            Registrar mis hábitos de hoy
          </button>
          <button className="action-button secondary">
            Ver mi progreso
          </button>
          <button className="action-button tertiary">
            Ver mis logros
          </button>
          {user?.role === 'admin' && (
            <button className="action-button admin">
              Panel de Administración
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;