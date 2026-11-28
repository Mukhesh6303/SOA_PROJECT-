import apiClient from './client';

export const billingApi = {
  createInvoice: async (invoiceData) => {
    const res = await apiClient.post('/billing/invoices', invoiceData);
    return res.data;
  },

  getAllInvoices: async () => {
    const res = await apiClient.get('/billing/invoices');
    return res.data;
  },

  getMyInvoices: async () => {
    const res = await apiClient.get('/billing/invoices/my');
    return res.data;
  },

  getInvoicesByCustomer: async (customerId) => {
    const res = await apiClient.get(`/billing/invoices/customer/${customerId}`);
    return res.data;
  },

  getInvoiceById: async (id) => {
    const res = await apiClient.get(`/billing/invoices/${id}`);
    return res.data;
  },

  getInvoiceByBookingId: async (bookingId) => {
    const res = await apiClient.get(`/billing/invoices/booking/${bookingId}`);
    return res.data;
  },

  payInvoice: async (id) => {
    const res = await apiClient.put(`/billing/invoices/${id}/pay`);
    return res.data;
  },
};
