import React, { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { logErrorBoundary } from '../utils/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'section' | 'component';
  showReload?: boolean;
  showRetry?: boolean;
  enableReporting?: boolean;
  context?: string;
  maxRetries?: number;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  retryCount: number;
  lastErrorTime?: number;
  errorId?: string;
}

class ErrorBoundary extends Component<Props, State> {
  private retryTimeouts: NodeJS.Timeout[] = [];
  private errorReportingService?: ErrorReportingService;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0
    };

    if (props.enableReporting !== false) {
      this.errorReportingService = new ErrorReportingService();
    }
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
      lastErrorTime: Date.now()
    });

    const errorReport = {
      error,
      errorInfo,
      componentStack: errorInfo.componentStack || '',
      context: this.props.context || 'ErrorBoundary',
      level: this.props.level || 'component',
      retryCount: this.state.retryCount,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId(),
      errorId: this.state.errorId
    };

    // Log error using structured logging
    logErrorBoundary(error, errorInfo, errorInfo.componentStack || '', {
      component: 'ErrorBoundary',
      metadata: {
        errorBoundary: true,
        hasCustomHandler: !!this.props.onError,
        hasFallback: !!this.props.fallback,
        level: this.props.level,
        context: this.props.context,
        retryCount: this.state.retryCount,
        errorId: this.state.errorId
      }
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Report to error reporting service
    if (this.props.enableReporting !== false && this.errorReportingService) {
      this.errorReportingService.reportError(errorReport);
    }

    // Log to analytics
    if (window.gtag) {
      window.gtag('event', 'exception', {
        description: error.toString(),
        fatal: false,
        custom_parameters: {
          error_boundary: true,
          level: this.props.level,
          context: this.props.context,
          error_id: this.state.errorId
        }
      });
    }
  }

  componentWillUnmount() {
    // Clear any pending retry timeouts
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('bharatlaw_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('bharatlaw_session_id', sessionId);
    }
    return sessionId;
  }

  private handleRetry = () => {
    const maxRetries = this.props.maxRetries || 3;

    if (this.state.retryCount < maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        retryCount: prevState.retryCount + 1
      }));

      // Log retry attempt
      logErrorBoundary(
        new Error('Error boundary retry attempt'),
        { componentStack: 'Retry attempt' },
        'Retry attempt',
        {
          component: 'ErrorBoundary',
          metadata: {
            retryAttempt: true,
            retryCount: this.state.retryCount + 1,
            maxRetries,
            errorId: this.state.errorId
          }
        }
      );
    } else {
      // Max retries reached, show final error state
      this.setState(prevState => ({
        retryCount: prevState.retryCount + 1
      }));
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      retryCount: 0,
      errorId: undefined
    });
  };

  private getErrorMessage(): string {
    const { level = 'component' } = this.props;

    switch (level) {
      case 'page':
        return 'This page encountered an error and couldn\'t load properly.';
      case 'section':
        return 'This section encountered an error and couldn\'t load properly.';
      case 'component':
      default:
        return 'This component encountered an error and couldn\'t render properly.';
    }
  }

  private getRecoveryOptions() {
    const { level = 'component', showReload = true, showRetry = true } = this.props;
    const { retryCount } = this.state;
    const maxRetries = this.props.maxRetries || 3;

    const options = [];

    if (showRetry && retryCount < maxRetries) {
      options.push({
        label: 'Try Again',
        action: this.handleRetry,
        variant: 'primary' as const,
        icon: '🔄'
      });
    }

    if (showReload && level === 'page') {
      options.push({
        label: 'Reload Page',
        action: this.handleReload,
        variant: 'secondary' as const,
        icon: '↻'
      });
    }

    options.push({
      label: 'Reset Component',
      action: this.handleReset,
      variant: 'outline' as const,
      icon: '🔄'
    });

    return options;
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { level = 'component' } = this.props;
      const { retryCount, errorId } = this.state;
      const maxRetries = this.props.maxRetries || 3;
      const recoveryOptions = this.getRecoveryOptions();

      return (
        <div className={`error-boundary error-boundary--${level} p-6`}>
          <div className="max-w-lg mx-auto text-center">
            {/* Error Icon */}
            <div className="mb-4">
              <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>

            {/* Error Message */}
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {level === 'page' ? 'Page Error' : level === 'section' ? 'Section Error' : 'Component Error'}
            </h2>

            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {this.getErrorMessage()}
            </p>

            {/* Recovery Options */}
            <div className="space-y-3 mb-6">
              {recoveryOptions.map((option, index) => (
                <button
                  key={index}
                  onClick={option.action}
                  className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${
                    option.variant === 'primary'
                      ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                      : option.variant === 'secondary'
                      ? 'bg-gray-600 text-white hover:bg-gray-700'
                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="mr-2">{option.icon}</span>
                  {option.label}
                  {option.label === 'Try Again' && retryCount > 0 && (
                    <span className="ml-2 text-sm opacity-75">
                      (Attempt {retryCount + 1}/{maxRetries})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Error Details (Development Only) */}
            {import.meta.env.DEV && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                  Error Details (Development Only)
                </summary>
                <div className="mt-3 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                  <div className="text-xs space-y-2">
                    <div><strong>Error ID:</strong> {errorId}</div>
                    <div><strong>Error:</strong> {this.state.error.toString()}</div>
                    <div><strong>Component:</strong> {this.props.context || 'Unknown'}</div>
                    <div><strong>Level:</strong> {level}</div>
                    <div><strong>Retry Count:</strong> {retryCount}</div>
                    {this.state.errorInfo?.componentStack && (
                      <div>
                        <strong>Stack Trace:</strong>
                        <pre className="mt-1 text-xs bg-gray-200 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </details>
            )}

            {/* Help Text */}
            <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
              <p>If this problem persists, please contact support with Error ID: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{errorId}</code></p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Error Reporting Service
class ErrorReportingService {
  private queue: any[] = [];
  private isOnline: boolean = navigator.onLine;
  private maxQueueSize: number = 50;

  constructor() {
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.flushQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  async reportError(errorReport: any): Promise<void> {
    const enrichedReport = {
      ...errorReport,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId(),
      online: this.isOnline
    };

    if (this.isOnline) {
      await this.sendReport(enrichedReport);
    } else {
      this.queueReport(enrichedReport);
    }
  }

  private async sendReport(report: any): Promise<void> {
    try {
      // Send to error reporting endpoint
      const response = await fetch('/api/errors/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.warn('Failed to send error report:', error);
      this.queueReport(report);
    }
  }

  private queueReport(report: any): void {
    if (this.queue.length >= this.maxQueueSize) {
      this.queue.shift(); // Remove oldest report
    }
    this.queue.push(report);
  }

  private async flushQueue(): Promise<void> {
    if (this.queue.length === 0) return;

    const reportsToSend = [...this.queue];
    this.queue = [];

    for (const report of reportsToSend) {
      await this.sendReport(report);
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
}

export default ErrorBoundary;