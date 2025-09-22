import React, { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import ErrorBoundary from './ErrorBoundary';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  loadingComponent?: ReactNode;
  timeout?: number;
}

interface State {
  isLoading: boolean;
  hasTimedOut: boolean;
}

class AsyncErrorBoundary extends Component<Props, State> {
  private timeoutId?: NodeJS.Timeout;

  constructor(props: Props) {
    super(props);
    this.state = {
      isLoading: true,
      hasTimedOut: false
    };
  }

  componentDidMount() {
    const timeout = this.props.timeout || 10000; // 10 seconds default

    this.timeoutId = setTimeout(() => {
      this.setState({
        hasTimedOut: true,
        isLoading: false
      });
    }, timeout);
  }

  componentWillUnmount() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  handleLoadingComplete = () => {
    this.setState({
      isLoading: false,
      hasTimedOut: false
    });

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  };

  render() {
    const { isLoading, hasTimedOut } = this.state;
    const { loadingComponent, children } = this.props;

    // Show loading state
    if (isLoading) {
      if (loadingComponent) {
        return loadingComponent;
      }

      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600 dark:text-gray-300">Loading...</span>
        </div>
      );
    }

    // Show timeout error
    if (hasTimedOut) {
      return (
        <ErrorBoundary
          level="component"
          context="AsyncErrorBoundary"
          onError={this.props.onError}
          fallback={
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
                The component took too long to load. This might be due to a slow network connection.
              </p>
              <div className="mt-3">
                <button
                  onClick={() => window.location.reload()}
                  className="text-sm bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700"
                >
                  Retry
                </button>
              </div>
            </div>
          }
        >
          {children}
        </ErrorBoundary>
      );
    }

    // Render children wrapped in error boundary
    return (
      <ErrorBoundary
        level="component"
        context="AsyncErrorBoundary"
        onError={this.props.onError}
      >
        <div ref={this.handleLoadingComplete}>
          {children}
        </div>
      </ErrorBoundary>
    );
  }
}

export default AsyncErrorBoundary;