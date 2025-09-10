import api from './api';

export const getProcess = async (userId) => {
  try {
    const response = await api.get('/process/get-process', {
      params: { id: userId }
    });
    return response.data;
  } catch (error) {
    console.error('Error obteniendo proceso:', error);
    throw new Error(error.response?.data?.message || 'Error al obtener el proceso');
  }
};