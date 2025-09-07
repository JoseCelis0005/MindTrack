import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordHabits } from '../services/api'; // Asumimos que esta función existe en api.js
import './HabitTracker.css';

const HabitTracker = ({ onHabitsRecorded, onCancel }) => {
  const { token } = useAuth();
  const [habits, setHabits] = useState({
    stress_level: 5,
    study_hours: 2,
    sleep_hours: 7,
    exercise_minutes: 30,
    diet_quality: 3,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setHabits({
      ...habits,
      [e.target.name]: parseInt(e.target.value, 10),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await recordHabits(habits, token);
      setSuccess('¡Hábitos registrados con éxito!');
      // Opcional: Llama a una función para actualizar datos en el Dashboard
      if (onHabitsRecorded) {
        onHabitsRecorded(response.data.updatedUser);
      }
      setTimeout(() => {
        onCancel(); // Cierra el formulario después de un momento
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar los hábitos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="habit-tracker-overlay">
      <div className="habit-tracker-card">
        <div className="habit-tracker-header">
          <h2>Registro de Hábitos Diarios</h2>
          <button onClick={onCancel} className="close-button">&times;</button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="habit-form">
          <div className="form-group-slider">
            <label htmlFor="stress_level">Nivel de Estrés: {habits.stress_level}</label>
            <input type="range" id="stress_level" name="stress_level" min="1" max="10" value={habits.stress_level} onChange={handleChange} />
            <div className="slider-labels"><span>Bajo</span><span>Alto</span></div>
          </div>

          <div className="form-group-slider">
            <label htmlFor="study_hours">Horas de Estudio: {habits.study_hours}</label>
            <input type="range" id="study_hours" name="study_hours" min="0" max="12" value={habits.study_hours} onChange={handleChange} />
            <div className="slider-labels"><span>0h</span><span>12h</span></div>
          </div>

          <div className="form-group-slider">
            <label htmlFor="sleep_hours">Horas de Sueño: {habits.sleep_hours}</label>
            <input type="range" id="sleep_hours" name="sleep_hours" min="0" max="12" value={habits.sleep_hours} onChange={handleChange} />
            <div className="slider-labels"><span>0h</span><span>12h</span></div>
          </div>

          <div className="form-group-slider">
            <label htmlFor="exercise_minutes">Minutos de Ejercicio: {habits.exercise_minutes}</label>
            <input type="range" id="exercise_minutes" name="exercise_minutes" min="0" max="120" step="10" value={habits.exercise_minutes} onChange={handleChange} />
            <div className="slider-labels"><span>0'</span><span>120'</span></div>
          </div>

          <div className="form-group-slider">
            <label htmlFor="diet_quality">Calidad de Alimentación: {habits.diet_quality}</label>
            <input type="range" id="diet_quality" name="diet_quality" min="1" max="5" value={habits.diet_quality} onChange={handleChange} />
            <div className="slider-labels"><span>Mala</span><span>Excelente</span></div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Hábitos'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default HabitTracker;

