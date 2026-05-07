type NavigationLoaderListener = (visible: boolean) => void;

let isVisible = false;
const listeners = new Set<NavigationLoaderListener>();

function notify(): void {
  listeners.forEach((listener) => listener(isVisible));
}

export const navigationLoaderService = {
  show(): void {
    if (isVisible) return;
    isVisible = true;
    notify();
  },
  hide(): void {
    if (!isVisible) return;
    isVisible = false;
    notify();
  },
  subscribe(listener: NavigationLoaderListener): () => void {
    listeners.add(listener);
    listener(isVisible);

    return () => {
      listeners.delete(listener);
    };
  },
};
