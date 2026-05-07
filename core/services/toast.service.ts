/**
 * Centralized toast/notification service.
 * Injected with AntD App message/notification via ToastInjector.
 */

export type ToastApi = {
  success: (content: string) => void;
  error: (content: string) => void;
  info: (content: string) => void;
};

let toastApi: ToastApi | null = null;

export const toastService = {
  setApi(api: ToastApi): void {
    toastApi = api;
  },
  success(content: string): void {
    toastApi?.success(content);
  },
  error(content: string): void {
    toastApi?.error(content);
  },
  info(content: string): void {
    toastApi?.info(content);
  },
};
