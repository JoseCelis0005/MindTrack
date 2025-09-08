import React, { useState, createContext, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

// --- Contexto de Autenticación ---
const mockUser = {
  username: 'Alex',
  email: 'alex@example.com',
  role: 'admin',
  streak: 15,
  total_points: 4280,
  level: 7,
  next_level: 5000
};

const AuthContext = createContext();
const useAuth = () => useContext(AuthContext);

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
    <div className="achievement-icon">{icon}</div>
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
              streak: mockUser.streak + 1, 
              total_points: mockUser.total_points + (completedCount * 20) 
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

// --- Componente Principal del Dashboard ---
const Dashboard = ({ setCurrentView }) => {
  const { user, setUser } = useAuth();
  const [showHabitTracker, setShowHabitTracker] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Navegación simulada
  const navigate = (path) => {
    alert(`Navegando a: ${path}`);
  };

  // Logros de ejemplo
  const achievements = [
    { icon: '🔥', title: 'Racha de 7 días', description: 'Completa hábitos por 7 días seguidos', unlocked: true },
    { icon: '💪', title: 'Deportista', description: 'Ejercicio 3 veces en una semana', unlocked: true },
    { icon: '📚', title: 'Lector ávido', description: 'Leer 5 días consecutivos', unlocked: false },
    { icon: '🧠', title: 'Meditador', description: 'Meditar 10 min por 5 días', unlocked: true },
    { icon: '⭐', title: 'Primeros pasos', description: 'Registra tu primer hábito', unlocked: true },
    { icon: '🏆', title: 'Maestro de hábitos', description: 'Completa todos los hábitos por 30 días', unlocked: false }
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>MindTrack</h1>
          <div className="user-menu">
            <span>Hola, {user.username}</span>
            <div className="user-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      {/*<nav className="app-nav">
        <button className="nav-btn" onClick={() => navigate('/')}>📊 Dashboard</button>
        <button className="nav-btn" onClick={() => navigate('/habits')}>✅ Hábitos</button>
        <button className="nav-btn" onClick={() => navigate('/achievements')}>🏆 Logros</button>
        <button className="nav-btn" onClick={() => navigate('/Profile')}>👤 Perfil</button>
        {user.role === 'admin' && (
          <button className="nav-btn" onClick={() => navigate('/admin')}>⚙️ Admin</button>
        )}
      </nav>*/}

      {/* Main Content */}
      <main className="app-main">
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <div className="welcome-banner">
              <h2>¡Bienvenido de vuelta, {user.username}! 👋</h2>
              <p>Continúa tu journey hacia mejores hábitos</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card primary">
                <div className="stat-icon">🔥</div>
                <div className="stat-info">
                  <h3>{user.streak}</h3>
                  <p>Días de racha</p>
                </div>
              </div>
              
              <div className="stat-card secondary">
                <div className="stat-icon">⭐</div>
                <div className="stat-info">
                  <h3>{user.total_points}</h3>
                  <p>Puntos totales</p>
                </div>
              </div>
              
              <div className="stat-card tertiary">
                <div className="stat-icon">📈</div>
                <div className="stat-info">
                  <h3>Nvl. {user.level}</h3>
                  <p>Progreso al siguiente nivel</p>
                  <ProgressBar current={user.total_points} max={user.next_level} />
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-info">
                  <h3>75%</h3>
                  <p>Éxito esta semana</p>
                </div>
              </div>
            </div>

            <div className="quick-actions">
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
            </div>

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
                    <p>Racha de 15 días consecutivos</p>
                    <small>Ayer • +150 puntos</small>
                  </div>
                </div>
                <div className="activity-item">
                  <span className="activity-icon">🏆</span>
                  <div className="activity-details">
                    <p>Desbloqueaste el logro "Meditador"</p>
                    <small>Hace 3 días</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="achievements-content">
            <h2>Tus Logros 🏆</h2>
            <div className="achievements-grid">
              {achievements.map((achievement, index) => (
                <AchievementBadge key={index} {...achievement} />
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
          }}
          onCancel={() => setShowHabitTracker(false)}
        />
      )}
    </div>
  );
};

// --- Componente Raíz de la Aplicación ---
const App = () => {
  const [user, setUser] = useState(mockUser);
  
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <style>{`
        
      `}</style>
      <Dashboard />
    </AuthContext.Provider>
  );
};

export default App;