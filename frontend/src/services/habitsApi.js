import api from './api';

export const getHabits = async () => {
  const response = await api.get('/conf_habits');
  return response.data;
};

export const createHabit = async (habitData) => {
  const response = await api.post('/conf_habits', habitData);
  return response.data;
};

export const updateHabit = async (id, habitData) => {
  const response = await api.put(`/conf_habits/${id}`, habitData);
  return response.data;
};

export const deleteHabit = async (id) => {
  const response = await api.delete(`/conf_habits/${id}`);
  return response.data;
};

export const getActiveHabits = async () => {
  const response = await api.get('/conf_habits/active');
  return response.data;
};