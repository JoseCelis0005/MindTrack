import api from './api';

/*export const updateProfile = async (profileData, token) => {
  try {
    const response = await api.put('/auth/profile', profileData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteAccount = async (token) => {
  try {
    const response = await api.delete('/auth/profile', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};*/

// Actualizar perfil SIN token
export const updateProfile = async (profileData) => {
  try {
    const response = await api.put('/auth/profile-update', profileData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Eliminar cuenta SIN token
export const deleteAccount = async (id) => {
  try {
    const response = await api.delete('/auth/profile-delete', {
      data: { id }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};