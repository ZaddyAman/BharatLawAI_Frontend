import React, { useState, useCallback } from 'react';
import type { ErrorInfo } from 'react';

interface ErrorRecoveryProps {
  error: Error;
  errorInfo?: ErrorInfo;
  context?: string;
  level?: 'component' | 'section' | 'page';
  onRetry?: () => void;
  onReload?: () => void;
  onReset?: () => void;
  onReport?: () => void;
}

interface RecoveryAction {
  id: string;
  label: string;
  description: string;
  action: () => void;
  primary?: boolean;
  icon?: string;
  category: 'immediate' | 'diagnostic' | 'preventive';
}

interface ErrorDiagnosis {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  userMessage: string;
  technicalDetails: string;
  possibleCauses: string[];
  recoveryActions: RecoveryAction[];
  preventiveMeasures: string[];
}

const ErrorRecovery: React.FC<ErrorRecoveryProps> = ({
  error,
  errorInfo,
  context = 'unknown',
  level = 'component',
  onRetry,
  onReload,
  onReset,
  onReport
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showPreventive, setShowPreventive] = useState(false);

  const diagnosis = useErrorDiagnosis(error, context, level);

  const handleAction = useCallback((action: RecoveryAction) => {
    action.action();

    // Log recovery action
    console.log(`Error recovery action executed: ${action.id}`, {
      error: error.message,
      context,
      action: action.label
    });
  }, [error.message, context]);

  const immediateActions = diagnosis.recoveryActions.filter(action => action.category === 'immediate');
  const diagnosticActions = diagnosis.recoveryActions.filter(action => action.category === 'diagnostic');
  const preventiveActions = diagnosis.recoveryActions.filter(action => action.category === 'preventive');

  return (
    <div className="error-recovery bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 max-w-2xl mx-auto">
      {/* Error Header */}
      <div className="flex items-start mb-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
          diagnosis.severity === 'critical' ? 'bg-red-100 text-red-600' :
          diagnosis.severity === 'high' ? 'bg-orange-100 text-orange-600' :
          diagnosis.severity === 'medium' ? 'bg-yellow-100 text-yellow-600' :
          'bg-blue-100 text-blue-600'
        }`}>
          {diagnosis.severity === 'critical' && '🚨'}
          {diagnosis.severity === 'high' && '⚠️'}
          {diagnosis.severity === 'medium' && '⚡'}
          {diagnosis.severity === 'low' && 'ℹ️'}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {diagnosis.type} Error
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            {diagnosis.userMessage}
          </p>
        </div>
      </div>

      {/* Immediate Recovery Actions */}
      {immediateActions.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Quick Actions
          </h4>
          <div className="space-y-2">
            {immediateActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleAction(action)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  action.primary
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                    : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
              >
                <div className="flex items-center">
                  <span className="mr-2">{action.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{action.label}</div>
                    <div className="text-sm opacity-75">{action.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Diagnostic Actions */}
      {diagnosticActions.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mb-3"
          >
            <span className="mr-2">🔍</span>
            {showDetails ? 'Hide' : 'Show'} Diagnostic Tools
          </button>

          {showDetails && (
            <div className="space-y-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              {diagnosticActions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleAction(action)}
                  className="w-full text-left p-2 rounded border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 text-sm"
                >
                  <div className="flex items-center">
                    <span className="mr-2">{action.icon}</span>
                    <div>
                      <div className="font-medium">{action.label}</div>
                      <div className="text-xs opacity-75">{action.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Possible Causes */}
      {diagnosis.possibleCauses.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Possible Causes
          </h4>
          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
            {diagnosis.possibleCauses.map((cause, index) => (
              <li key={index} className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                {cause}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Preventive Measures */}
      {diagnosis.preventiveMeasures.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setShowPreventive(!showPreventive)}
            className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mb-3"
          >
            <span className="mr-2">🛡️</span>
            {showPreventive ? 'Hide' : 'Show'} Prevention Tips
          </button>

          {showPreventive && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <ul className="space-y-1 text-sm text-green-800 dark:text-green-200">
                {diagnosis.preventiveMeasures.map((measure, index) => (
                  <li key={index} className="flex items-start">
                    <span className="mr-2 text-green-600">✓</span>
                    {measure}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Technical Details (Development Only) */}
      {import.meta.env.DEV && (
        <details className="mt-6">
          <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            Technical Details (Development Only)
          </summary>
          <div className="mt-3 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div className="text-xs space-y-2">
              <div><strong>Error:</strong> {diagnosis.technicalDetails}</div>
              <div><strong>Component:</strong> {context}</div>
              <div><strong>Level:</strong> {level}</div>
              {errorInfo?.componentStack && (
                <div>
                  <strong>Stack Trace:</strong>
                  <pre className="mt-1 text-xs bg-gray-200 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                    {errorInfo.componentStack}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </details>
      )}

      {/* Help Section */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          Still having issues?{' '}
          <button
            onClick={onReport}
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
          >
            Report this error
          </button>{' '}
          to our support team.
        </p>
      </div>
    </div>
  );
};

// Error diagnosis function
function useErrorDiagnosis(error: Error, context: string, level: string): ErrorDiagnosis {
  const errorMessage = error.message.toLowerCase();
  const errorName = error.name.toLowerCase();

  // Network errors
  if (errorMessage.includes('network') || errorMessage.includes('fetch') || errorMessage.includes('connection')) {
    return {
      type: 'Network Error',
      severity: 'high',
      userMessage: 'Unable to connect to our servers. Please check your internet connection.',
      technicalDetails: `Network error: ${error.message}`,
      possibleCauses: [
        'Internet connection is unstable or disconnected',
        'Server is temporarily unavailable',
        'Firewall or network restrictions',
        'DNS resolution issues'
      ],
      recoveryActions: [
        {
          id: 'check-connection',
          label: 'Check Connection',
          description: 'Test your internet connectivity',
          action: () => window.open('https://www.google.com', '_blank'),
          icon: '🌐',
          category: 'diagnostic'
        },
        {
          id: 'retry-network',
          label: 'Retry Connection',
          description: 'Attempt to reconnect',
          action: () => window.location.reload(),
          icon: '🔄',
          category: 'immediate',
          primary: true
        }
      ],
      preventiveMeasures: [
        'Check your internet connection stability',
        'Try using a different network if possible',
        'Clear browser cache and cookies',
        'Disable VPN temporarily to test'
      ]
    };
  }

  // Authentication errors
  if (errorMessage.includes('auth') || errorMessage.includes('token') || errorMessage.includes('login')) {
    return {
      type: 'Authentication Error',
      severity: 'medium',
      userMessage: 'There was an issue with your authentication. Please sign in again.',
      technicalDetails: `Authentication error: ${error.message}`,
      possibleCauses: [
        'Session has expired',
        'Invalid or corrupted authentication token',
        'Account permissions changed',
        'Security policy violation'
      ],
      recoveryActions: [
        {
          id: 'sign-in-again',
          label: 'Sign In Again',
          description: 'Re-authenticate your session',
          action: () => {
            localStorage.removeItem('auth_token');
            window.location.href = '/auth/login';
          },
          icon: '🔐',
          category: 'immediate',
          primary: true
        }
      ],
      preventiveMeasures: [
        'Keep your session active by using the app regularly',
        'Enable "Remember Me" option when signing in',
        'Check your account settings for security policies'
      ]
    };
  }

  // React component errors
  if (context.includes('ErrorBoundary') || errorName.includes('react')) {
    return {
      type: 'Component Error',
      severity: 'medium',
      userMessage: 'A component failed to render properly. This is usually temporary.',
      technicalDetails: `React component error: ${error.message}`,
      possibleCauses: [
        'Temporary rendering issue',
        'Component state corruption',
        'Missing or invalid props',
        'Browser compatibility issue'
      ],
      recoveryActions: [
        {
          id: 'reset-component',
          label: 'Reset Component',
          description: 'Clear component state and retry',
          action: () => window.location.reload(),
          icon: '🔄',
          category: 'immediate',
          primary: true
        },
        {
          id: 'clear-cache',
          label: 'Clear Browser Cache',
          description: 'Clear cached data that might be causing issues',
          action: () => {
            if ('caches' in window) {
              caches.keys().then(names => {
                names.forEach(name => caches.delete(name));
              });
            }
            window.location.reload();
          },
          icon: '🗑️',
          category: 'preventive'
        }
      ],
      preventiveMeasures: [
        'Keep your browser updated to the latest version',
        'Clear browser cache regularly',
        'Disable browser extensions temporarily to test'
      ]
    };
  }

  // Performance errors
  if (errorMessage.includes('timeout') || errorMessage.includes('performance') || errorMessage.includes('slow')) {
    return {
      type: 'Performance Issue',
      severity: 'low',
      userMessage: 'The operation is taking longer than expected. This might be due to high server load.',
      technicalDetails: `Performance error: ${error.message}`,
      possibleCauses: [
        'High server load or traffic',
        'Large data processing request',
        'Slow network connection',
        'Browser performance limitations'
      ],
      recoveryActions: [
        {
          id: 'wait-retry',
          label: 'Wait and Retry',
          description: 'Wait a moment and try again',
          action: () => {
            setTimeout(() => window.location.reload(), 2000);
          },
          icon: '⏱️',
          category: 'immediate',
          primary: true
        }
      ],
      preventiveMeasures: [
        'Try during off-peak hours',
        'Reduce the complexity of your requests',
        'Use a faster internet connection',
        'Close other browser tabs to free up resources'
      ]
    };
  }

  // Default error
  return {
    type: 'Unknown Error',
    severity: 'medium',
    userMessage: 'An unexpected error occurred. Our team has been notified.',
    technicalDetails: `Unknown error: ${error.message}`,
    possibleCauses: [
      'Temporary system glitch',
      'Browser compatibility issue',
      'Unexpected data format',
      'Server configuration change'
    ],
    recoveryActions: [
      {
        id: 'reload-page',
        label: 'Reload Page',
        description: 'Refresh the page to try again',
        action: () => window.location.reload(),
        icon: '🔄',
        category: 'immediate',
        primary: true
      },
      {
        id: 'report-issue',
        label: 'Report Issue',
        description: 'Help us fix this by reporting the error',
        action: () => {
          // This would typically open a feedback form or support chat
          console.log('Report issue clicked');
        },
        icon: '📝',
        category: 'diagnostic'
      }
    ],
    preventiveMeasures: [
      'Try refreshing the page',
      'Clear your browser cache',
      'Try using a different browser',
      'Check if the issue persists on other devices'
    ]
  };
}

export default ErrorRecovery;