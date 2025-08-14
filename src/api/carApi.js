import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Car API functions
export const carApi = {
  // Get all available cars
  getCars: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(`/cars?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get cars' };
    }
  },

  // Get car by ID
  getCarById: async (carId) => {
    try {
      const response = await api.get(`/cars/${carId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get car' };
    }
  },

  // Check car availability for specific dates
  checkAvailability: async (carId, startDate, endDate) => {
    try {
      const response = await api.get(`/cars/${carId}/availability`, {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to check availability' };
    }
  },

  // Get car types and filters
  getCarTypes: async () => {
    try {
      const response = await api.get('/cars/types/all');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get car types' };
    }
  },

  // Create new car (admin only)
  createCar: async (carData) => {
    try {
      const response = await api.post('/cars', carData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create car' };
    }
  },

  // Update car (admin only)
  updateCar: async (carId, carData) => {
    try {
      const response = await api.put(`/cars/${carId}`, carData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update car' };
    }
  },

  // Delete car (admin only)
  deleteCar: async (carId) => {
    try {
      const response = await api.delete(`/cars/${carId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete car' };
    }
  },

  // Update car availability (admin only)
  updateCarAvailability: async (carId, availabilityData) => {
    try {
      const response = await api.put(`/cars/${carId}/availability`, availabilityData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update car availability' };
    }
  }
};

export default carApi;