// components/Recommendations.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRecommendations, generateNewRecommendations, markRecommendationAsRead } from '../services/recommendationsApi';
import './Recommendations.css';

const Recommendations = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadRecommendations();
    }
  }, [user]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const response = await getRecommendations(user.id);
      setRecommendations(response.recommendations || []);
    } catch (err) {
      setError('No se pudieron cargar las recomendaciones.');
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    try {
      setRegenerating(true);
      const response = await generateNewRecommendations(user.id);
      setRecommendations(response.recommendations || []);
    } catch (err) {
      setError('Error al generar nuevas recomendaciones.');
      console.error('Error regenerating recommendations:', err);
    } finally {
      setRegenerating(false);
    }
  };

  const handleMarkAsRead = async (recommendationId) => {
    try {
      await markRecommendationAsRead(recommendationId);
      setRecommendations(prev => 
        prev.filter(rec => rec.id !== recommendationId)
      );
    } catch (err) {
      console.error('Error marking recommendation as read:', err);
    }
  };

  if (loading) {
    return (
      <div className="recommendations-widget">
        <h4>✨ Recomendaciones para ti</h4>
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Analizando tus hábitos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="recommendations-widget">
      <div className="recommendations-header">
        <h4>✨ Recomendaciones para ti</h4>
        <button 
          onClick={handleRegenerate}
          disabled={regenerating}
          className="regenerate-btn"
          title="Generar nuevas recomendaciones"
        >
          {regenerating ? '🔄' : '🔄'}
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}
      
      {recommendations.length === 0 && !error ? (
        <div className="empty-state">
          <p>¡Sigue así! No tenemos nuevas recomendaciones por ahora.</p>
          <small>Continúa registrando tus hábitos para recibir recomendaciones personalizadas.</small>
        </div>
      ) : (
        <div className="recommendations-list">
          {recommendations.map((recommendation) => (
            <RecommendationItem 
              key={recommendation.id}
              recommendation={recommendation}
              onMarkAsRead={handleMarkAsRead}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RecommendationItem = ({ recommendation, onMarkAsRead }) => {
  const [isRead, setIsRead] = useState(recommendation.is_read);

  const handleClick = () => {
    if (!isRead) {
      setIsRead(true);
      onMarkAsRead(recommendation.id);
    }
  };

  return (
    <div 
      className={`recommendation-item ${isRead ? 'read' : 'unread'}`}
      onClick={handleClick}
    >
      <div className="recommendation-content">
        <p>{recommendation.text}</p>
        <span className="recommendation-date">
          {new Date(recommendation.generated_at).toLocaleDateString()}
        </span>
      </div>
      {!isRead && <div className="unread-indicator"></div>}
    </div>
  );
};

export default Recommendations;