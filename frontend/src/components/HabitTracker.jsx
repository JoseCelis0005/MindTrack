import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordHabits } from '../services/api';
import './HabitTracker.css';

const HabitTracker = () => {
  const { user } = useAuth(); // Solo necesitamos el usuario del contexto
  const [habits, setHabits] = useState({
    stress_level: 1,
    study_hours: 0,
    sleep_hours: 0,
    exercise_minutes: 0,
    diet_quality: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Resetear mensajes al cargar el componente
  useEffect(() => {
    setError('');
    setSuccess('');
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'range' ? parseInt(e.target.value, 10) : e.target.value;
    setHabits({
      ...habits,
      [e.target.name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Preparamos los datos para enviar, incluyendo el ID del usuario.
      // El backend espera recibir 'userId'.
      const habitData = {
        ...habits,
        userId: user.id, 
      };
      
      await recordHabits(habitData); // Enviamos el objeto completo
      setSuccess('¡Hábitos registrados con éxito! +50 puntos 🎉');
      
      // Limpiar el formulario después de 3 segundos
      setTimeout(() => {
        setSuccess('');
        setHabits({
          stress_level: 5,
          study_hours: 2,
          sleep_hours: 7,
          exercise_minutes: 30,
          diet_quality: 3,
        });
      }, 3000);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar los hábitos. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const getStressEmoji = (level) => {
    if (level <= 3) return '😊';
    if (level <= 6) return '😐';
    if (level <= 8) return '😓';
    return '😫';
  };

  const getDietQualityText = (level) => {
    const qualities = ['Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'];
    return qualities[level - 1];
  };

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
          <div className="alert-message error">
            ⚠️ {error}
          </div>
        )}
        
        {success && (
          <div className="alert-message success">
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="habit-form">
          <div className="form-grid">
            {/* Nivel de Estrés */}
            <div className="form-card">
              <div className="form-group-slider">
                <label htmlFor="stress_level">
                  <span className="label-icon">😰</span>
                  Nivel de Estrés: <strong>{habits.stress_level}/10</strong> {getStressEmoji(habits.stress_level)}
                </label>
                <input
                  type="range"
                  id="stress_level"
                  name="stress_level"
                  min="1"
                  max="10"
                  value={habits.stress_level}
                  onChange={handleChange}
                  className="stress-slider"
                />
                <div className="slider-labels">
                  <span>1 - Tranquilo</span>
                  <span>10 - Muy estresado</span>
                </div>
              </div>
            </div>

            {/* Horas de Estudio */}
            <div className="form-card">
              <div className="form-group-slider">
                <label htmlFor="study_hours">
                  <span className="label-icon">📚</span>
                  Horas de Estudio: <strong>{habits.study_hours}h</strong>
                </label>
                <input
                  type="range"
                  id="study_hours"
                  name="study_hours"
                  min="0"
                  max="12"
                  value={habits.study_hours}
                  onChange={handleChange}
                />
                <div className="slider-labels">
                  <span>0h</span>
                  <span>12h</span>
                </div>
              </div>
            </div>

            {/* Horas de Sueño */}
            <div className="form-card">
              <div className="form-group-slider">
                <label htmlFor="sleep_hours">
                  <span className="label-icon">😴</span>
                  Horas de Sueño: <strong>{habits.sleep_hours}h</strong>
                </label>
                <input
                  type="range"
                  id="sleep_hours"
                  name="sleep_hours"
                  min="0"
                  max="12"
                  value={habits.sleep_hours}
                  onChange={handleChange}
                />
                <div className="slider-labels">
                  <span>0h</span>
                  <span>12h</span>
                </div>
                <div className="sleep-recommendation">
                  {habits.sleep_hours < 7 ? '⚠️ Se recomiendan 7-9 horas de sueño' : '✅ Buenas horas de sueño'}
                </div>
              </div>
            </div>

            {/* Ejercicio */}
            <div className="form-card">
              <div className="form-group-slider">
                <label htmlFor="exercise_minutes">
                  <span className="label-icon">💪</span>
                  Minutos de Ejercicio: <strong>{habits.exercise_minutes}min</strong>
                </label>
                <input
                  type="range"
                  id="exercise_minutes"
                  name="exercise_minutes"
                  min="0"
                  max="120"
                  step="5"
                  value={habits.exercise_minutes}
                  onChange={handleChange}
                />
                <div className="slider-labels">
                  <span>0min</span>
                  <span>120min</span>
                </div>
              </div>
            </div>

            {/* Calidad de Alimentación */}
            <div className="form-card">
              <div className="form-group-slider">
                <label htmlFor="diet_quality">
                  <span className="label-icon">🍎</span>
                  Calidad de Alimentación: <strong>{getDietQualityText(habits.diet_quality)}</strong>
                </label>
                <input
                  type="range"
                  id="diet_quality"
                  name="diet_quality"
                  min="1"
                  max="5"
                  value={habits.diet_quality}
                  onChange={handleChange}
                />
                <div className="slider-labels">
                  <span>Muy mala</span>
                  <span>Excelente</span>
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary large"
              disabled={loading}
            >
              {loading ? '⏳ Guardando...' : '💾 Guardar Hábitos Diarios'}
            </button>
          </div>
        </form>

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