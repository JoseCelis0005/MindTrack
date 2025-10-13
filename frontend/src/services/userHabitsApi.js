import api from './api';

export const recordUserHabits = async (userHabitsData) => {
  const response = await api.post('/user-habits', userHabitsData);
  return response.data;
};

export const getUserHabitsToday = async (userId) => {
  const response = await api.get(`/user-habits/today?userId=${userId}`);
  return response.data;
};