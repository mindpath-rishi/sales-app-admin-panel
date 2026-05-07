import { axiosInstance } from "@/core/lib/api/axios";

export const apiService = {
  get<T>(url: string, config?: Parameters<typeof axiosInstance.get>[1]) {
    return axiosInstance.get<T>(url, config).then((r) => r.data);
  },
  post<T>(url: string, data?: unknown, config?: Parameters<typeof axiosInstance.post>[2]) {
    return axiosInstance.post<T>(url, data, config).then((r) => r.data);
  },
  put<T>(url: string, data?: unknown, config?: Parameters<typeof axiosInstance.put>[2]) {
    return axiosInstance.put<T>(url, data, config).then((r) => r.data);
  },
  delete<T>(url: string, config?: Parameters<typeof axiosInstance.delete>[1]) {
    return axiosInstance.delete<T>(url, config).then((r) => r.data);
  },
};
