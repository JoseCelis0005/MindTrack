import React, { useState, useEffect } from 'react';
import { getHabitHistory } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import './Progress.css';
import { Link } from 'react-router-dom';

const Progress = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await getHabitHistory();
        const formattedData = response.data.history.map(item => ({
          ...item,
          // Formatear la fecha para el gráfico
          record_date: format(parseISO(item.record_date), 'MMM d', { locale: es }),
        }));
        setHistory(formattedData);
      } catch (err) {
        setError('No se pudo cargar el historial de progreso.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div>Cargando progreso...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="progress-container">
      <div className="progress-header">
        <Link to="/dashboard" className="back-link">&larr; Volver al Dashboard</Link>
        <h1>Mi Progreso</h1>
        <p>Visualiza la evolución de tus hábitos a lo largo del tiempo.</p>
      </div>

      {history.length === 0 ? (
        <p>Aún no tienes suficientes datos para mostrar gráficos. ¡Sigue registrando tus hábitos!</p>
      ) : (
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Nivel de Estrés</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="record_date" />
                <YAxis domain={[1, 10]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="stress_level" name="Estrés" stroke="#ef4444" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Horas de Estudio y Sueño</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="record_date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="study_hours" name="Estudio (h)" fill="#3b82f6" />
                <Bar dataKey="sleep_hours" name="Sueño (h)" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Progress;
