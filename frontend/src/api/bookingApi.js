import apiClient from './client';

export const bookingApi = {
  getSlots: async (date) => {
    const params = date ? { date } : {};
    const res = await apiClient.get('/bookings/slots', { params });
    return res.data;
  },

  getBays: async () => {
    const res = await apiClient.get('/bookings/bays');
    return res.data;
  },

  createBooking: async (bookingData) => {
    const res = await apiClient.post('/bookings', bookingData);
    return res.data;
  },

  getMyBookings: async () => {
    const res = await apiClient.get('/bookings/my');
    return res.data;
  },

  getAllBookings: async () => {
    const res = await apiClient.get('/bookings');
    return res.data;
  },

  getBookingById: async (id) => {
    const res = await apiClient.get(`/bookings/${id}`);
    return res.data;
  },

  cancelBooking: async (id) => {
    const res = await apiClient.put(`/bookings/${id}/cancel`);
    return res.data;
  },

  updateBookingStatus: async (id, status) => {
    const res = await apiClient.put(`/bookings/${id}/status`, { status });
    return res.data;
  },
};
