import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// 🚀 PRODUCTION TIP:
// Replace this IP with your Somee/SmarterASP URL once you publish!
// Example: 'https://attendance-portal.somee.com/api'
const API_BASE_URL = 'http://10.225.7.72:5000/api'; 

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Auto-inject Token into every request
api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('userToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;
