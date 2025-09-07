import React, { useState, createContext, useContext } from 'react';

// --- Contexto de Autenticación de Demostración ---
// En una aplicación real, esto estaría en un archivo separado (ej. context/AuthContext.jsx)
// Para este componente, creamos un contexto y un hook de simulación.
const mockUser = {
  username: 'Alex',
  email: 'alex@example.com',
  role: 'admin',
  streak: 15,
  total_points: 4280,
};

const AuthContext = createContext();

const useAuth = () => {
  return useContext(AuthContext);
};

// --- Componente HabitTracker de Demostración ---
// En una aplicación real, esto estaría en su propio archivo.
const HabitTracker = ({ onHabitsRecorded, onCancel }) => {
  const { user } = useAuth();

  const handleRecord = () => {
    // Simula la actualización de las estadísticas del usuario
    const updatedStats = {
      streak: user.streak + 1,
      total_points: user.total_points + 100,
    };
    onHabitsRecorded(updatedStats);
  };

  return (
    <div className="habit-tracker-overlay">
      <div className="habit-tracker-modal">
        <h2>Registrar Hábitos de Hoy</h2>
        <p>Marca los hábitos que completaste hoy.</p>
        <div className="habit-list-placeholder">
          <label><input type="checkbox" defaultChecked /> ✔️ Meditar por 10 minutos</label>
          <label><input type="checkbox" /> ✔️ Hacer ejercicio</label>
          <label><input type="checkbox" defaultChecked/> ✔️ Leer 1 capítulo</label>
        </div>
        <div className="habit-tracker-actions">
          <button onClick={onCancel} className="action-button secondary">Cancelar</button>
          <button onClick={handleRecord} className="action-button primary">Registrar y ganar 100 puntos</button>
        </div>
      </div>
    </div>
  );
};


// --- Componente Principal del Dashboard (Corregido) ---
const Dashboard = () => {
  const { user, setUser } = useAuth(); 
  const [showHabitTracker, setShowHabitTracker] = useState(false);

  // Como no tenemos react-router-dom, simulamos la navegación con una alerta.
  const navigate = (path) => {
    alert(`Navegando a la ruta: ${path}`);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Bienvenido a MindTrack, {user?.username}!</h1>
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
          <button
            className="action-button primary"
            onClick={() => setShowHabitTracker(true)}
          >
            Registrar mis hábitos de hoy
          </button>
          
          <button className="action-button secondary" onClick={() => navigate('/progress')}>
            Ver mi progreso
          </button>

          <button 
            className="action-button secondary" 
            onClick={() => navigate('/profile')}
          >
            Gestionar mi Perfil
          </button>
          
          <button 
            className="action-button tertiary" 
            onClick={() => navigate('/achievements')}
          >
            Ver mis logros
          </button>

          {user?.role === 'admin' && (
            <button 
              className="action-button admin" 
              onClick={() => navigate('/admin/users')}
            >
              Panel de Administración
            </button>
          )}
        </div>
      </div>

      {showHabitTracker && (
        <HabitTracker
          onHabitsRecorded={(updatedUser) => {
            setUser(prevUser => ({ ...prevUser, ...updatedUser }));
            setShowHabitTracker(false); // Cierra el modal al registrar
          }}
          onCancel={() => setShowHabitTracker(false)}
        />
      )}
    </div>
  );
};


// --- Componente Raíz de la Aplicación ---
// Este componente envuelve todo, proporciona el contexto y los estilos.
const App = () => {
  const [user, setUser] = useState(mockUser);
  
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        :root {
          --primary-color: #4F46E5;
          --secondary-color: #6B7280;
          --background-color: #F3F4F6;
          --card-background: #FFFFFF;
          --text-color: #1F2937;
          --text-light: #4B5563;
          --border-color: #E5E7EB;
          --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
        }

        body {
          font-family: 'Inter', sans-serif;
          background-color: var(--background-color);
          color: var(--text-color);
          margin: 0;
          padding: 1rem;
        }

        .dashboard-container {
          max-width: 1200px;
          margin: auto;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .dashboard-header {
          text-align: center;
        }
        .dashboard-header h1 {
          font-size: 2.25rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }
        .dashboard-header p {
          font-size: 1.125rem;
          color: var(--text-light);
        }
        
        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }
        .stat-card {
          background-color: var(--card-background);
          border-radius: 0.75rem;
          padding: 1.5rem;
          text-align: center;
          box-shadow: var(--shadow);
          border: 1px solid var(--border-color);
        }
        .stat-card h3 {
          margin: 0 0 0.5rem;
          font-size: 1rem;
          font-weight: 500;
          color: var(--secondary-color);
          text-transform: uppercase;
        }
        .stat-card .stat-number {
          font-size: 3rem;
          font-weight: 700;
          color: var(--primary-color);
          margin: 0;
        }
        .stat-card .stat-role {
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--primary-color);
          margin: 1.5rem 0;
        }
        .stat-card p:last-child {
          margin: 0;
          color: var(--text-light);
        }

        .dashboard-actions {
          background-color: var(--card-background);
          border-radius: 0.75rem;
          padding: 2rem;
          text-align: center;
          box-shadow: var(--shadow);
        }
        .dashboard-actions h2 {
          margin-top: 0;
        }
        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1rem;
        }
        .action-button {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }
        .action-button.primary {
          background-color: var(--primary-color);
          color: white;
        }
        .action-button.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
        }
        .action-button.secondary {
          background-color: var(--card-background);
          color: var(--text-color);
          border: 1px solid var(--border-color);
        }
        .action-button.secondary:hover {
          background-color: #f9fafb;
        }
        .action-button.tertiary {
          background: none;
          color: var(--primary-color);
        }
        .action-button.tertiary:hover {
          text-decoration: underline;
        }
        .action-button.admin {
          background-color: #DC2626;
          color: white;
        }
        .action-button.admin:hover {
          background-color: #B91C1C;
        }

        /* Estilos del Modal HabitTracker */
        .habit-tracker-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .habit-tracker-modal {
          background: var(--card-background);
          padding: 2rem;
          border-radius: 0.75rem;
          box-shadow: var(--shadow);
          width: 90%;
          max-width: 500px;
        }
        .habit-list-placeholder {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin: 1.5rem 0;
          text-align: left;
        }
        .habit-tracker-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 1.5rem;
        }
      `}</style>
      <Dashboard />
    </AuthContext.Provider>
  );
};

export default App;