// services/achievementsApi.js
import api from './api';

export const getAvailableAchievements = async (habitId) => {
  const response = await api.get(`/conf_habits/${habitId}/available-achievements`);
  return response.data;
};

export const linkAchievement = async (habitId, achievementId) => {
  const response = await api.post('/conf_habits/link-achievement', {
    habitId,
    achievementId
  });
  return response.data;
};

export const unlinkAchievement = async (habitId, achievementId) => {
  const response = await api.post('/conf_habits/unlink-achievement', {
    habitId,
    achievementId
  });
  return response.data;
};

export const createAchievement = async (achievementData) => {
  const response = await api.post('/conf_habits/create-achievement', achievementData);
  return response.data;
};

export const getAllAchievements = async () => {
  const response = await api.get('/conf_habits/achievements');
  return response.data;
};

export const getUserAchievements = async (userId) => {
  const response = await api.get(`/conf_habits/user/${userId}/achievements`);
  return response.data;
};