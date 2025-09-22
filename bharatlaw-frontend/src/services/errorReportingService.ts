interface ErrorReport {
  errorId: string;
  message: string;
  stack?: string;
  component?: string;
  context?: string;
  level?: 'component' | 'section' | 'page';
  userAgent: string;
  url: string;
  timestamp: string;
  sessionId: string;
  online: boolean;
  retryCount?: number;
  metadata?: Record<string, any>;
}

interface ErrorReportingConfig {
  endpoint: string;
  maxRetries: number;
  retryDelay: number;
  batchSize: number;
  flushInterval: number;
  enableOfflineQueue: boolean;
  maxQueueSize: number;
}

class ErrorReportingService {
  private config: ErrorReportingConfig;
  private queue: ErrorReport[] = [];
  private flushTimer?: NodeJS.Timeout;
  private isOnline: boolean = navigator.onLine;
  private retryCount: number = 0;
  private maxRetries: number = 3;

  constructor(config: Partial<ErrorReportingConfig> = {}) {
    this.config = {
      endpoint: '/api/errors/report',
      maxRetries: 3,
      retryDelay: 1000,
      batchSize: 10,
      flushInterval: 30000, // 30 seconds
      enableOfflineQueue: true,
      maxQueueSize: 100,
      ...config
    };

    this.setupEventListeners();
    this.startPeriodicFlush();
  }

  private setupEventListeners(): void {
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.flushQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });

    // Listen for beforeunload to flush queue
    window.addEventListener('beforeunload', () => {
      this.flushQueueSync();
    });
  }

  private startPeriodicFlush(): void {
    this.flushTimer = setInterval(() => {
      if (this.queue.length > 0) {
        this.flushQueue();
      }
    }, this.config.flushInterval);
  }

  async reportError(errorReport: Omit<ErrorReport, 'errorId' | 'userAgent' | 'url' | 'timestamp' | 'sessionId' | 'online'>): Promise<void> {
    const enrichedReport: ErrorReport = {
      ...errorReport,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId(),
      online: this.isOnline
    };

    if (this.isOnline) {
      await this.sendReport(enrichedReport);
    } else if (this.config.enableOfflineQueue) {
      this.queueReport(enrichedReport);
    }
  }

  private async sendReport(report: ErrorReport): Promise<void> {
    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Reset retry count on success
      this.retryCount = 0;

    } catch (error) {
      console.warn('Failed to send error report:', error);

      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        await this.retrySendReport(report);
      } else {
        // Max retries reached, queue for later
        if (this.config.enableOfflineQueue) {
          this.queueReport(report);
        }
      }
    }
  }

  private async retrySendReport(report: ErrorReport): Promise<void> {
    const delay = this.config.retryDelay * Math.pow(2, this.retryCount - 1); // Exponential backoff

    await new Promise(resolve => setTimeout(resolve, delay));

    if (this.isOnline) {
      await this.sendReport(report);
    } else if (this.config.enableOfflineQueue) {
      this.queueReport(report);
    }
  }

  private queueReport(report: ErrorReport): void {
    if (this.queue.length >= this.config.maxQueueSize) {
      // Remove oldest reports to make space
      this.queue.splice(0, this.queue.length - this.config.maxQueueSize + 1);
    }

    this.queue.push(report);

    // Try to save to localStorage for persistence
    try {
      localStorage.setItem('bharatlaw_error_queue', JSON.stringify(this.queue));
    } catch (error) {
      console.warn('Failed to save error queue to localStorage:', error);
    }
  }

  private async flushQueue(): Promise<void> {
    if (this.queue.length === 0) return;

    const reportsToSend = [...this.queue];
    this.queue = [];

    // Clear localStorage
    try {
      localStorage.removeItem('bharatlaw_error_queue');
    } catch (error) {
      console.warn('Failed to clear error queue from localStorage:', error);
    }

    // Send reports in batches
    for (let i = 0; i < reportsToSend.length; i += this.config.batchSize) {
      const batch = reportsToSend.slice(i, i + this.config.batchSize);

      for (const report of batch) {
        if (this.isOnline) {
          await this.sendReport(report);
        } else {
          // Put back in queue if offline
          this.queueReport(report);
        }
      }
    }
  }

  private flushQueueSync(): void {
    // Synchronous version for beforeunload
    if (this.queue.length === 0) return;

    try {
      // Send a single batch synchronously using sendBeacon
      const reportsToSend = this.queue.splice(0, this.config.batchSize);
      const payload = JSON.stringify(reportsToSend);

      if (navigator.sendBeacon) {
        navigator.sendBeacon(this.config.endpoint, payload);
      }
    } catch (error) {
      console.warn('Failed to flush error queue synchronously:', error);
    }
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('bharatlaw_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('bharatlaw_session_id', sessionId);
    }
    return sessionId;
  }

  // Public methods for manual control
  async flush(): Promise<void> {
    await this.flushQueue();
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  clearQueue(): void {
    this.queue = [];
    try {
      localStorage.removeItem('bharatlaw_error_queue');
    } catch (error) {
      console.warn('Failed to clear error queue from localStorage:', error);
    }
  }

  updateConfig(newConfig: Partial<ErrorReportingConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.flushQueueSync();
  }
}

// Create singleton instance
let errorReportingService: ErrorReportingService | null = null;

export const getErrorReportingService = (config?: Partial<ErrorReportingConfig>): ErrorReportingService => {
  if (!errorReportingService) {
    errorReportingService = new ErrorReportingService(config);
  }
  return errorReportingService;
};

// Convenience functions
export const reportError = async (
  error: Error,
  context: {
    component?: string;
    context?: string;
    level?: 'component' | 'section' | 'page';
    retryCount?: number;
    metadata?: Record<string, any>;
  } = {}
): Promise<void> => {
  const service = getErrorReportingService();

  await service.reportError({
    message: error.message,
    stack: error.stack,
    ...context
  });
};

export const reportReactError = async (
  error: Error,
  errorInfo: any,
  context: {
    component?: string;
    level?: 'component' | 'section' | 'page';
    retryCount?: number;
    metadata?: Record<string, any>;
  } = {}
): Promise<void> => {
  const service = getErrorReportingService();

  await service.reportError({
    message: error.message,
    stack: error.stack,
    component: context.component,
    context: 'ReactErrorBoundary',
    level: context.level,
    retryCount: context.retryCount,
    metadata: {
      ...context.metadata,
      errorInfo,
      componentStack: errorInfo.componentStack
    }
  });
};

export const reportNetworkError = async (
  error: Error,
  context: {
    url?: string;
    method?: string;
    statusCode?: number;
    retryCount?: number;
    metadata?: Record<string, any>;
  } = {}
): Promise<void> => {
  const service = getErrorReportingService();

  await service.reportError({
    message: error.message,
    stack: error.stack,
    context: 'NetworkError',
    metadata: {
      ...context.metadata,
      networkError: true,
      online: navigator.onLine,
      ...context
    }
  });
};

export default ErrorReportingService;