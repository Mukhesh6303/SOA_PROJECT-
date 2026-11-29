import apiClient from './client';

export const recordApi = {
  createRecord: async (recordData) => {
    const res = await apiClient.post('/records', recordData);
    return res.data;
  },

  getCustomerRecords: async () => {
    const res = await apiClient.get('/records/customer');
    return res.data;
  },

  getTechnicianRecords: async () => {
    const res = await apiClient.get('/records/technician');
    return res.data;
  },

  getAllRecords: async () => {
    const res = await apiClient.get('/records');
    return res.data;
  },

  getRecordById: async (id) => {
    const res = await apiClient.get(`/records/${id}`);
    return res.data;
  },

  updateRecordStatus: async (id, payload) => {
    const res = await apiClient.put(`/records/${id}/status`, payload);
    return res.data;
  },
};
