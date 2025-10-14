import api from './api';

export const getRecommendations = async (userId) => {
  const response = await api.get(`/recommendations/user/${userId}`);
  return response.data;
};

export const generateNewRecommendations = async (userId) => {
  const response = await api.post(`/recommendations/generate`, { userId });
  return response.data;
};

export const markRecommendationAsRead = async (recommendationId) => {
  const response = await api.put(`/recommendations/${recommendationId}/read`);
  return response.data;
};

export const getRecommendationHistory = async (userId) => {
  const response = await api.get(`/recommendations/user/${userId}/history`);
  return response.data;
};