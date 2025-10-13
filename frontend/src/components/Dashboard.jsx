import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProcess } from '../services/processApi';
import './Dashboard.css';

// --- Componente de Progreso con Barra ---
const ProgressBar = ({ current, max, height = 12, showText = true }) => {
  const percentage = (current / max) * 100;
  
  return (
    <div className="progress-bar-container">
      {showText && (
        <div className="progress-text">
          <span>{current} / {max} puntos</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="progress-bar" style={{ height: `${height}px` }}>
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

// --- Componente de Logros ---
const AchievementBadge = ({ icon, title, description, unlocked }) => (
  <div className={`achievement-badge ${unlocked ? 'unlocked' : 'locked'}`}>
    <div className="achievement-icon">{icon || '🏆'}</div>
    <div className="achievement-info">
      <h4>{title}</h4>
      <p>{description}</p>
    </div>
    <div className="achievement-status">
      {unlocked ? '✅' : '🔒'}
    </div>
  </div>
);

// --- Componente HabitTracker ---
const HabitTracker = ({ onHabitsRecorded, onCancel }) => {
  const [habits, setHabits] = useState([
    { id: 1, name: 'Meditar 10 minutos', completed: true },
    { id: 2, name: 'Ejercicio 30 min', completed: false },
    { id: 3, name: 'Leer 1 capítulo', completed: true },
    { id: 4, name: 'Dormir 8 horas', completed: false },
    { id: 5, name: 'Alimentación saludable', completed: true }
  ]);

  const toggleHabit = (id) => {
    setHabits(habits.map(habit => 
      habit.id === id ? { ...habit, completed: !habit.completed } : habit
    ));
  };

  const completedCount = habits.filter(h => h.completed).length;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>📊 Registrar Hábitos Diarios</h2>
          <button onClick={onCancel} className="close-button">×</button>
        </div>
        
        <div className="habits-container">
          <div className="habits-progress">
            <span>{completedCount} de {habits.length} hábitos completados</span>
            <ProgressBar current={completedCount} max={habits.length} height={8} showText={false}/>
          </div>
          
          <div className="habits-list">
            {habits.map(habit => (
              <label key={habit.id} className="habit-item">
                <input
                  type="checkbox"
                  checked={habit.completed}
                  onChange={() => toggleHabit(habit.id)}
                  className="habit-checkbox"
                />
                <span className="habit-text">{habit.name}</span>
                <span className="checkmark"></span>
              </label>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={onCancel} className="btn-secondary">
            Cancelar
          </button>
          <button 
            onClick={() => onHabitsRecorded({ 
              streak: 1, // Esto se actualizará desde el usuario real
              total_points: 0 // Esto se actualizará desde el usuario real
            })} 
            className="btn-primary"
          >
            ✅ Registrar y ganar {completedCount * 20} puntos
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user, setUser } = useAuth();
  const [showHabitTracker, setShowHabitTracker] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loadingStats, setLoadingStats] = useState(true);
  const [userStats, setUserStats] = useState({
    username: user?.username || user?.name || 'Usuario',
    email: user?.email || '',
    role: user?.role || 'user',
    streak: 0,
    total_points: 0,
    level: 1,
    next_level: 1000,
    weekly_success: 0,
    achievements: []
  });

  const fetchUserStats = async () => {
    try {
      setLoadingStats(true);
      
      const response = await getProcess(user.id);

      console.log(response);
      
      if (response.success) {
        setUserStats(prev => ({
          ...prev,
          ...response.stats,
          username: response.stats?.username || user?.username || user?.name || 'Usuario',
          email: response.stats?.email || user?.email || '',
          role: response.stats?.role || user?.role || 'user'
        }));
      } else {
        console.error('Error en la respuesta del servidor:', response.message);
      }
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  // Ejecutar la función al cargar el componente
  useEffect(() => {
    if (user && user.id) {
      fetchUserStats();
    }
  }, [user]);

  // Usar los logros reales del backend en lugar de los de ejemplo
  const displayedAchievements = userStats.achievements && userStats.achievements.length > 0 
    ? userStats.achievements 
    : [
        { icon: '🔥', title: 'Racha de 7 días', description: 'Completa hábitos por 7 días seguidos', unlocked: userStats.streak >= 7 },
        { icon: '💪', title: 'Deportista', description: 'Ejercicio 3 veces en una semana', unlocked: false },
        { icon: '📚', title: 'Lector ávido', description: 'Leer 5 días consecutivos', unlocked: false },
        { icon: '🧠', title: 'Meditador', description: 'Meditar 10 min por 5 días', unlocked: false },
        { icon: '⭐', title: 'Primeros pasos', description: 'Registra tu primer hábito', unlocked: userStats.total_points > 0 },
        { icon: '🏆', title: 'Maestro de hábitos', description: 'Completa todos los hábitos por 30 días', unlocked: userStats.streak >= 30 }
      ];

  if (!user || loadingStats) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando datos del usuario...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>MindTrack</h1>
          <div className="user-menu">
            <span>Hola, {userStats.username}</span>
            <div className="user-avatar">
              {userStats.username.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <div className="welcome-banner">
              <h2>¡Bienvenido de vuelta, {userStats.username}! 👋</h2>
              <p>Continúa tu journey hacia mejores hábitos</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card primary">
                <div className="stat-icon">🔥</div>
                <div className="stat-info">
                  <h3>{userStats.streak}</h3>
                  <p>Días de racha</p>
                </div>
              </div>
              
              <div className="stat-card secondary">
                <div className="stat-icon">⭐</div>
                <div className="stat-info">
                  <h3>{userStats.total_points}</h3>
                  <p>Puntos totales</p>
                </div>
              </div>
              
              <div className="stat-card tertiary">
                <div className="stat-icon">📈</div>
                <div className="stat-info">
                  <h3>Nvl. {userStats.level}</h3>
                  <p>Progreso al siguiente nivel</p>
                  <ProgressBar current={userStats.total_points} max={userStats.next_level} />
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-info">
                  <h3>{userStats.weekly_success}%</h3>
                  <p>Éxito esta semana</p>
                </div>
              </div>
            </div>

            {/*<div className="quick-actions">
              <h3>Acciones rápidas</h3>
              <div className="action-buttons">
                <button 
                  className="action-btn primary"
                  onClick={() => setShowHabitTracker(true)}
                >
                  📝 Registrar hábitos de hoy
                </button>
                <button className="action-btn secondary" onClick={() => setActiveTab('habits')}>
                  📋 Ver todos los hábitos
                </button>
                <button className="action-btn secondary" onClick={() => setActiveTab('achievements')}>
                  🏆 Ver mis logros
                </button>
              </div>
            </div>*/}

            <div className="recent-activity">
              <h3>Actividad reciente</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <span className="activity-icon">✅</span>
                  <div className="activity-details">
                    <p>Registraste 3 hábitos completados</p>
                    <small>Hace 2 horas • +60 puntos</small>
                  </div>
                </div>
                <div className="activity-item">
                  <span className="activity-icon">🔥</span>
                  <div className="activity-details">
                    <p>Racha de {userStats.streak} días consecutivos</p>
                    <small>Ayer • +150 puntos</small>
                  </div>
                </div>
                {userStats.achievements && userStats.achievements.length > 0 && (
                  <div className="activity-item">
                    <span className="activity-icon">🏆</span>
                    <div className="activity-details">
                      <p>Desbloqueaste el logro "{userStats.achievements[0].name}"</p>
                      <small>Hace 3 días</small>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="achievements-content">
            <h2>Tus Logros 🏆</h2>
            <div className="achievements-grid">
              {displayedAchievements.map((achievement, index) => (
                <AchievementBadge 
                  key={index} 
                  icon={achievement.icon} 
                  title={achievement.name} 
                  description={achievement.description} 
                  unlocked={achievement.unlocked} 
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'habits' && (
          <div className="habits-content">
            <h2>Tus Hábitos 📋</h2>
            <p>Gestiona y realiza seguimiento de tus hábitos diarios</p>
            <button 
              className="btn-primary"
              onClick={() => setShowHabitTracker(true)}
            >
              + Registrar hábitos de hoy
            </button>
          </div>
        )}
      </main>

      {showHabitTracker && (
        <HabitTracker
          onHabitsRecorded={(updatedStats) => {
            setUser({ ...user, ...updatedStats });
            setShowHabitTracker(false);
            // Actualizar estadísticas después de registrar hábitos
            fetchUserStats();
          }}
          onCancel={() => setShowHabitTracker(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;