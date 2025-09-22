// Performance Monitoring and Analytics for BharatLaw AI
export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface UserInteraction {
  type: 'click' | 'search' | 'navigation' | 'error' | 'performance';
  element?: string;
  page: string;
  timestamp: number;
  data?: Record<string, any>;
}

class AnalyticsManager {
  private metrics: PerformanceMetric[] = [];
  private interactions: UserInteraction[] = [];
  private isEnabled: boolean = true;
  private sessionId: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initPerformanceObserver();
    this.initErrorTracking();
    this.initUserInteractionTracking();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initPerformanceObserver() {
    // Core Web Vitals monitoring
    if ('web-vitals' in window) {
      // Monitor LCP (Largest Contentful Paint)
      this.observeLCP();

      // Monitor FID (First Input Delay)
      this.observeFID();

      // Monitor CLS (Cumulative Layout Shift)
      this.observeCLS();
    }

    // Monitor navigation timing
    if ('performance' in window && 'getEntriesByType' in performance) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          this.captureNavigationTiming();
        }, 0);
      });
    }
  }

  private observeLCP() {
    // Use PerformanceObserver for LCP
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];

        this.trackMetric({
          name: 'LCP',
          value: lastEntry.startTime,
          timestamp: Date.now(),
          metadata: {
            element: (lastEntry as any).element?.tagName,
            size: (lastEntry as any).size
          }
        });
      });

      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    }
  }

  private observeFID() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          this.trackMetric({
            name: 'FID',
            value: (entry as any).processingStart - entry.startTime,
            timestamp: Date.now(),
            metadata: {
              eventType: (entry as any).name
            }
          });
        });
      });

      observer.observe({ entryTypes: ['first-input'] });
    }
  }

  private observeCLS() {
    let clsValue = 0;
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        });

        this.trackMetric({
          name: 'CLS',
          value: clsValue,
          timestamp: Date.now()
        });
      });

      observer.observe({ entryTypes: ['layout-shift'] });
    }
  }

  private captureNavigationTiming() {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

    if (navigation) {
      this.trackMetric({
        name: 'Navigation Timing',
        value: navigation.loadEventEnd - navigation.fetchStart,
        timestamp: Date.now(),
        metadata: {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          loadComplete: navigation.loadEventEnd - navigation.fetchStart,
          dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
          tcpConnect: navigation.connectEnd - navigation.connectStart,
          serverResponse: navigation.responseEnd - navigation.requestStart
        }
      });
    }
  }

  private initErrorTracking() {
    // JavaScript errors
    window.addEventListener('error', (event) => {
      this.trackInteraction({
        type: 'error',
        page: window.location.pathname,
        timestamp: Date.now(),
        data: {
          message: event.message,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          error: event.error?.toString()
        }
      });
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.trackInteraction({
        type: 'error',
        page: window.location.pathname,
        timestamp: Date.now(),
        data: {
          message: 'Unhandled Promise Rejection',
          reason: event.reason?.toString()
        }
      });
    });
  }

  private initUserInteractionTracking() {
    // Track search interactions
    document.addEventListener('input', (event) => {
      const target = event.target as HTMLInputElement;
      if (target.type === 'text' && target.placeholder?.includes('search')) {
        this.trackInteraction({
          type: 'search',
          element: target.name || target.id,
          page: window.location.pathname,
          timestamp: Date.now(),
          data: {
            query: target.value,
            length: target.value.length
          }
        });
      }
    });

    // Track navigation
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a');

      if (link) {
        this.trackInteraction({
          type: 'navigation',
          element: link.href,
          page: window.location.pathname,
          timestamp: Date.now(),
          data: {
            href: link.href,
            text: link.textContent?.trim()
          }
        });
      }
    });
  }

  // Public API
  trackMetric(metric: PerformanceMetric) {
    if (!this.isEnabled) return;

    this.metrics.push({
      ...metric,
      timestamp: metric.timestamp || Date.now()
    });

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }

    console.log('[Analytics] Metric tracked:', metric);
  }

  trackInteraction(interaction: UserInteraction) {
    if (!this.isEnabled) return;

    this.interactions.push({
      ...interaction,
      timestamp: interaction.timestamp || Date.now()
    });

    // Keep only last 200 interactions
    if (this.interactions.length > 200) {
      this.interactions = this.interactions.slice(-200);
    }

    console.log('[Analytics] Interaction tracked:', interaction);
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  getInteractions(): UserInteraction[] {
    return [...this.interactions];
  }

  getSessionId(): string {
    return this.sessionId;
  }

  clearData() {
    this.metrics = [];
    this.interactions = [];
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  // Export data for analysis
  exportData() {
    return {
      sessionId: this.sessionId,
      timestamp: Date.now(),
      metrics: this.metrics,
      interactions: this.interactions,
      userAgent: navigator.userAgent,
      url: window.location.href,
      screenSize: {
        width: window.screen.width,
        height: window.screen.height
      }
    };
  }
}

// Create singleton instance
export const analytics = new AnalyticsManager();

// React hooks for analytics
import { useEffect, useCallback } from 'react';

export function useAnalytics() {
  const trackMetric = useCallback((metric: PerformanceMetric) => {
    analytics.trackMetric(metric);
  }, []);

  const trackInteraction = useCallback((interaction: UserInteraction) => {
    analytics.trackInteraction(interaction);
  }, []);

  const getMetrics = useCallback(() => {
    return analytics.getMetrics();
  }, []);

  const getInteractions = useCallback(() => {
    return analytics.getInteractions();
  }, []);

  const exportData = useCallback(() => {
    return analytics.exportData();
  }, []);

  return {
    trackMetric,
    trackInteraction,
    getMetrics,
    getInteractions,
    exportData
  };
}

export function usePerformanceTracking(componentName: string) {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;

      analytics.trackMetric({
        name: 'Component Render Time',
        value: duration,
        timestamp: Date.now(),
        metadata: {
          component: componentName
        }
      });
    };
  }, [componentName]);
}

// Utility functions
export const measurePerformance = (name: string, fn: () => void): number => {
  const start = performance.now();
  fn();
  const end = performance.now();
  const duration = end - start;

  analytics.trackMetric({
    name,
    value: duration,
    timestamp: Date.now()
  });

  return duration;
};

export const trackPageView = (pageName: string) => {
  analytics.trackInteraction({
    type: 'navigation',
    page: pageName,
    timestamp: Date.now(),
    data: {
      action: 'page_view',
      referrer: document.referrer
    }
  });
};