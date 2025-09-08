import React, { useState, useEffect } from 'react';
//import { getAchievements } from '../services/api';
import './Achievements.css';
import { Link } from 'react-router-dom';

const AchievementIcon = ({ badgeKey, unlocked }) => {
  // En una app real, podrías tener un mapeo a diferentes íconos SVG
  const icons = {
    FIRST_LOG: '🚀',
    STREAK_7_DAYS: '🔥',
    POINTS_1000: '💎',
    LOGS_30_DAYS: '🗓️',
    STREAK_30_DAYS: '🏆',
    DEFAULT: '❓'
  };
  return <div className="achievement-icon">{icons[badgeKey] || icons.DEFAULT}</div>;
};

const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const response = await getAchievements();
        setAchievements(response.data.achievements);
      } catch (err) {
        setError('No se pudieron cargar los logros.');
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  if (loading) return <div>Cargando logros...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="achievements-container">
      <div className="achievements-header">
        <Link to="/dashboard" className="back-link">&larr; Volver al Dashboard</Link>
        <h1>Mis Logros</h1>
        <p>¡Sigue así para desbloquearlos todos!</p>
      </div>
      <div className="achievements-grid">
        {achievements.map(ach => (
          <div key={ach.id} className={`achievement-card ${ach.unlocked ? 'unlocked' : 'locked'}`}>
            <AchievementIcon badgeKey={ach.reward_badge_key} unlocked={ach.unlocked} />
            <div className="achievement-info">
              <h3>{ach.name}</h3>
              <p>{ach.description}</p>
              {ach.unlocked ? (
                <span className="unlocked-tag">¡Desbloqueado!</span>
              ) : (
                <span className="locked-tag">Bloqueado</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Achievements;

