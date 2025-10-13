import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordHabits } from '../services/api';
import { getActiveHabits } from '../services/habitsApi';
import { recordUserHabits, getUserHabitsToday } from '../services/userHabitsApi';
import './HabitTracker.css';

const HabitTracker = () => {
  const { user } = useAuth();
  const [dynamicHabits, setDynamicHabits] = useState([]);
  const [userHabits, setUserHabits] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingHabits, setLoadingHabits] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Cargar hábitos dinámicos y los del usuario para hoy
  useEffect(() => {
    const loadHabits = async () => {
      try {
        setLoadingHabits(true);
        
        // Cargar hábitos disponibles
        const habitsData = await getActiveHabits();
        setDynamicHabits(habitsData);
        
        // Cargar hábitos del usuario para hoy (si existe)
        if (user?.id) {
          const todayHabits = await getUserHabitsToday(user.id);
          const habitsMap = {};
          todayHabits.forEach(habit => {
            habitsMap[habit.habit_id] = habit.value;
          });
          setUserHabits(habitsMap);
        }
      } catch (err) {
        console.error('Error cargando hábitos:', err);
        setError('Error al cargar los hábitos disponibles');
      } finally {
        setLoadingHabits(false);
      }
    };

    loadHabits();
  }, [user]);

  const handleHabitChange = (habitId, value) => {
    setUserHabits(prev => ({
      ...prev,
      [habitId]: parseFloat(value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Preparar datos para enviar
      const habitsToSave = Object.entries(userHabits).map(([habit_id, value]) => ({
        habit_id: parseInt(habit_id),
        value: value
      }));

      const habitData = {
        userId: user.id,
        habits: habitsToSave
      };
      
      const result = await recordUserHabits(habitData);
      setSuccess(result.message);
      
      // Limpiar mensaje después de 3 segundos
      setTimeout(() => {
        setSuccess('');
      }, 3000);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar los hábitos. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Función para renderizar el input según el tipo
  const renderHabitInput = (habit) => {
    const currentValue = userHabits[habit.id] || habit.min_value || 0;

    switch (habit.input_type) {
      case 'range':
        return (
          <div className="form-group-slider">
            <label htmlFor={`habit-${habit.id}`}>
              <span className="label-icon">{habit.icon}</span>
              {habit.name}: <strong>{currentValue}{habit.unit ? ` ${habit.unit}` : ''}</strong>
            </label>
            <input
              type="range"
              id={`habit-${habit.id}`}
              min={habit.min_value || 0}
              max={habit.max_value || 100}
              step={habit.step || 1}
              value={currentValue}
              onChange={(e) => handleHabitChange(habit.id, e.target.value)}
            />
            <div className="slider-labels">
              <span>{habit.min_value || 0}{habit.unit}</span>
              <span>{habit.max_value || 100}{habit.unit}</span>
            </div>
            {habit.description && (
              <div className="habit-description">{habit.description}</div>
            )}
          </div>
        );

      case 'number':
        return (
          <div className="form-group-number">
            <label htmlFor={`habit-${habit.id}`}>
              <span className="label-icon">{habit.icon}</span>
              {habit.name}
            </label>
            <input
              type="number"
              id={`habit-${habit.id}`}
              min={habit.min_value}
              max={habit.max_value}
              step={habit.step || 1}
              value={currentValue}
              onChange={(e) => handleHabitChange(habit.id, e.target.value)}
              placeholder={`Ingresa ${habit.unit || 'valor'}`}
            />
            {habit.description && (
              <div className="habit-description">{habit.description}</div>
            )}
          </div>
        );

      case 'select':
        return (
          <div className="form-group-select">
            <label htmlFor={`habit-${habit.id}`}>
              <span className="label-icon">{habit.icon}</span>
              {habit.name}
            </label>
            <select
              id={`habit-${habit.id}`}
              value={currentValue}
              onChange={(e) => handleHabitChange(habit.id, e.target.value)}
            >
              {habit.options && Object.entries(habit.options).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            {habit.description && (
              <div className="habit-description">{habit.description}</div>
            )}
          </div>
        );

      default:
        return <div>Tipo de input no soportado: {habit.input_type}</div>;
    }
  };

  if (loadingHabits) {
    return (
      <div className="habit-tracker-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando hábitos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="habit-tracker-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1>📊 Registrar Mis Hábitos Diarios</h1>
          <p>Completa tu registro para mantener tu racha de {user?.streak || 0} días consecutivos 🔥</p>
        </div>
      </div>

      {/* Stats Banner */}
      <div className="stats-banner">
        <div className="stat-item">
          <span className="stat-number">{user?.streak || 0}</span>
          <span className="stat-label">Días de racha</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{user?.total_points || 0}</span>
          <span className="stat-label">Puntos totales</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">+50</span>
          <span className="stat-label">Puntos por registro</span>
        </div>
      </div>

      <div className="habit-tracker-content">
        {error && (
          <div className="alert-message error">⚠️ {error}</div>
        )}
        
        {success && (
          <div className="alert-message success">✅ {success}</div>
        )}

        {dynamicHabits.length === 0 ? (
          <div className="empty-state">
            <p>📭 No hay hábitos configurados</p>
            <small>Contacta al administrador para configurar los hábitos</small>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="habit-form">
            <div className="form-grid">
              {dynamicHabits.map(habit => (
                <div key={habit.id} className="form-card">
                  {renderHabitInput(habit)}
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary large"
                disabled={loading || dynamicHabits.length === 0}
              >
                {loading ? '⏳ Guardando...' : '💾 Guardar Hábitos Diarios'}
              </button>
            </div>
          </form>
        )}

        {/* Información adicional */}
        <div className="info-section">
          <h3>✨ ¿Por qué registrar tus hábitos?</h3>
          <div className="info-grid">
            <div className="info-card">
              <span className="info-icon">📈</span>
              <h4>Seguimiento de Progreso</h4>
              <p>Mantén un historial de tu bienestar y ve cómo mejoras con el tiempo</p>
            </div>
            <div className="info-card">
              <span className="info-icon">🎯</span>
              <h4>Metas Personales</h4>
              <p>Establece y alcanza objetivos basados en tus datos reales</p>
            </div>
            <div className="info-card">
              <span className="info-icon">🔥</span>
              <h4>Mantén tu Racha</h4>
              <p>Cada registro suma a tu racha actual de {user?.streak || 0} días</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitTracker;