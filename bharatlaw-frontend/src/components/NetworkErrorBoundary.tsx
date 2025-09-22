import React, { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import ErrorBoundary from './ErrorBoundary';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  retryDelay?: number;
  maxRetries?: number;
  showOfflineMessage?: boolean;
}

interface State {
  isOnline: boolean;
  lastOnlineCheck: number;
}

class NetworkErrorBoundary extends Component<Props, State> {
  private retryTimeouts: NodeJS.Timeout[] = [];
  private checkInterval?: NodeJS.Timeout;

  constructor(props: Props) {
    super(props);
    this.state = {
      isOnline: navigator.onLine,
      lastOnlineCheck: Date.now()
    };
  }

  componentDidMount() {
    // Listen for online/offline events
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);

    // Periodic online check (every 30 seconds)
    this.checkInterval = setInterval(() => {
      this.checkOnlineStatus();
    }, 30000);
  }

  componentWillUnmount() {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);

    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  handleOnline = () => {
    this.setState({
      isOnline: true,
      lastOnlineCheck: Date.now()
    });
  };

  handleOffline = () => {
    this.setState({
      isOnline: false,
      lastOnlineCheck: Date.now()
    });
  };

  checkOnlineStatus = () => {
    const isOnline = navigator.onLine;
    if (isOnline !== this.state.isOnline) {
      this.setState({
        isOnline,
        lastOnlineCheck: Date.now()
      });
    }
  };

  isNetworkError = (error: Error): boolean => {
    // Check if error is network-related
    const networkErrorPatterns = [
      'fetch',
      'network',
      'connection',
      'timeout',
      'offline',
      'net::',
      'failed to fetch',
      'load failed',
      'network error'
    ];

    const errorMessage = error.message.toLowerCase();
    const errorName = error.name.toLowerCase();

    return networkErrorPatterns.some(pattern =>
      errorMessage.includes(pattern) || errorName.includes(pattern)
    );
  };

  render() {
    const { isOnline } = this.state;
    const { children, showOfflineMessage = true } = this.props;

    // Show offline message if user is offline
    if (!isOnline && showOfflineMessage) {
      return (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-6">
          <div className="flex items-center justify-center">
            <svg className="w-8 h-8 text-orange-600 dark:text-orange-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-center">
              <h3 className="text-lg font-medium text-orange-800 dark:text-orange-200 mb-2">
                You're Offline
              </h3>
              <p className="text-sm text-orange-700 dark:text-orange-300 mb-4">
                Please check your internet connection and try again.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
              >
                Retry Connection
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Wrap children in error boundary with network error detection
    return (
      <ErrorBoundary
        level="component"
        context="NetworkErrorBoundary"
        onError={(error, errorInfo) => {
          // Enhanced error handling for network errors
          if (this.isNetworkError(error)) {
            console.warn('Network error detected:', error);

            // Auto-retry for network errors after a delay
            const retryDelay = this.props.retryDelay || 2000;
            const maxRetries = this.props.maxRetries || 3;

            setTimeout(() => {
              window.location.reload();
            }, retryDelay);
          }

          // Call original error handler
          if (this.props.onError) {
            this.props.onError(error, errorInfo);
          }
        }}
      >
        {children}
      </ErrorBoundary>
    );
  }
}

export default NetworkErrorBoundary;