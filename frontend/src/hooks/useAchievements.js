// hooks/useAchievements.js
import { useState } from 'react';

export const useAchievements = () => {
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [availableAchievements, setAvailableAchievements] = useState([]);
  const [linkedAchievements, setLinkedAchievements] = useState([]);
  const [loadingAchievements, setLoadingAchievements] = useState(false);

  const openAchievementsModal = async (habit) => {
    try {
      setSelectedHabit(habit);
      setLoadingAchievements(true);
      
      const response = await fetch(`/api/conf_habits/${habit.id}/available-achievements`);
      const data = await response.json();
      
      setAvailableAchievements(data.available || []);
      setLinkedAchievements(data.linked || []);
      setShowAchievementsModal(true);
    } catch (error) {
      console.error('Error cargando logros:', error);
      throw error;
    } finally {
      setLoadingAchievements(false);
    }
  };

  const closeAchievementsModal = () => {
    setShowAchievementsModal(false);
    setSelectedHabit(null);
    setAvailableAchievements([]);
    setLinkedAchievements([]);
  };

  const linkAchievement = async (achievementId) => {
    try {
      const response = await fetch('/api/conf_habits/link-achievement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habitId: selectedHabit.id,
          achievementId: achievementId
        })
      });
      
      if (response.ok) {
        const achievement = availableAchievements.find(a => a.id === achievementId);
        setAvailableAchievements(prev => prev.filter(a => a.id !== achievementId));
        setLinkedAchievements(prev => [...prev, achievement]);
      }
    } catch (error) {
      console.error('Error vinculando logro:', error);
      throw error;
    }
  };

  const unlinkAchievement = async (achievementId) => {
    try {
      const response = await fetch('/api/conf_habits/unlink-achievement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habitId: selectedHabit.id,
          achievementId: achievementId
        })
      });
      
      if (response.ok) {
        const achievement = linkedAchievements.find(a => a.id === achievementId);
        setLinkedAchievements(prev => prev.filter(a => a.id !== achievementId));
        setAvailableAchievements(prev => [...prev, achievement]);
      }
    } catch (error) {
      console.error('Error desvinculando logro:', error);
      throw error;
    }
  };

  return {
    showAchievementsModal,
    selectedHabit,
    availableAchievements,
    linkedAchievements,
    loadingAchievements,
    openAchievementsModal,
    closeAchievementsModal,
    linkAchievement,
    unlinkAchievement
  };
};