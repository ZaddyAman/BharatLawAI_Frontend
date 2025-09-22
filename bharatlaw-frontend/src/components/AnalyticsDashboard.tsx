import React, { useState, useEffect } from 'react';
import { useAnalytics } from '../utils/analytics';
import type { PerformanceMetric, UserInteraction } from '../utils/analytics';
import { BarChart3, TrendingUp, Clock, AlertTriangle, Download, RefreshCw } from 'lucide-react';

const AnalyticsDashboard: React.FC = () => {
  const { getMetrics, getInteractions, exportData } = useAnalytics();
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [interactions, setInteractions] = useState<UserInteraction[]>([]);
  const [activeTab, setActiveTab] = useState<'metrics' | 'interactions'>('metrics');

  useEffect(() => {
    const updateData = () => {
      setMetrics(getMetrics());
      setInteractions(getInteractions());
    };

    updateData();
    const interval = setInterval(updateData, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [getMetrics, getInteractions]);

  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatDuration = (ms: number): string => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getMetricColor = (name: string): string => {
    switch (name) {
      case 'LCP': return 'text-green-400';
      case 'FID': return 'text-yellow-400';
      case 'CLS': return 'text-red-400';
      default: return 'text-blue-400';
    }
  };

  const getInteractionIcon = (type: string) => {
    switch (type) {
      case 'search': return '🔍';
      case 'navigation': return '🧭';
      case 'click': return '👆';
      case 'error': return '❌';
      case 'performance': return '📊';
      default: return '📝';
    }
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bharatlaw-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-gray-900/90 backdrop-blur-md rounded-lg p-6 border border-gray-700/50 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <BarChart3 className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">Analytics Dashboard</h2>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleExport}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button
            onClick={() => {
              setMetrics(getMetrics());
              setInteractions(getInteractions());
            }}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-600/20 hover:bg-gray-600/30 text-gray-400 hover:text-gray-300 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-800/50 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('metrics')}
          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'metrics'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
          }`}
        >
          Performance Metrics ({metrics.length})
        </button>
        <button
          onClick={() => setActiveTab('interactions')}
          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'interactions'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
          }`}
        >
          User Interactions ({interactions.length})
        </button>
      </div>

      {/* Metrics Tab */}
      {activeTab === 'metrics' && (
        <div className="space-y-4">
          {metrics.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No performance metrics recorded yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {metrics.slice(-20).reverse().map((metric, index) => (
                <div key={index} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-300">{formatTime(metric.timestamp)}</span>
                    </div>
                    <span className={`text-sm font-mono ${getMetricColor(metric.name)}`}>
                      {formatDuration(metric.value)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <span className="text-white font-medium">{metric.name}</span>
                    {metric.metadata && (
                      <div className="text-xs text-gray-400 mt-1">
                        {Object.entries(metric.metadata).map(([key, value]) => (
                          <span key={key} className="mr-3">
                            {key}: {String(value)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interactions Tab */}
      {activeTab === 'interactions' && (
        <div className="space-y-4">
          {interactions.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No user interactions recorded yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {interactions.slice(-20).reverse().map((interaction, index) => (
                <div key={index} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{getInteractionIcon(interaction.type)}</span>
                      <span className="text-sm text-gray-300">{formatTime(interaction.timestamp)}</span>
                    </div>
                    <span className="text-xs bg-gray-700 px-2 py-1 rounded-full text-gray-300">
                      {interaction.type}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="text-white text-sm">
                      <span className="text-gray-400">Page:</span> {interaction.page}
                    </div>
                    {interaction.element && (
                      <div className="text-white text-sm mt-1">
                        <span className="text-gray-400">Element:</span> {interaction.element}
                      </div>
                    )}
                    {interaction.data && (
                      <div className="text-xs text-gray-400 mt-2 bg-gray-900/50 rounded p-2">
                        {Object.entries(interaction.data).map(([key, value]) => (
                          <div key={key}>
                            <span className="text-gray-500">{key}:</span> {String(value)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-700/50">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">{metrics.length}</div>
          <div className="text-xs text-gray-400">Metrics</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">{interactions.length}</div>
          <div className="text-xs text-gray-400">Interactions</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400">
            {interactions.filter(i => i.type === 'error').length}
          </div>
          <div className="text-xs text-gray-400">Errors</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400">
            {interactions.filter(i => i.type === 'search').length}
          </div>
          <div className="text-xs text-gray-400">Searches</div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;