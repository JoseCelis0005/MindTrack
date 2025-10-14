// components/DynamicAchievements.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAllAchievements } from '../services/achievementsApi';
import './Achievements.css';

const Achievements = () => {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [userAchievements, setUserAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      // Obtener todos los logros disponibles
      const allAchievements = await getAllAchievements();
      setAchievements(allAchievements);

      // Aquí deberías cargar los logros del usuario desde tu API
      // Por ahora usamos datos mock
      const mockUserAchievements = allAchievements.map(achievement => ({
        ...achievement,
        unlocked: Math.random() > 0.5, // Simular algunos desbloqueados
        unlocked_at: Math.random() > 0.5 ? new Date() : null,
        progress: Math.floor(Math.random() * 100) // Progreso simulado
      }));
      setUserAchievements(mockUserAchievements);

    } catch (error) {
      console.error('Error cargando logros:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', name: 'Todos los Logros', icon: '🏆' },
    { id: 'study', name: 'Estudio', icon: '📚' },
    { id: 'exercise', name: 'Ejercicio', icon: '💪' },
    { id: 'sleep', name: 'Sueño', icon: '😴' },
    { id: 'diet', name: 'Alimentación', icon: '🍎' },
    { id: 'mental', name: 'Salud Mental', icon: '🧘‍♂️' },
    { id: 'consistency', name: 'Consistencia', icon: '🔥' }
  ];

  const filteredAchievements = selectedCategory === 'all' 
    ? userAchievements 
    : userAchievements.filter(ach => 
        ach.name.toLowerCase().includes(selectedCategory) || 
        ach.description.toLowerCase().includes(selectedCategory)
      );

  const getTotalUnlocked = () => {
    return userAchievements.filter(ach => ach.unlocked).length;
  };

  const getTotalPoints = () => {
    return userAchievements
      .filter(ach => ach.unlocked)
      .reduce((total, ach) => total + (ach.points_value || 0), 0);
  };

  if (loading) {
    return (
      <div className="achievements-loading">
        <div className="loading-spinner"></div>
        <p>Cargando tus logros...</p>
      </div>
    );
  }

  return (
    <div className="achievements-page">
      {/* Header */}
      <div className="achievements-header">
        <div className="header-content">
          <h1>🏆 Mis Logros</h1>
          <p>Logros desbloqueados a través de tus hábitos diarios</p>
        </div>
        
        <div className="progress-summary">
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">{getTotalUnlocked()}</span>
              <span className="stat-label">Logros Desbloqueados</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{userAchievements.length}</span>
              <span className="stat-label">Total de Logros</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{getTotalPoints()}</span>
              <span className="stat-label">Puntos de Logros</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categorías */}
      <div className="categories-section">
        <h3>Filtrar por Categoría</h3>
        <div className="categories-grid">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Logros */}
      <div className="achievements-grid">
        {filteredAchievements.map(achievement => (
          <AchievementCard 
            key={achievement.id} 
            achievement={achievement} 
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No hay logros en esta categoría</h3>
          <p>Completa más hábitos para desbloquear logros en esta categoría</p>
        </div>
      )}
    </div>
  );
};

const AchievementCard = ({ achievement }) => {
  const progress = achievement.progress || 0;
  const isUnlocked = achievement.unlocked;

  return (
    <div className={`achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
      <div className="achievement-header">
        <div className="achievement-icon">{achievement.icon}</div>
        <div className="achievement-info">
          <h3>{achievement.name}</h3>
          <p>{achievement.description}</p>
        </div>
        <div className="achievement-status">
          {isUnlocked ? (
            <span className="status-badge unlocked">✅ Desbloqueado</span>
          ) : (
            <span className="status-badge locked">🔒 Bloqueado</span>
          )}
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-text">
          <span>
            {isUnlocked ? '¡Completado!' : `${progress}% completado`}
          </span>
          <span>{achievement.points_value} puntos</span>
        </div>
        <div className="progress-bar">
          <div 
            className={`progress-fill ${isUnlocked ? 'completed' : ''}`}
            style={{ width: `${isUnlocked ? 100 : progress}%` }}
          ></div>
        </div>
      </div>

      {achievement.unlocked_at && (
        <div className="achievement-footer">
          <span className="unlocked-date">
            Desbloqueado el {new Date(achievement.unlocked_at).toLocaleDateString()}
          </span>
        </div>
      )}

      {!isUnlocked && (
        <div className="achievement-hint">
          <small>💡 Sigue registrando tus hábitos para desbloquear este logro</small>
        </div>
      )}
    </div>
  );
};

export default Achievements;