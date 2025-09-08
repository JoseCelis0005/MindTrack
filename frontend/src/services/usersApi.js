import api from './api';

export const getUsers = async () => {
  try {
    const response = await api.get('/admin/get-users');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error(error.response?.data?.message || 'Error al obtener los usuarios');
  }
};

export const deleteUser = async (userId) => {
  try {
    const response = await api.delete('/admin/delete-user',{
      data: { id }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw new Error(error.response?.data?.message || 'Error al eliminar el usuario');
  }
};