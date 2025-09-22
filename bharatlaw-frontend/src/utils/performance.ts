/**
 * Performance monitoring utilities for BharatLawAI
 * Tracks Core Web Vitals and other performance metrics
 */

import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

// Performance metrics storage
interface PerformanceMetrics {
  cls?: number;
  fid?: number;
  fcp?: number;
  lcp?: number;
  ttfb?: number;
  loadTime?: number;
  domContentLoaded?: number;
  firstPaint?: number;
  largestContentfulPaint?: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {};
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
    this.trackNavigationTiming();
  }

  private initializeObservers() {
    // Core Web Vitals tracking
    getCLS(this.handleMetric.bind(this));
    getFID(this.handleMetric.bind(this));
    getFCP(this.handleMetric.bind(this));
    getLCP(this.handleMetric.bind(this));
    getTTFB(this.handleMetric.bind(this));

    // Additional performance observers
    this.observePaintTiming();
    this.observeLayoutShift();
    this.observeLargestContentfulPaint();
  }

  private handleMetric({ name, delta, value, id }: any) {
    const metricName = name.toLowerCase();
    this.metrics[metricName as keyof PerformanceMetrics] = delta;

    // Log to console in development
    if (import.meta.env.DEV) {
      console.log(`📊 ${name}:`, {
        value: delta,
        id,
        timestamp: Date.now()
      });
    }

    // Send to analytics (implement based on your analytics service)
    this.sendToAnalytics(name, delta, id);
  }

  private observePaintTiming() {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-paint') {
            this.metrics.firstPaint = entry.startTime;
          }
        }
      });
      observer.observe({ entryTypes: ['paint'] });
      this.observers.push(observer);
    } catch (e) {
      console.warn('Paint timing not supported');
    }
  }

  private observeLayoutShift() {
    try {
      const observer = new PerformanceObserver((list) => {
        let clsValue = 0;
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        }
        this.metrics.cls = clsValue;
      });
      observer.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(observer);
    } catch (e) {
      console.warn('Layout shift observation not supported');
    }
  }

  private observeLargestContentfulPaint() {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.metrics.largestContentfulPaint = lastEntry.startTime;
      });
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(observer);
    } catch (e) {
      console.warn('Largest Contentful Paint not supported');
    }
  }

  private trackNavigationTiming() {
    if (typeof window !== 'undefined' && 'performance' in window) {
      window.addEventListener('load', () => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        if (navigation) {
          this.metrics.loadTime = navigation.loadEventEnd - navigation.fetchStart;
          this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.fetchStart;
        }
      });
    }
  }

  private sendToAnalytics(name: string, value: number, id?: string) {
    // Implement your analytics service here
    // Examples: Google Analytics, Mixpanel, Sentry, etc.

    // For now, just log in development
    if (import.meta.env.DEV) {
      console.log(`📈 Analytics: ${name} = ${value}`);
    }

    // Example for Google Analytics 4
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'web_vitals', {
        event_category: 'Web Vitals',
        event_label: name,
        value: Math.round(value),
        custom_map: { metric_id: id }
      });
    }
  }

  // Public methods
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public getMetric(name: keyof PerformanceMetrics): number | undefined {
    return this.metrics[name];
  }

  public logMetrics() {
    console.table(this.metrics);
  }

  // Cleanup
  public destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Singleton instance
let performanceMonitor: PerformanceMonitor | null = null;

export const getPerformanceMonitor = (): PerformanceMonitor => {
  if (!performanceMonitor) {
    performanceMonitor = new PerformanceMonitor();
  }
  return performanceMonitor;
};

export const logPerformanceMetrics = () => {
  if (performanceMonitor) {
    performanceMonitor.logMetrics();
  }
};

// Utility functions for manual performance tracking
export const measureExecutionTime = (fn: Function, label: string) => {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  console.log(`⏱️ ${label}: ${(end - start).toFixed(2)}ms`);
  return result;
};

export const measureAsyncExecutionTime = async (fn: Promise<any>, label: string) => {
  const start = performance.now();
  const result = await fn;
  const end = performance.now();
  console.log(`⏱️ ${label}: ${(end - start).toFixed(2)}ms`);
  return result;
};

// React hook for performance monitoring
export const usePerformanceMonitor = () => {
  return getPerformanceMonitor();
};

// Export for direct usage
export default PerformanceMonitor;