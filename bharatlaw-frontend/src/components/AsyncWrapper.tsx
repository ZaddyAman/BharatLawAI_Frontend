import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { useErrorHandler } from '../hooks/useErrorHandler';

interface AsyncWrapperProps {
  children: ReactNode;
  loadingComponent?: ReactNode;
  errorComponent?: (error: Error, retry: () => void) => ReactNode;
  onError?: (error: Error) => void;
}

interface AsyncWrapperState {
  loading: boolean;
  error: Error | null;
}

export const AsyncWrapper: React.FC<AsyncWrapperProps> = ({
  children,
  loadingComponent,
  errorComponent,
  onError,
}) => {
  const [state, setState] = useState<AsyncWrapperState>({
    loading: false,
    error: null,
  });

  const { handleError } = useErrorHandler();

  const setLoading = (loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  };

  const setError = (error: Error | null) => {
    setState(prev => ({ ...prev, error }));
    if (error && onError) {
      onError(error);
    }
  };

  const retry = () => {
    setState({ loading: false, error: null });
  };

  // Default loading component
  const defaultLoadingComponent = (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <span className="ml-3 text-gray-600">Loading...</span>
    </div>
  );

  // Default error component
  const defaultErrorComponent = (error: Error, retryFn: () => void) => (
    <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-200 rounded-lg">
      <svg className="w-12 h-12 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      <h3 className="text-lg font-semibold text-red-800 mb-2">Something went wrong</h3>
      <p className="text-red-600 text-center mb-4 max-w-md">
        {error.message || 'An unexpected error occurred'}
      </p>
      <button
        onClick={retryFn}
        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
      >
        Try Again
      </button>
    </div>
  );

  if (state.loading) {
    return loadingComponent || defaultLoadingComponent;
  }

  if (state.error) {
    return errorComponent
      ? errorComponent(state.error, retry)
      : defaultErrorComponent(state.error, retry);
  }

  return <>{children}</>;
};

// Hook to use AsyncWrapper state
export const useAsyncWrapper = () => {
  const [state, setState] = useState<AsyncWrapperState>({
    loading: false,
    error: null,
  });

  const { handleError } = useErrorHandler();

  const setLoading = (loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  };

  const setError = (error: Error | unknown) => {
    const processedError = handleError(error);
    setState(prev => ({ ...prev, error: processedError }));
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  const retry = () => {
    setState({ loading: false, error: null });
  };

  return {
    loading: state.loading,
    error: state.error,
    setLoading,
    setError,
    clearError,
    retry,
  };
};