import apiClient from './client';

export const authApi = {
  register: async (data) => {
    const res = await apiClient.post('/auth/register', data);
    return res.data;
  },

  login: async (credentials) => {
    const res = await apiClient.post('/auth/login', credentials);
    return res.data;
  },

  getPendingTechnicians: async () => {
    const res = await apiClient.get('/auth/technicians/pending');
    return res.data;
  },

  getAllTechnicians: async () => {
    const res = await apiClient.get('/auth/technicians');
    return res.data;
  },

  approveTechnician: async (id) => {
    const res = await apiClient.put(`/auth/technicians/${id}/approve`);
    return res.data;
  },

  rejectTechnician: async (id) => {
    const res = await apiClient.put(`/auth/technicians/${id}/reject`);
    return res.data;
  },
};
