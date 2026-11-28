import apiClient from './client';

export const vehicleApi = {
  getMyVehicles: async () => {
    const res = await apiClient.get('/vehicles');
    return res.data;
  },

  addVehicle: async (vehicleData) => {
    const res = await apiClient.post('/vehicles', vehicleData);
    return res.data;
  },

  updateVehicle: async (id, vehicleData) => {
    const res = await apiClient.put(`/vehicles/${id}`, vehicleData);
    return res.data;
  },

  deleteVehicle: async (id) => {
    const res = await apiClient.delete(`/vehicles/${id}`);
    return res.data;
  },
};
