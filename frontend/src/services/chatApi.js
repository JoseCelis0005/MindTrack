// services/chatApi.js
import api from './api';

export const sendChatMessage = async (userId, message) => {
  const response = await api.post('/chat/message', { userId, message });
  return response.data;
};

export const getChatHistory = async (userId) => {
  const response = await api.get(`/chat/history/${userId}`);
  return response.data;
};

export const clearChat = async (userId) => {
  const response = await api.post('/chat/clear', { userId });
  return response.data;
};