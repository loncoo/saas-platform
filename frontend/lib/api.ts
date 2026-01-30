import axios from 'axios';
import { useTenantStore } from '../stores/tenantStore';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api', // Backend is on 3001 with /api prefix
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add Tenant ID header
    const tenantId = useTenantStore.getState().tenantId;
    if (tenantId) {
      config.headers['x-tenant-id'] = tenantId;
    }

    // Add Auth token (if available)
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login or refresh token
      console.log('Unauthorized');
    }
    return Promise.reject(error);
  }
);

export default api;
