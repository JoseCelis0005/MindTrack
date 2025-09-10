import api from './api';

export const getProcess = async (userId) => {
  try {
    const response = await api.delete('/process/get-process',{
      data: { id }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw new Error(error.response?.data?.message || 'Error al eliminar el usuario');
  }
};