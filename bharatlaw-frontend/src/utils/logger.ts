/**
 * Frontend Logger Utility for BharatLaw AI
 * Provides structured logging with different levels and monitoring integration
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARNING = 2,
  ERROR = 3,
  CRITICAL = 4
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  levelName: string;
  message: string;
  component?: string;
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  url?: string;
  error?: any;
  performance?: {
    duration?: number;
    memoryUsage?: number;
    networkLatency?: number;
  };
  metadata?: Record<string, any>;
}

export interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableLocalStorage: boolean;
  enableRemote: boolean;
  remoteEndpoint?: string;
  maxLocalStorageEntries: number;
  sessionId?: string;
}

class FrontendLogger {
  private config: LoggerConfig;
  private sessionId: string;
  private localStorageKey = 'bharatlaw_frontend_logs';

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: LogLevel.INFO,
      enableConsole: true,
      enableLocalStorage: true,
      enableRemote: false,
      maxLocalStorageEntries: 1000,
      ...config
    };

    this.sessionId = this.config.sessionId || this.generateSessionId();
    this.initializeLogger();
  }

  private generateSessionId(): string {
    return `frontend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeLogger(): void {
    // Add global error handler
    if (typeof window !== 'undefined') {
      window.addEventListener('error', (event) => {
        this.error('Unhandled JavaScript error', {
          error: event.error,
          metadata: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno
          }
        });
      });

      window.addEventListener('unhandledrejection', (event) => {
        this.error('Unhandled promise rejection', {
          error: event.reason,
          metadata: {
            promiseRejection: true
          }
        });
      });
    }
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    options: Partial<LogEntry> = {}
  ): LogEntry {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      levelName: LogLevel[level],
      message,
      sessionId: this.sessionId,
      ...options
    };

    // Add browser context
    if (typeof window !== 'undefined') {
      entry.userAgent = navigator.userAgent;
      entry.url = window.location.href;
    }

    return entry;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.config.level;
  }

  private formatMessage(entry: LogEntry): string {
    const prefix = `[${entry.timestamp}] [${entry.levelName}]`;
    const component = entry.component ? `[${entry.component}]` : '';
    return `${prefix} ${component} ${entry.message}`;
  }

  private async sendToRemote(entry: LogEntry): Promise<void> {
    if (!this.config.enableRemote || !this.config.remoteEndpoint) {
      return;
    }

    try {
      await fetch(this.config.remoteEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry),
      });
    } catch (error) {
      // Don't log remote errors to avoid infinite loops
      console.warn('Failed to send log to remote endpoint:', error);
    }
  }

  private storeLocally(entry: LogEntry): void {
    if (!this.config.enableLocalStorage) {
      return;
    }

    try {
      const logs = this.getLocalLogs();
      logs.push(entry);

      // Keep only the most recent entries
      if (logs.length > this.config.maxLocalStorageEntries) {
        logs.splice(0, logs.length - this.config.maxLocalStorageEntries);
      }

      localStorage.setItem(this.localStorageKey, JSON.stringify(logs));
    } catch (error) {
      console.warn('Failed to store log locally:', error);
    }
  }


  private async log(level: LogLevel, message: string, options: Partial<LogEntry> = {}): Promise<void> {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry = this.createLogEntry(level, message, options);

    // Console logging
    if (this.config.enableConsole) {
      const formattedMessage = this.formatMessage(entry);
      switch (level) {
        case LogLevel.DEBUG:
          console.debug(formattedMessage, entry);
          break;
        case LogLevel.INFO:
          console.info(formattedMessage, entry);
          break;
        case LogLevel.WARNING:
          console.warn(formattedMessage, entry);
          break;
        case LogLevel.ERROR:
        case LogLevel.CRITICAL:
          console.error(formattedMessage, entry);
          break;
      }
    }

    // Store locally
    this.storeLocally(entry);

    // Send to remote
    await this.sendToRemote(entry);
  }

  // Public logging methods
  async debug(message: string, options: Partial<LogEntry> = {}): Promise<void> {
    await this.log(LogLevel.DEBUG, message, options);
  }

  async info(message: string, options: Partial<LogEntry> = {}): Promise<void> {
    await this.log(LogLevel.INFO, message, options);
  }

  async warning(message: string, options: Partial<LogEntry> = {}): Promise<void> {
    await this.log(LogLevel.WARNING, message, options);
  }

  async error(message: string, options: Partial<LogEntry> = {}): Promise<void> {
    await this.log(LogLevel.ERROR, message, options);
  }

  async critical(message: string, options: Partial<LogEntry> = {}): Promise<void> {
    await this.log(LogLevel.CRITICAL, message, options);
  }

  // Specialized logging methods
  async logApiRequest(
    method: string,
    url: string,
    statusCode: number,
    duration: number,
    options: Partial<LogEntry> = {}
  ): Promise<void> {
    await this.info(`API Request: ${method} ${url}`, {
      ...options,
      metadata: {
        apiMethod: method,
        apiUrl: url,
        statusCode,
        duration,
        ...options.metadata
      }
    });
  }

  async logApiError(
    method: string,
    url: string,
    error: any,
    duration: number,
    options: Partial<LogEntry> = {}
  ): Promise<void> {
    await this.error(`API Error: ${method} ${url}`, {
      ...options,
      error,
      metadata: {
        apiMethod: method,
        apiUrl: url,
        duration,
        errorType: error?.name || 'Unknown',
        errorMessage: error?.message || 'Unknown error',
        ...options.metadata
      }
    });
  }

  async logPerformance(
    operation: string,
    duration: number,
    options: Partial<LogEntry> = {}
  ): Promise<void> {
    await this.info(`Performance: ${operation}`, {
      ...options,
      performance: {
        duration,
        ...options.performance
      },
      metadata: {
        operation,
        ...options.metadata
      }
    });
  }

  async logUserAction(
    action: string,
    details: Record<string, any> = {},
    options: Partial<LogEntry> = {}
  ): Promise<void> {
    await this.info(`User Action: ${action}`, {
      ...options,
      metadata: {
        userAction: action,
        ...details,
        ...options.metadata
      }
    });
  }

  async logErrorBoundary(
    error: Error,
    errorInfo: any,
    componentStack: string,
    options: Partial<LogEntry> = {}
  ): Promise<void> {
    await this.critical('React Error Boundary caught an error', {
      ...options,
      error,
      metadata: {
        errorBoundary: true,
        errorInfo,
        componentStack,
        errorName: error.name,
        errorMessage: error.message,
        ...options.metadata
      }
    });
  }

  // Utility methods
  getLocalLogs(): LogEntry[] {
    return this.getLocalLogs();
  }

  clearLocalLogs(): void {
    try {
      localStorage.removeItem(this.localStorageKey);
    } catch (error) {
      console.warn('Failed to clear local logs:', error);
    }
  }

  exportLogs(): string {
    const logs = this.getLocalLogs();
    return JSON.stringify(logs, null, 2);
  }

  updateConfig(newConfig: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getSessionId(): string {
    return this.sessionId;
  }
}

// Create default logger instance
export const logger = new FrontendLogger({
  level: import.meta.env.DEV ? LogLevel.DEBUG : LogLevel.INFO,
  enableConsole: true,
  enableLocalStorage: true,
  enableRemote: import.meta.env.PROD,
  remoteEndpoint: import.meta.env.VITE_LOG_ENDPOINT,
  maxLocalStorageEntries: 1000
});

// Convenience functions
export const logApiRequest = logger.logApiRequest.bind(logger);
export const logApiError = logger.logApiError.bind(logger);
export const logPerformance = logger.logPerformance.bind(logger);
export const logUserAction = logger.logUserAction.bind(logger);
export const logErrorBoundary = logger.logErrorBoundary.bind(logger);

// Performance monitoring decorator
export function withPerformanceLogging<T extends any[]>(
  operation: string,
  fn: (...args: T) => Promise<any> | any
) {
  return async (...args: T) => {
    const startTime = performance.now();

    try {
      const result = await fn(...args);
      const duration = performance.now() - startTime;

      await logger.logPerformance(operation, duration);
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;

      await logger.logPerformance(operation, duration, {
        error,
        metadata: {
          error: true,
          errorMessage: error instanceof Error ? error.message : 'Unknown error'
        }
      });

      throw error;
    }
  };
}

// React hook for logging
export function useLogger(component: string) {
  return {
    debug: (message: string, options?: Partial<LogEntry>) =>
      logger.debug(message, { ...options, component }),
    info: (message: string, options?: Partial<LogEntry>) =>
      logger.info(message, { ...options, component }),
    warning: (message: string, options?: Partial<LogEntry>) =>
      logger.warning(message, { ...options, component }),
    error: (message: string, options?: Partial<LogEntry>) =>
      logger.error(message, { ...options, component }),
    critical: (message: string, options?: Partial<LogEntry>) =>
      logger.critical(message, { ...options, component }),
    logApiRequest: (method: string, url: string, statusCode: number, duration: number, options?: Partial<LogEntry>) =>
      logger.logApiRequest(method, url, statusCode, duration, { ...options, component }),
    logApiError: (method: string, url: string, error: any, duration: number, options?: Partial<LogEntry>) =>
      logger.logApiError(method, url, error, duration, { ...options, component }),
    logPerformance: (operation: string, duration: number, options?: Partial<LogEntry>) =>
      logger.logPerformance(operation, duration, { ...options, component }),
    logUserAction: (action: string, details?: Record<string, any>, options?: Partial<LogEntry>) =>
      logger.logUserAction(action, details, { ...options, component })
  };
}