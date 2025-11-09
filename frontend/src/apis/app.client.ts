import { notification } from 'antd';
import axios, { AxiosError, AxiosResponse } from 'axios';
import store from '@/redux/store';
import { onLogoutAction } from '@/redux/auth/login.actions';
import { codeMessage, customCode } from './handlers/codeMessage';

// Create an Axios instance
const apiClient = axios.create({
  baseURL: '/ace-apis', // Replace with your API base URL
  timeout: 30000, // Request timeout in milliseconds
});

// Request interceptor
apiClient.interceptors.request.use((config) => {
  // Add any custom logic before the request is sent
  // For example, adding an Authorization header
  const token = localStorage.getItem('authToken');
  const currentProject = localStorage.getItem('currentProject');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  if (currentProject) {
    config.headers['projectid'] = currentProject;
  }
  if (config.method === 'get') {
    if (config.params) {
      config.params['_t'] = Date.now();
    } else {
      config.params = {
        _t: Date.now(),
      };
    }
  }
  return config;
});

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse<ResponseConvention<any>>) => {
    const { config, data, headers } = response || {};
    if (headers['x-refresh-token']) {
      console.log('refresh token:', headers['x-refresh-token']);
      const newToken = headers['x-refresh-token'];
      localStorage.setItem('authToken', newToken.replace(/^Bearer /, ''));
    }
    const { customConfig } = config || {};
    const { notifyOnSuccess } = customConfig || {};
    if (notifyOnSuccess && data && data.success) {
      notification.open({
        type: 'success',
        message: '成功',
        description: data.message || '操作成功。',
      });
    }
    return response;
  },
  (error: AxiosError<ErrorResponseConvention<any>>): Promise<ErrorResponseConvention> => {
    // Handle response error
    const { status, response } = error || {};
    const { customConfig, url } = error.config || {};
    const { notifyOnFailed = true, failRejected = true } = customConfig || {};
    let result: ErrorResponseConvention = {
      success: false,
      code: status || 500,
      timestamp: Date.now(),
      path: url || '',
      message: '请求失败，请稍后再试。',
    };
    if (!navigator.onLine) {
      notifyOnFailed &&
        notification.open({
          type: 'error',
          message: '没有互联网连接',
          description: '无法连接到互联网，检查您的互联网网络。',
        });
      result.message = '无法连接到互联网，检查您的互联网网络。';
    } else {
      const { status, data } = response || {};
      if (status === 401) {
        result.code = 401;
        const { message, code } = data || {};
        if (code) {
          result.message =
            customCode[code as keyof typeof customCode] ||
            codeMessage[code as keyof typeof codeMessage] ||
            '登录信息已过期，请重新登录。';
        } else if (message) {
          result.message = message;
        } else {
          result.message = '登录信息已过期，请重新登录。';
        }
        store.dispatch(onLogoutAction());
      } else if (status === 403) {
        result.code = 403;
        result.message = '权限不足';
      } else if (status === 404) {
        result.code = 404;
        result.message = '请求的资源不存在';
      } else if (status === 500) {
        result.code = 500;
        result.message = '服务器内部错误';
      } else if (status === 502) {
        result.code = 502;
        result.message = '网关错误';
      } else if (status === 503) {
        result.code = 503;
        result.message = '服务器维护中';
      } else if (status === 504) {
        result.code = 504;
        result.message = '服务器超时';
      } else {
        const { message, code } = data || {};
        if (message) {
          result.message = message;
        } else if (code) {
          result.message =
            customCode[code as keyof typeof customCode] ||
            codeMessage[code as keyof typeof codeMessage] ||
            '请求失败，请稍后再试。';
        } else {
          result.message = '请求失败，请稍后再试。';
        }
      }
      notifyOnFailed &&
        notification.open({
          type: 'error',
          message: `Request error ${result.code}`,
          description: result.message,
        });
    }
    if (failRejected) {
      return Promise.reject(result);
    } else {
      return Promise.resolve(result);
    }
  }
);

export default apiClient;
