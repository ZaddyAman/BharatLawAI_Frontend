// Service Worker Registration and Management
export interface ServiceWorkerState {
  isSupported: boolean;
  isRegistered: boolean;
  isActive: boolean;
  isOffline: boolean;
  cacheSize: number;
}

class ServiceWorkerManager {
  private registration: ServiceWorkerRegistration | null = null;
  private state: ServiceWorkerState = {
    isSupported: false,
    isRegistered: false,
    isActive: false,
    isOffline: false,
    cacheSize: 0
  };

  private listeners: ((state: ServiceWorkerState) => void)[] = [];

  constructor() {
    this.state.isSupported = 'serviceWorker' in navigator;
    this.state.isOffline = !navigator.onLine;

    if (this.state.isSupported) {
      this.init();
    }

    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.updateState({ isOffline: false });
      this.showNotification('Back Online', 'You are now connected to the internet.');
    });

    window.addEventListener('offline', () => {
      this.updateState({ isOffline: true });
      this.showNotification('Offline Mode', 'You are now working offline.');
    });
  }

  private async init() {
    try {
      // Register service worker
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      console.log('[SW Manager] Service worker registered:', this.registration);

      // Listen for updates
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration?.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              this.showUpdateNotification();
            }
          });
        }
      });

      // Handle controller change (new SW activated)
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[SW Manager] Service worker controller changed');
        window.location.reload();
      });

      // Update state
      this.updateState({
        isRegistered: true,
        isActive: !!navigator.serviceWorker.controller
      });

      // Get cache size
      await this.updateCacheSize();

    } catch (error) {
      console.error('[SW Manager] Registration failed:', error);
    }
  }

  private updateState(updates: Partial<ServiceWorkerState>) {
    this.state = { ...this.state, ...updates };
    this.listeners.forEach(listener => listener(this.state));
  }

  private async updateCacheSize() {
    try {
      const cacheNames = await caches.keys();
      let totalSize = 0;

      for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const keys = await cache.keys();

        for (const request of keys) {
          const response = await cache.match(request);
          if (response) {
            const blob = await response.blob();
            totalSize += blob.size;
          }
        }
      }

      this.updateState({ cacheSize: totalSize });
    } catch (error) {
      console.error('[SW Manager] Failed to calculate cache size:', error);
    }
  }

  private showNotification(title: string, body: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/vite.svg',
        badge: '/vite.svg'
      });
    }
  }

  private showUpdateNotification() {
    this.showNotification(
      'Update Available',
      'A new version is available. Refresh to update.'
    );
  }

  // Public API
  getState(): ServiceWorkerState {
    return { ...this.state };
  }

  subscribe(listener: (state: ServiceWorkerState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  async updateApp() {
    if (this.registration?.waiting) {
      // Tell the waiting service worker to skip waiting
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  async clearCache() {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(name => caches.delete(name))
      );
      await this.updateCacheSize();
      console.log('[SW Manager] Cache cleared');
    } catch (error) {
      console.error('[SW Manager] Failed to clear cache:', error);
    }
  }

  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  // Background sync for offline actions (if supported)
  async syncOfflineActions() {
    if (this.registration && 'sync' in this.registration) {
      try {
        await (this.registration as any).sync.register('background-sync');
        console.log('[SW Manager] Background sync registered');
      } catch (error) {
        console.error('[SW Manager] Background sync failed:', error);
      }
    }
  }
}

// Create singleton instance
export const swManager = new ServiceWorkerManager();

// React hook for using service worker state
export function useServiceWorker() {
  const [state, setState] = React.useState(swManager.getState());

  React.useEffect(() => {
    const unsubscribe = swManager.subscribe(setState);
    return unsubscribe;
  }, []);

  return {
    ...state,
    updateApp: swManager.updateApp.bind(swManager),
    clearCache: swManager.clearCache.bind(swManager),
    requestNotificationPermission: swManager.requestNotificationPermission.bind(swManager),
    syncOfflineActions: swManager.syncOfflineActions.bind(swManager)
  };
}

// Utility functions
export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const isOnline = (): boolean => navigator.onLine;

// Import React for the hook (this will be available in React components)
import React from 'react';