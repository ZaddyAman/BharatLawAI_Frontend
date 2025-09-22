import React, { Component, Suspense } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import ErrorBoundary from './ErrorBoundary';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  timeout?: number;
  suspenseFallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class SuspenseErrorBoundary extends Component<Props, State> {
  private timeoutId?: NodeJS.Timeout;

  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Enhanced error handling for Suspense-related errors
    console.error('SuspenseErrorBoundary caught an error:', error);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  componentWillUnmount() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  render() {
    const { hasError } = this.state;
    const { children, fallback, suspenseFallback, timeout } = this.props;

    if (hasError) {
      if (fallback) {
        return fallback;
      }

      return (
        <ErrorBoundary
          level="component"
          context="SuspenseErrorBoundary"
          onError={this.props.onError}
        >
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Suspense Error
              </h3>
            </div>
            <p className="mt-2 text-sm text-red-700 dark:text-red-300">
              There was an error loading this component. This might be due to a lazy loading issue.
            </p>
            <div className="mt-3">
              <button
                onClick={() => this.setState({ hasError: false, error: undefined, errorInfo: undefined })}
                className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </ErrorBoundary>
      );
    }

    // Wrap children in Suspense with timeout handling
    const suspenseContent = (
      <Suspense fallback={suspenseFallback || this.getDefaultFallback()}>
        {children}
      </Suspense>
    );

    // Add timeout wrapper if specified
    if (timeout) {
      return (
        <TimeoutWrapper timeout={timeout} onTimeout={this.handleTimeout}>
          {suspenseContent}
        </TimeoutWrapper>
      );
    }

    return suspenseContent;
  }

  private getDefaultFallback = (): ReactNode => {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600 dark:text-gray-300">Loading...</span>
      </div>
    );
  };

  private handleTimeout = () => {
    // Handle timeout by showing error state
    this.setState({
      hasError: true,
      error: new Error('Suspense timeout: Component took too long to load')
    });
  };
}

// Timeout wrapper component for Suspense
interface TimeoutWrapperProps {
  children: ReactNode;
  timeout: number;
  onTimeout: () => void;
}

interface TimeoutWrapperState {
  hasTimedOut: boolean;
}

class TimeoutWrapper extends Component<TimeoutWrapperProps, TimeoutWrapperState> {
  private timeoutId?: NodeJS.Timeout;

  constructor(props: TimeoutWrapperProps) {
    super(props);
    this.state = { hasTimedOut: false };
  }

  componentDidMount() {
    this.timeoutId = setTimeout(() => {
      this.setState({ hasTimedOut: true });
      this.props.onTimeout();
    }, this.props.timeout);
  }

  componentWillUnmount() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  render() {
    const { hasTimedOut } = this.state;

    if (hasTimedOut) {
      return (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
              Loading Timeout
            </h3>
          </div>
          <p className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
            The component is taking longer than expected to load.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default SuspenseErrorBoundary;