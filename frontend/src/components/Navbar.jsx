// components/Navbar.jsx
import React from 'react';

const Navbar = ({ currentView, setCurrentView }) => {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <button 
          className={currentView === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setCurrentView('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={currentView === 'profile' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setCurrentView('profile')}
        >
          👤 Perfil
        </button>
        <button 
          className={currentView === 'achievements' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setCurrentView('achievements')}
        >
          🏆 Logros
        </button>
      </div>
    </nav>
  );
};

export default Navbar;