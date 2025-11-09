import axios, { AxiosResponse } from 'axios';
import errorHandler from './handlers/errorHandler';
import successHandler from './handlers/successHandler';
import client from './setting.client';

// Create an Axios instance
const apiClient = axios.create({
  baseURL: '/ace-apis', // Replace with your API base URL
  timeout: 30000, // Request timeout in milliseconds
});
export default apiClient;
