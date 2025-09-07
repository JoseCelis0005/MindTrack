import React, { useState, useEffect } from 'react';
import { getRecommendations } from '../services/api';
import './Recommendations.css';

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await getRecommendations();
        setRecommendations(response.data.recommendations);
      } catch (err) {
        setError('No se pudieron generar las recomendaciones.');
      } finally {
        setLoading(false);
      }
    };

    // Añadimos un pequeño delay para simular el "pensamiento" de la IA
    const timer = setTimeout(fetchRecommendations, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="recommendations-widget">
      <h4>Recomendaciones para ti ✨</h4>
      {loading && <p>Analizando tus hábitos...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && (
        <ul>
          {recommendations.length > 0 ? (
            recommendations.map((rec, index) => (
              <li key={index}>{rec}</li>
            ))
          ) : (
            <li>¡Sigue así! No tenemos nuevas recomendaciones por ahora.</li>
          )}
        </ul>
      )}
    </div>
  );
};

export default Recommendations;
