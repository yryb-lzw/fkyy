import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error),
);

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error?.message || error.message || '请求失败';
    if (error.response?.status !== 404) {
      toast.error(message);
    }
    return Promise.reject(error);
  },
);

export default http;

export async function get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return http.get(url, config);
}

export async function post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return http.post(url, data, config);
}

export async function put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return http.put(url, data, config);
}

export async function del<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return http.delete(url, config);
}
