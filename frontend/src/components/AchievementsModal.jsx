// components/AchievementsModal.jsx
import { X, Link, Unlink, AlertCircle } from 'lucide-react';

export const AchievementsModal = ({
  show,
  selectedHabit,
  availableAchievements,
  linkedAchievements,
  loading,
  error,
  onLink,
  onUnlink,
  onClose
}) => {
  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content achievements-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🏆 Logros - {selectedHabit?.name}</h3>
          <button onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="achievements-content">
          {error && (
            <div className="error-message">
              <AlertCircle className="w-5 h-5" />
              <span>Error: {error}</span>
            </div>
          )}
          
          {loading ? (
            <div className="loading-message">
              <div className="spinner"></div>
              <span>Cargando logros...</span>
            </div>
          ) : (
            <>
              {/* Logros Vinculados */}
              <div className="achievements-section">
                <h4>Logros Vinculados ({linkedAchievements.length})</h4>
                {linkedAchievements.length === 0 ? (
                  <p className="empty-message">No hay logros vinculados</p>
                ) : (
                  <div className="achievements-list">
                    {linkedAchievements.map(achievement => (
                      <AchievementItem
                        key={achievement.id}
                        achievement={achievement}
                        action="unlink"
                        onAction={() => onUnlink(achievement.id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Logros Disponibles */}
              <div className="achievements-section">
                <h4>Logros Disponibles ({availableAchievements.length})</h4>
                {availableAchievements.length === 0 ? (
                  <p className="empty-message">No hay logros disponibles</p>
                ) : (
                  <div className="achievements-list">
                    {availableAchievements.map(achievement => (
                      <AchievementItem
                        key={achievement.id}
                        achievement={achievement}
                        action="link"
                        onAction={() => onLink(achievement.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const AchievementItem = ({ achievement, action, onAction }) => (
  <div className="achievement-item">
    <span className="achievement-icon">{achievement.icon}</span>
    <div className="achievement-info">
      <strong>{achievement.name}</strong>
      <p>{achievement.description}</p>
      <small>{achievement.points_value} puntos</small>
    </div>
    <button
      onClick={onAction}
      className={action === 'link' ? 'link-btn' : 'unlink-btn'}
      title={action === 'link' ? 'Vincular' : 'Desvincular'}
    >
      {action === 'link' ? <Link className="w-4 h-4" /> : <Unlink className="w-4 h-4" />}
    </button>
  </div>
);