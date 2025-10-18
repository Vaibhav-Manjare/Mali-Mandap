import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Your new LIVE backend URL
const API_BASE_URL = 'http://3.130.0.226:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// This interceptor runs BEFORE each request is sent
apiClient.interceptors.request.use(
  async (config) => {
    // Get the token from AsyncStorage
    const token = await AsyncStorage.getItem('token');
    if (token) {
      // If the token exists, add it to the request headers
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;