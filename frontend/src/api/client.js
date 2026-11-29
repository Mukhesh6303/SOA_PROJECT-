import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('precision_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle errors cleanly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        localStorage.removeItem('precision_token');
        localStorage.removeItem('precision_user');
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }

      let message = 'An unexpected error occurred.';
      if (typeof data === 'string') {
        message = data;
      } else if (data) {
        if (Array.isArray(data.errors) && data.errors.length > 0) {
          message = data.errors.map((e) => e.defaultMessage || e.message || String(e)).join(', ');
        } else if (data.message) {
          message = data.message;
        } else if (data.detail) {
          message = data.detail;
        } else if (data.error && data.error !== 'Bad Request') {
          message = data.error;
        } else if (data.error) {
          message = data.error;
        }
      }

      return Promise.reject(new Error(message));
    } else if (error.request) {
      return Promise.reject(
        new Error('Network error: Unable to reach the API Gateway. Ensure backend microservices are running on port 8080.')
      );
    }
    return Promise.reject(error);
  }
);

export default apiClient;
