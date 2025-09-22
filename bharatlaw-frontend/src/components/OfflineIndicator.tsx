import React from 'react';
import { useServiceWorker, formatBytes } from '../utils/serviceWorker';
import { Wifi, WifiOff, Database, Trash2, RefreshCw } from 'lucide-react';

const OfflineIndicator: React.FC = () => {
  const {
    isOffline,
    isSupported,
    isActive,
    cacheSize,
    clearCache,
    updateApp,
    requestNotificationPermission
  } = useServiceWorker();

  const [showDetails, setShowDetails] = React.useState(false);

  if (!isSupported) {
    return null; // Service workers not supported
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-gray-900/90 backdrop-blur-md border border-gray-700/50 rounded-lg p-3 shadow-lg">
        {/* Main status indicator */}
        <div className="flex items-center space-x-2 mb-2">
          <div className={`w-3 h-3 rounded-full ${isOffline ? 'bg-red-500' : 'bg-green-500'}`} />
          <span className="text-sm font-medium text-white">
            {isOffline ? 'Offline' : 'Online'}
          </span>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <Database className="w-4 h-4" />
          </button>
        </div>

        {/* Service worker status */}
        {isActive && (
          <div className="text-xs text-gray-400 mb-2">
            PWA Active
          </div>
        )}

        {/* Expanded details */}
        {showDetails && (
          <div className="space-y-2 pt-2 border-t border-gray-700/50">
            {/* Cache size */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-300">Cache Size:</span>
              <span className="text-white font-mono">{formatBytes(cacheSize)}</span>
            </div>

            {/* Action buttons */}
            <div className="flex space-x-2">
              <button
                onClick={clearCache}
                className="flex items-center space-x-1 px-2 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 rounded text-xs transition-colors"
                title="Clear cache"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>

              <button
                onClick={updateApp}
                className="flex items-center space-x-1 px-2 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 rounded text-xs transition-colors"
                title="Update app"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Update</span>
              </button>
            </div>

            {/* Notification permission */}
            <button
              onClick={requestNotificationPermission}
              className="w-full text-xs px-2 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 hover:text-purple-300 rounded transition-colors"
            >
              Enable Notifications
            </button>

            {/* Offline features */}
            {isOffline && (
              <div className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded p-2 mt-2">
                <div className="font-medium mb-1">Offline Features:</div>
                <ul className="space-y-1 text-yellow-300">
                  <li>• Browse cached documents</li>
                  <li>• View chat history</li>
                  <li>• Access saved searches</li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Connection status toast */}
      {isOffline && (
        <div className="absolute -top-12 left-0 bg-red-600/90 text-white px-3 py-1 rounded text-sm whitespace-nowrap">
          <WifiOff className="w-4 h-4 inline mr-1" />
          You're offline
        </div>
      )}
    </div>
  );
};

export default OfflineIndicator;