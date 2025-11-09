import axios from 'axios';

// Create an Axios instance
const apiClient = axios.create({
  baseURL: '/ace-apis', // Replace with your API base URL
  timeout: 30000, // Request timeout in milliseconds
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add any custom logic before the request is sent
    // For example, adding an Authorization header
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    if (config.method === 'get') {
      if (config.params) {
        config.params['_t'] = Date.now()
      } else {
        config.params = {
          '_t': Date.now()
        }
      }
    }
    return config;
  },
  (error) => {
    // Handle request error
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Handle successful response
    return response;
  },
  (error) => {
    // Handle response error
    if (error.response) {
      // Server responded with a status other than 2xx
      console.error('Response error:', error.response.data);
    } else if (error.request) {
      // No response received
      console.error('No response received:', error.request);
    } else {
      // Something else caused the error
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export default apiClient;
