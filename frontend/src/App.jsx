import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Habits from './components/HabitTracker';
import Achievements from './components/Achievements';
import Admin from './components/Admin';
import Conf_Habits from './components/Conf_Habits';
import Recommendations from './components/Recommendations';
import ChatBot from './components/ChatBot';
import './App.css';

function App() {
  const { user, loading, logout } = useAuth();
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [page, setPage] = useState('dashboard'); // NUEVO ESTADO SIMPLE

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return isLoginForm ? (
      <Login onToggleForm={() => setIsLoginForm(false)} />
    ) : (
      <Register onToggleForm={() => setIsLoginForm(true)} />
    );
  }

  const handleLogout = () => {
    logout(); // Ahora logout está definido
  };

  return (
    <div className="app">
      <nav>
        <button className="nav-btn" onClick={() => setPage('dashboard')}>📊 Dashboard</button>
        <button className="nav-btn" onClick={() => setPage('habits')}>✅ Habitos</button>
        <button className="nav-btn" onClick={() => setPage('achievements')}>🏆 Logros</button>
        <button className="nav-btn" onClick={() => setPage('chatbot')}>👤 Recomendaciones</button>
        <button className="nav-btn" onClick={() => setPage('profile')}>👤 Perfil</button>
        {user.role === 'admin' && (
          <button className="nav-btn" onClick={() => setPage('conf_habits')}>⚙️ Configurar Habitos</button>
        )}
        {user.role === 'admin' && (
          <button className="nav-btn" onClick={() => setPage('admin')}>⚙️ Admin</button>
        )}
        <button className="nav-btn" onClick={handleLogout}>🚪 Cerrar Sesión</button>
      </nav>
      <main className="main-content">
        {page === 'dashboard' && <Dashboard />}
        {page === 'habits' && <Habits />}
        {page === 'achievements' && <Achievements />}
        {page === 'chatbot' && <ChatBot />}
        {page === 'profile' && <Profile />}
        {page === 'conf_habits' && <Conf_Habits />}
        {page === 'admin' && <Admin />}
      </main>
    </div>
  );
}

export default App;
