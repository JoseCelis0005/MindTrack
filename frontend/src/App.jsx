import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const { user, loading } = useAuth();
  const [isLoginForm, setIsLoginForm] = useState(true);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {user && <Navbar />}
      <main className="main-content">
        {!user ? (
          isLoginForm ? (
            <Login onToggleForm={() => setIsLoginForm(false)} />
          ) : (
            <Register onToggleForm={() => setIsLoginForm(true)} />
          )
        ) : (
          <Dashboard />
        )}
      </main>
    </div>
  );
}

export default App;