// components/AchievementsModal.jsx
import { X, Link, Unlink, AlertCircle, Plus } from 'lucide-react';
import { useState } from 'react';

export const AchievementsModal = ({
  show,
  selectedHabit,
  availableAchievements,
  linkedAchievements,
  loading,
  error,
  onLink,
  onUnlink,
  onCreateAchievement,
  onClose
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAchievement, setNewAchievement] = useState({
    name: '',
    description: '',
    icon: '🏆',
    points_value: 100
  });
  const [creating, setCreating] = useState(false);

  if (!show) return null;

  const handleCreateAchievement = async (e) => {
    e.preventDefault();
    if (!newAchievement.name.trim()) return;

    setCreating(true);
    try {
      await onCreateAchievement(newAchievement);
      setNewAchievement({
        name: '',
        description: '',
        icon: '🏆',
        points_value: 100
      });
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creando logro:', error);
    } finally {
      setCreating(false);
    }
  };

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
                <div className="section-header">
                  <h4>Logros Vinculados ({linkedAchievements.length})</h4>
                </div>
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
                <div className="section-header">
                  <h4>Logros Disponibles ({availableAchievements.length})</h4>
                  <button 
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="btn-create-achievement"
                  >
                    <Plus className="w-4 h-4" />
                    Crear Logro
                  </button>
                </div>

                {/* Formulario para crear logro */}
                {showCreateForm && (
                  <div className="create-achievement-form">
                    <h5>Crear Nuevo Logro</h5>
                    <form onSubmit={handleCreateAchievement}>
                      <div className="form-group">
                        <label>Icono</label>
                        <input
                          type="text"
                          value={newAchievement.icon}
                          onChange={(e) => setNewAchievement(prev => ({...prev, icon: e.target.value}))}
                          placeholder="🏆"
                          maxLength="2"
                        />
                      </div>
                      <div className="form-group">
                        <label>Nombre *</label>
                        <input
                          type="text"
                          value={newAchievement.name}
                          onChange={(e) => setNewAchievement(prev => ({...prev, name: e.target.value}))}
                          placeholder="Ej: Estudiante Constante"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Descripción</label>
                        <textarea
                          value={newAchievement.description}
                          onChange={(e) => setNewAchievement(prev => ({...prev, description: e.target.value}))}
                          placeholder="Ej: Registra horas de estudio por 7 días consecutivos"
                          rows="2"
                        />
                      </div>
                      <div className="form-group">
                        <label>Puntos</label>
                        <input
                          type="number"
                          value={newAchievement.points_value}
                          onChange={(e) => setNewAchievement(prev => ({...prev, points_value: parseInt(e.target.value)}))}
                          min="10"
                          max="1000"
                        />
                      </div>
                      <div className="form-actions">
                        <button 
                          type="button" 
                          onClick={() => setShowCreateForm(false)}
                          className="btn-cancel"
                        >
                          Cancelar
                        </button>
                        <button 
                          type="submit" 
                          disabled={creating || !newAchievement.name.trim()}
                          className="btn-create"
                        >
                          {creating ? 'Creando...' : 'Crear Logro'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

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