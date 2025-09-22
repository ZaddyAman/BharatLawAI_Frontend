import { useCallback, useRef } from 'react';
import { logger } from '../utils/logger';

// Extend window interface for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

interface ErrorHandlerOptions {
  context?: string;
  showToast?: boolean;
  logToConsole?: boolean;
  reportToService?: boolean;
  retryOptions?: {
    maxRetries?: number;
    delay?: number;
    backoffMultiplier?: number;
  };
}

interface RetryState {
  attempt: number;
  maxRetries: number;
  lastError?: Error;
}

export const useErrorHandler = () => {
  const retryStatesRef = useRef<Map<string, RetryState>>(new Map());

  const handleError = useCallback((
    error: Error | unknown,
    options: ErrorHandlerOptions = {}
  ) => {
    const {
      context = 'unknown',
      showToast = false,
      logToConsole = true,
      reportToService = true
    } = options;

    const errorObj = error instanceof Error ? error : new Error(String(error));
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Enhanced error logging
    if (logToConsole) {
      console.error(`[${errorId}] Error in ${context}:`, errorObj);
      console.error('Error stack:', errorObj.stack);
    }

    // Log to our structured logger
    logger.error(`Error in ${context}`, {
      error: errorObj,
      component: context,
      metadata: {
        errorBoundary: false,
        errorId,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString()
      }
    });

    // Log to analytics if available
    if (window.gtag) {
      window.gtag('event', 'exception', {
        description: errorObj.message,
        fatal: false,
        custom_parameters: {
          context,
          error_id: errorId,
          error_type: errorObj.name
        }
      });
    }

    // Report to error reporting service
    if (reportToService) {
      reportErrorToService(errorObj, { context, errorId });
    }

    // Show toast notification if requested
    if (showToast) {
      showErrorToast(errorObj, context);
    }

    return errorObj;
  }, []);

  const handleAsyncError = useCallback(async (
    promise: Promise<any>,
    options: ErrorHandlerOptions = {}
  ) => {
    try {
      return await promise;
    } catch (error) {
      throw handleError(error, options);
    }
  }, [handleError]);

  const withRetry = useCallback(async <T>(
    operation: () => Promise<T>,
    options: ErrorHandlerOptions & {
      retryOptions?: {
        maxRetries?: number;
        delay?: number;
        backoffMultiplier?: number;
        retryCondition?: (error: Error) => boolean;
      };
    } = {}
  ): Promise<T> => {
    const {
      context = 'unknown',
      retryOptions = {}
    } = options;

    const {
      maxRetries = 3,
      delay = 1000,
      backoffMultiplier = 2,
      retryCondition = () => true
    } = retryOptions;

    const operationId = `${context}_${Date.now()}`;

    let lastError: Error;
    let currentDelay = delay;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await operation();

        // Clear retry state on success
        retryStatesRef.current.delete(operationId);

        return result;
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        lastError = errorObj;

        // Update retry state
        retryStatesRef.current.set(operationId, {
          attempt,
          maxRetries,
          lastError: errorObj
        });

        // Don't retry if it's the last attempt or condition fails
        if (attempt === maxRetries || !retryCondition(errorObj)) {
          break;
        }

        // Log retry attempt
        logger.warning(`Retrying operation after error`, {
          component: context,
          metadata: {
            retryAttempt: true,
            operationId,
            attempt,
            maxRetries,
            error: errorObj,
            nextRetryIn: currentDelay
          }
        });

        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, currentDelay));
        currentDelay *= backoffMultiplier;
      }
    }

    // All retries failed
    handleError(lastError!, {
      ...options,
      context: `${context} (failed after ${maxRetries} retries)`
    });

    throw lastError!;
  }, [handleError]);

  const getRetryState = useCallback((operationId: string): RetryState | undefined => {
    return retryStatesRef.current.get(operationId);
  }, []);

  const clearRetryState = useCallback((operationId: string) => {
    retryStatesRef.current.delete(operationId);
  }, []);

  const isNetworkError = useCallback((error: Error | unknown): boolean => {
    if (!(error instanceof Error)) return false;

    const networkErrorPatterns = [
      'fetch',
      'network',
      'connection',
      'timeout',
      'offline',
      'net::',
      'failed to fetch',
      'load failed',
      'network error',
      'typeerror',
      'cors'
    ];

    const errorMessage = error.message.toLowerCase();
    const errorName = error.name.toLowerCase();

    return networkErrorPatterns.some(pattern =>
      errorMessage.includes(pattern) || errorName.includes(pattern)
    );
  }, []);

  const handleNetworkError = useCallback(async (
    error: Error | unknown,
    options: ErrorHandlerOptions = {}
  ) => {
    if (!isNetworkError(error)) {
      return handleError(error, options);
    }

    const errorObj = error instanceof Error ? error : new Error(String(error));

    // Enhanced network error handling
    logger.error('Network error detected', {
      error: errorObj,
      component: options.context,
      metadata: {
        networkError: true,
        online: navigator.onLine,
        userAgent: navigator.userAgent
      }
    });

    // Auto-retry for network errors
    if (navigator.onLine) {
      logger.info('Attempting automatic retry for network error', {
        component: options.context,
        metadata: {
          autoRetry: true
        }
      });

      // Wait a bit before retry
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    return handleError(errorObj, {
      ...options,
      context: `${options.context} (network error)`
    });
  }, [handleError, isNetworkError]);

  return {
    handleError,
    handleAsyncError,
    withRetry,
    getRetryState,
    clearRetryState,
    isNetworkError,
    handleNetworkError
  };
};

// Helper functions
async function reportErrorToService(error: Error, context: { context?: string; errorId?: string }) {
  try {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      context: context.context,
      errorId: context.errorId,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      online: navigator.onLine
    };

    // Send to error reporting endpoint
    const response = await fetch('/api/errors/report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(errorReport),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (reportingError) {
    console.warn('Failed to report error to service:', reportingError);
  }
}

function showErrorToast(error: Error, context: string) {
  // Create a simple toast notification
  const toast = document.createElement('div');
  toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 max-w-sm';
  toast.innerHTML = `
    <div class="flex items-center">
      <span class="mr-2">⚠️</span>
      <div>
        <div class="font-medium">Error in ${context}</div>
        <div class="text-sm opacity-90">${error.message}</div>
      </div>
    </div>
  `;

  document.body.appendChild(toast);

  // Remove toast after 5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 5000);
}