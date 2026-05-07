import type { InternalAxiosRequestConfig, AxiosInstance } from "axios";
import { ENDPOINTS } from "./endpoints";
import { withBasePath } from "@/core/routing/basePath";
import { storageService } from "@/core/services/storage.service";
import { toastService } from "@/core/services/toast.service";

function onUnauthorized(): void {
  storageService.clearAuth();
  if (typeof window !== "undefined") {
    window.location.replace(withBasePath("/login"));
  }
}

export function setupInterceptors(instance: AxiosInstance): void {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = storageService.getAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (err) => Promise.reject(err)
  );

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        const refreshToken = storageService.getRefreshToken();
        if (refreshToken) {
          try {
            const { data } = await instance.post<{ accessToken: string }>(
              ENDPOINTS.auth.refresh,
              { refreshToken }
            );
            if (data?.accessToken) {
              storageService.setAccessToken(data.accessToken);
              originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
              return instance(originalRequest);
            }
          } catch {
            // refresh failed
          }
        }
        onUnauthorized();
        return Promise.reject(error);
      }

      const message =
        error.response?.data?.message ??
        error.message ??
        "An error occurred";
      toastService.error(typeof message === "string" ? message : "Request failed");
      return Promise.reject(error);
    }
  );
}
