import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Achievements.css';

const Achievements = () => {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Logros de ejemplo con múltiples niveles
  const mockAchievements = [
    {
      id: 1,
      title: "Racha Consistente",
      description: "Registra tus hábitos días consecutivos",
      icon: "🔥",
      category: "consistency",
      levels: [
        { level: 1, target: 7, points: 100, unlocked: user?.streak >= 7 },
        { level: 2, target: 14, points: 250, unlocked: user?.streak >= 14 },
        { level: 3, target: 30, points: 500, unlocked: user?.streak >= 30 },
        { level: 4, target: 60, points: 1000, unlocked: user?.streak >= 60 },
        { level: 5, target: 90, points: 2000, unlocked: user?.streak >= 90 }
      ],
      currentProgress: user?.streak || 0
    },
    {
      id: 2,
      title: "Maestro del Estudio",
      description: "Acumula horas de estudio",
      icon: "📚",
      category: "study",
      levels: [
        { level: 1, target: 10, points: 100, unlocked: (user?.total_study_hours || 0) >= 10 },
        { level: 2, target: 25, points: 250, unlocked: (user?.total_study_hours || 0) >= 25 },
        { level: 3, target: 50, points: 500, unlocked: (user?.total_study_hours || 0) >= 50 },
        { level: 4, target: 100, points: 1000, unlocked: (user?.total_study_hours || 0) >= 100 },
        { level: 5, target: 200, points: 2000, unlocked: (user?.total_study_hours || 0) >= 200 }
      ],
      currentProgress: user?.total_study_hours || 0
    },
    {
      id: 3,
      title: "Deportista Activo",
      description: "Acumula minutos de ejercicio",
      icon: "💪",
      category: "exercise",
      levels: [
        { level: 1, target: 300, points: 100, unlocked: (user?.total_exercise_minutes || 0) >= 300 },
        { level: 2, target: 1000, points: 250, unlocked: (user?.total_exercise_minutes || 0) >= 1000 },
        { level: 3, target: 2500, points: 500, unlocked: (user?.total_exercise_minutes || 0) >= 2500 },
        { level: 4, target: 5000, points: 1000, unlocked: (user?.total_exercise_minutes || 0) >= 5000 },
        { level: 5, target: 10000, points: 2000, unlocked: (user?.total_exercise_minutes || 0) >= 10000 }
      ],
      currentProgress: user?.total_exercise_minutes || 0
    },
    {
      id: 4,
      title: "Sueño Reparador",
      description: "Mantén buenos hábitos de sueño",
      icon: "😴",
      category: "sleep",
      levels: [
        { level: 1, target: 7, points: 100, unlocked: (user?.good_sleep_days || 0) >= 7 },
        { level: 2, target: 14, points: 250, unlocked: (user?.good_sleep_days || 0) >= 14 },
        { level: 3, target: 30, points: 500, unlocked: (user?.good_sleep_days || 0) >= 30 },
        { level: 4, target: 60, points: 1000, unlocked: (user?.good_sleep_days || 0) >= 60 },
        { level: 5, target: 90, points: 2000, unlocked: (user?.good_sleep_days || 0) >= 90 }
      ],
      currentProgress: user?.good_sleep_days || 0
    },
    {
      id: 5,
      title: "Alimentación Saludable",
      description: "Mantén una buena alimentación",
      icon: "🍎",
      category: "diet",
      levels: [
        { level: 1, target: 7, points: 100, unlocked: (user?.good_diet_days || 0) >= 7 },
        { level: 2, target: 14, points: 250, unlocked: (user?.good_diet_days || 0) >= 14 },
        { level: 3, target: 30, points: 500, unlocked: (user?.good_diet_days || 0) >= 30 },
        { level: 4, target: 60, points: 1000, unlocked: (user?.good_diet_days || 0) >= 60 },
        { level: 5, target: 90, points: 2000, unlocked: (user?.good_diet_days || 0) >= 90 }
      ],
      currentProgress: user?.good_diet_days || 0
    },
    {
      id: 6,
      title: "Mente Serena",
      description: "Mantén bajos niveles de estrés",
      icon: "🧘‍♂️",
      category: "stress",
      levels: [
        { level: 1, target: 7, points: 100, unlocked: (user?.low_stress_days || 0) >= 7 },
        { level: 2, target: 14, points: 250, unlocked: (user?.low_stress_days || 0) >= 14 },
        { level: 3, target: 30, points: 500, unlocked: (user?.low_stress_days || 0) >= 30 },
        { level: 4, target: 60, points: 1000, unlocked: (user?.low_stress_days || 0) >= 60 },
        { level: 5, target: 90, points: 2000, unlocked: (user?.low_stress_days || 0) >= 90 }
      ],
      currentProgress: user?.low_stress_days || 0
    },
    {
      id: 7,
      title: "Coleccionista de Puntos",
      description: "Acumula puntos totales",
      icon: "⭐",
      category: "points",
      levels: [
        { level: 1, target: 1000, points: 100, unlocked: (user?.total_points || 0) >= 1000 },
        { level: 2, target: 2500, points: 250, unlocked: (user?.total_points || 0) >= 2500 },
        { level: 3, target: 5000, points: 500, unlocked: (user?.total_points || 0) >= 5000 },
        { level: 4, target: 10000, points: 1000, unlocked: (user?.total_points || 0) >= 10000 },
        { level: 5, target: 20000, points: 2000, unlocked: (user?.total_points || 0) >= 20000 }
      ],
      currentProgress: user?.total_points || 0
    },
    {
      id: 8,
      title: "Explorador de Hábitos",
      description: "Completa todos los tipos de registros",
      icon: "🌱",
      category: "variety",
      levels: [
        { level: 1, target: 1, points: 100, unlocked: true },
        { level: 2, target: 5, points: 250, unlocked: (user?.different_habits_recorded || 0) >= 5 },
        { level: 3, target: 10, points: 500, unlocked: (user?.different_habits_recorded || 0) >= 10 },
        { level: 4, target: 20, points: 1000, unlocked: (user?.different_habits_recorded || 0) >= 20 },
        { level: 5, target: 30, points: 2000, unlocked: (user?.different_habits_recorded || 0) >= 30 }
      ],
      currentProgress: user?.different_habits_recorded || 1
    }
  ];

  useEffect(() => {
    // Simular carga de datos
    setTimeout(() => {
      setAchievements(mockAchievements);
      setLoading(false);
    }, 1000);
  }, []);

  const categories = [
    { id: 'all', name: 'Todos los Logros', icon: '🏆' },
    { id: 'consistency', name: 'Consistencia', icon: '🔥' },
    { id: 'study', name: 'Estudio', icon: '📚' },
    { id: 'exercise', name: 'Ejercicio', icon: '💪' },
    { id: 'sleep', name: 'Sueño', icon: '😴' },
    { id: 'diet', name: 'Alimentación', icon: '🍎' },
    { id: 'stress', name: 'Estrés', icon: '🧘‍♂️' },
    { id: 'points', name: 'Puntos', icon: '⭐' },
    { id: 'variety', name: 'Variedad', icon: '🌱' }
  ];

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(ach => ach.category === selectedCategory);

  const getCurrentLevel = (achievement) => {
    const unlockedLevels = achievement.levels.filter(level => level.unlocked);
    return unlockedLevels.length > 0 ? unlockedLevels[unlockedLevels.length - 1].level : 0;
  };

  const getNextLevelTarget = (achievement) => {
    const currentLevel = getCurrentLevel(achievement);
    if (currentLevel >= achievement.levels.length) return null;
    return achievement.levels[currentLevel];
  };

  const calculateProgress = (achievement) => {
    const nextLevel = getNextLevelTarget(achievement);
    if (!nextLevel) return 100; // Todos los niveles completados
    
    const currentProgress = achievement.currentProgress;
    const progressPercentage = (currentProgress / nextLevel.target) * 100;
    return Math.min(progressPercentage, 100);
  };

  const getTotalUnlockedLevels = () => {
    return achievements.reduce((total, ach) => {
      return total + ach.levels.filter(level => level.unlocked).length;
    }, 0);
  };

  const getTotalPossibleLevels = () => {
    return achievements.reduce((total, ach) => total + ach.levels.length, 0);
  };

  if (loading) {
    return (
      <div className="achievements-loading">
        <div className="loading-spinner"></div>
        <p>Cargando tus logros...</p>
      </div>
    );
  }

  return (
    <div className="achievements-page">
      {/* Header */}
      <div className="achievements-header">
        <div className="header-content">
          <h1>🏆 Mis Logros y Progreso</h1>
          <p>Desbloquea logros y sube de nivel con tus hábitos diarios</p>
        </div>
        
        <div className="progress-summary">
          <div className="global-progress">
            <div className="progress-text">
              <span>Progreso Global</span>
              <span>{getTotalUnlockedLevels()} / {getTotalPossibleLevels()} niveles</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ 
                  width: `${(getTotalUnlockedLevels() / getTotalPossibleLevels()) * 100}%` 
                }}
              ></div>
            </div>
          </div>
          
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">{getTotalUnlockedLevels()}</span>
              <span className="stat-label">Niveles Desbloqueados</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{achievements.filter(a => getCurrentLevel(a) === 5).length}</span>
              <span className="stat-label">Logros Máximos</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">
                {achievements.reduce((total, ach) => {
                  const unlockedLevels = ach.levels.filter(level => level.unlocked);
                  return total + unlockedLevels.reduce((sum, level) => sum + level.points, 0);
                }, 0)}
              </span>
              <span className="stat-label">Puntos de Logros</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categorías */}
      <div className="categories-section">
        <h3>Categorías</h3>
        <div className="categories-grid">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Logros */}
      <div className="achievements-grid">
        {filteredAchievements.map(achievement => {
          const currentLevel = getCurrentLevel(achievement);
          const nextLevel = getNextLevelTarget(achievement);
          const progress = calculateProgress(achievement);
          const isMaxLevel = currentLevel === achievement.levels.length;

          return (
            <div key={achievement.id} className="achievement-card">
              <div className="achievement-header">
                <div className="achievement-icon">{achievement.icon}</div>
                <div className="achievement-info">
                  <h3>{achievement.title}</h3>
                  <p>{achievement.description}</p>
                </div>
                <div className="achievement-level">
                  <span className="level-badge">Nvl. {currentLevel}</span>
                  {isMaxLevel && <span className="max-level">⭐ Máximo</span>}
                </div>
              </div>

              <div className="progress-section">
                <div className="progress-text">
                  <span>
                    {isMaxLevel ? '¡Completado!' : `Nivel ${currentLevel + 1}: ${achievement.currentProgress} / ${nextLevel.target}`}
                  </span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="levels-section">
                <div className="levels-indicator">
                  {achievement.levels.map((level, index) => (
                    <div
                      key={index}
                      className={`level-dot ${level.unlocked ? 'unlocked' : 'locked'} ${index + 1 === currentLevel ? 'current' : ''}`}
                      title={`Nivel ${level.level}: ${level.target} - ${level.points} puntos`}
                    >
                      {level.unlocked ? '✓' : level.level}
                    </div>
                  ))}
                </div>
                <div className="levels-info">
                  {!isMaxLevel && (
                    <span className="next-reward">
                      ⏩ Siguiente: {nextLevel.points} puntos
                    </span>
                  )}
                  {isMaxLevel && (
                    <span className="total-reward">
                      🎉 Total: {achievement.levels.reduce((sum, level) => sum + level.points, 0)} puntos
                    </span>
                  )}
                </div>
              </div>

              <div className="achievement-footer">
                <div className="points-reward">
                  <span>⭐ {achievement.levels.slice(0, currentLevel).reduce((sum, level) => sum + level.points, 0)} puntos ganados</span>
                </div>
                {!isMaxLevel && (
                  <div className="remaining">
                    <span>Faltan {nextLevel.target - achievement.currentProgress} para el siguiente nivel</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No hay logros en esta categoría</h3>
          <p>Intenta seleccionar otra categoría o completa más hábitos para desbloquear logros</p>
        </div>
      )}
    </div>
  );
};

export default Achievements;