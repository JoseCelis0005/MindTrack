// hooks/useAchievements.js
import { useState } from 'react';
import { 
  getAvailableAchievements, 
  linkAchievement, 
  unlinkAchievement, 
  createAchievement 
} from '../services/achievementsApi';

export const useAchievements = () => {
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [availableAchievements, setAvailableAchievements] = useState([]);
  const [linkedAchievements, setLinkedAchievements] = useState([]);
  const [loadingAchievements, setLoadingAchievements] = useState(false);
  const [error, setError] = useState(null);

  const openAchievementsModal = async (habit) => {
    try {
      setSelectedHabit(habit);
      setLoadingAchievements(true);
      setError(null);
      
      const data = await getAvailableAchievements(habit.id);
      
      setAvailableAchievements(data.available || []);
      setLinkedAchievements(data.linked || []);
      setShowAchievementsModal(true);
    } catch (error) {
      console.error('❌ Error cargando logros:', error);
      setError(error.response?.data?.error || error.message);
      // Aún mostramos el modal pero con error
      setShowAchievementsModal(true);
    } finally {
      setLoadingAchievements(false);
    }
  };

  const closeAchievementsModal = () => {
    setShowAchievementsModal(false);
    setSelectedHabit(null);
    setAvailableAchievements([]);
    setLinkedAchievements([]);
    setError(null);
  };

  const handleLinkAchievement = async (achievementId) => {
    try {
      setError(null);
      
      await linkAchievement(selectedHabit.id, achievementId);
      
      // Actualizar listas localmente
      const achievement = availableAchievements.find(a => a.id === achievementId);
      setAvailableAchievements(prev => prev.filter(a => a.id !== achievementId));
      setLinkedAchievements(prev => [...prev, achievement]);
      
    } catch (error) {
      console.error('Error vinculando logro:', error);
      setError(error.response?.data?.error || error.message);
      throw error;
    }
  };

  const handleUnlinkAchievement = async (achievementId) => {
    try {
      setError(null);
      
      await unlinkAchievement(selectedHabit.id, achievementId);
      
      // Actualizar listas localmente
      const achievement = linkedAchievements.find(a => a.id === achievementId);
      setLinkedAchievements(prev => prev.filter(a => a.id !== achievementId));
      setAvailableAchievements(prev => [...prev, achievement]);
      
    } catch (error) {
      console.error('Error desvinculando logro:', error);
      setError(error.response?.data?.error || error.message);
      throw error;
    }
  };

  const handleCreateAchievement = async (achievementData) => {
    try {
      setError(null);
      
      const newAchievement = await createAchievement(achievementData);
      
      // Agregar el nuevo logro a los disponibles
      setAvailableAchievements(prev => [...prev, newAchievement]);
      
      return newAchievement;
    } catch (error) {
      console.error('Error creando logro:', error);
      setError(error.response?.data?.error || error.message);
      throw error;
    }
  };

  return {
    showAchievementsModal,
    selectedHabit,
    availableAchievements,
    linkedAchievements,
    loadingAchievements,
    error,
    openAchievementsModal,
    closeAchievementsModal,
    linkAchievement: handleLinkAchievement,
    unlinkAchievement: handleUnlinkAchievement,
    createAchievement: handleCreateAchievement
  };
};