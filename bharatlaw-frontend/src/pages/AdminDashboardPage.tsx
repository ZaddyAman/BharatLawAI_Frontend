import React, { useState, useEffect } from 'react';
import { Activity, Database, RefreshCw, Server, AlertTriangle, CheckCircle, XCircle, TrendingUp, Zap } from 'lucide-react';

interface SystemMetrics {
  status: string;
  database: {
    connected: boolean;
    users: number;
    response_time_ms: number;
  };
  rag_system: {
    engine: string;
    pinecone_configured: boolean;
    response_time_ms: number;
  };
  system: {
    cpu_percent: number;
    memory_percent: number;
    total_response_time_ms: number;
  };
  timestamp: number;
}

interface CacheStats {
  status: string;
  cache_stats: any;
  warming_status: any;
  invalidation_stats: any;
  timestamp: number;
}

interface PerformanceMetrics {
  status: string;
  performance_metrics: any;
  timestamp: number;
}

const AdminDashboardPage: React.FC = () => {
  const [systemHealth, setSystemHealth] = useState<SystemMetrics | null>(null);
  const [cacheStats, setCacheStats] = useState<CacheStats | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState('overview');

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch system health
      const healthResponse = await fetch('http://localhost:8000/health/detailed');
      const healthData = await healthResponse.json();
      setSystemHealth(healthData);

      // Fetch cache stats
      const cacheResponse = await fetch('http://localhost:8000/cache/stats');
      const cacheData = await cacheResponse.json();
      setCacheStats(cacheData);

      // Fetch performance metrics
      const perfResponse = await fetch('http://localhost:8000/monitoring/performance');
      const perfData = await perfResponse.json();
      setPerformanceMetrics(perfData);

      setLastRefresh(new Date());
    } catch (err) {
      setError('Failed to fetch monitoring data. Make sure the backend is running.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'healthy':
      case 'success':
        return 'bg-green-500';
      case 'degraded':
      case 'warning':
        return 'bg-yellow-500';
      case 'unhealthy':
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'healthy':
      case 'success':
        return '✅';
      case 'degraded':
      case 'warning':
        return '⚠️';
      case 'unhealthy':
      case 'error':
        return '❌';
      default:
        return '🔧';
    }
  };

  if (loading && !systemHealth) {
    return (
      <div className="min-h-screen bg-black p-6 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900"></div>
          <div className="legal-pattern"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col items-center justify-center h-64 space-y-6">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-2 border-gray-600 border-t-white"></div>
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold font-heading text-white mb-2">Loading Dashboard</h2>
              <p className="text-gray-400 font-body">Gathering system metrics...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900"></div>
        <div className="legal-pattern"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold font-heading text-white mb-2 professional-text">
                Admin Dashboard
              </h1>
              <p className="text-gray-300 font-body text-lg">System monitoring and performance analytics</p>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-600 disabled:opacity-50 transition-all duration-200 border border-gray-600 hover:border-gray-500"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
          <div className="mt-4 text-sm text-gray-400 font-body">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-6 bg-red-900/20 border border-red-500/30 text-red-300 rounded-lg backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <div>
                <strong className="text-red-200">System Error:</strong>
                <p className="text-red-300 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* System Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-gray-600/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-300 font-body">System Status</h3>
              <div className="flex items-center gap-2">
                {systemHealth?.status?.toLowerCase() === 'healthy' && <CheckCircle className="w-5 h-5 text-green-400" />}
                {systemHealth?.status?.toLowerCase() === 'degraded' && <AlertTriangle className="w-5 h-5 text-yellow-400" />}
                {systemHealth?.status?.toLowerCase() === 'unhealthy' && <XCircle className="w-5 h-5 text-red-400" />}
              </div>
            </div>
            <div className="mb-3">
              <span className={`px-3 py-1 rounded-full text-white text-sm font-medium ${
                systemHealth?.status?.toLowerCase() === 'healthy' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                systemHealth?.status?.toLowerCase() === 'degraded' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
                'bg-red-500/20 text-red-300 border border-red-500/30'
              }`}>
                {systemHealth?.status || 'Unknown'}
              </span>
            </div>
            <p className="text-xs text-gray-400 font-body">Overall system health</p>
          </div>

          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-gray-600/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-300 font-body">Database</h3>
              <Database className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-xl font-bold mb-2 text-white">
              {systemHealth?.database?.connected ? 'Connected' : 'Disconnected'}
            </div>
            <p className="text-xs text-gray-400 font-body">
              {systemHealth?.database?.users || 0} users
            </p>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Response Time</span>
                <span>{systemHealth?.database?.response_time_ms?.toFixed(1) || 0}ms</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-400 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((systemHealth?.database?.response_time_ms || 0) / 10, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-gray-600/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-300 font-body">RAG System</h3>
              <Server className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-xl font-bold mb-2 text-white">
              {systemHealth?.rag_system?.pinecone_configured ? 'Ready' : 'Offline'}
            </div>
            <p className="text-xs text-gray-400 font-body">
              {systemHealth?.rag_system?.engine || 'Unknown'} engine
            </p>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Response Time</span>
                <span>{systemHealth?.rag_system?.response_time_ms?.toFixed(1) || 0}ms</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div
                  className="bg-gradient-to-r from-purple-500 to-purple-400 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((systemHealth?.rag_system?.response_time_ms || 0) / 20, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-gray-600/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-300 font-body">Cache Status</h3>
              <Activity className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="text-xl font-bold mb-2 text-white">
              {cacheStats?.status === 'success' ? 'Active' : 'Inactive'}
            </div>
            <p className="text-xs text-gray-400 font-body">
              Performance optimized
            </p>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Status</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  cacheStats?.status === 'success'
                    ? 'bg-green-500/20 text-green-300'
                    : 'bg-gray-500/20 text-gray-300'
                }`}>
                  {cacheStats?.status === 'success' ? 'Healthy' : 'Unknown'}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div
                  className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: cacheStats?.status === 'success' ? '100%' : '0%' }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-gray-900/50 p-1 rounded-lg border border-gray-700/50 backdrop-blur-sm">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'performance', label: 'Performance', icon: TrendingUp },
              { id: 'cache', label: 'Cache', icon: Zap },
              { id: 'system', label: 'System', icon: Server }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-gray-700 to-gray-600 text-white border border-gray-600/50'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-xl border border-gray-700/50">
              <h3 className="text-xl font-bold font-heading text-white mb-6 flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-400" />
                Database Health
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Connection Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    systemHealth?.database?.connected
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {systemHealth?.database?.connected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Response Time</span>
                  <span className="font-mono text-white">
                    {systemHealth?.database?.response_time_ms?.toFixed(2) || 0}ms
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Total Users</span>
                  <span className="font-mono text-white">{systemHealth?.database?.users || 0}</span>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-xl border border-gray-700/50">
              <h3 className="text-xl font-bold font-heading text-white mb-6 flex items-center gap-2">
                <Server className="w-5 h-5 text-purple-400" />
                RAG System
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Engine</span>
                  <span className="px-3 py-1 bg-gray-700/50 rounded-lg text-sm text-gray-200">
                    {systemHealth?.rag_system?.engine || 'Unknown'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Pinecone</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    systemHealth?.rag_system?.pinecone_configured
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                  }`}>
                    {systemHealth?.rag_system?.pinecone_configured ? 'Configured' : 'Not Configured'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Response Time</span>
                  <span className="font-mono text-white">
                    {systemHealth?.rag_system?.response_time_ms?.toFixed(2) || 0}ms
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="glass-card p-6 rounded-xl border border-gray-700/50">
            <h3 className="text-xl font-bold font-heading text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Performance Metrics
            </h3>
            {performanceMetrics?.performance_metrics ? (
              <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/30">
                <pre className="text-gray-300 text-sm overflow-auto font-mono leading-relaxed">
                  {JSON.stringify(performanceMetrics.performance_metrics, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">📊</div>
                <p className="text-gray-400 font-body">No performance data available</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'cache' && (
          <div className="glass-card p-6 rounded-xl border border-gray-700/50">
            <h3 className="text-xl font-bold font-heading text-white mb-6 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Cache Statistics
            </h3>
            {cacheStats ? (
              <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/30">
                <pre className="text-gray-300 text-sm overflow-auto font-mono leading-relaxed">
                  {JSON.stringify(cacheStats, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">⚡</div>
                <p className="text-gray-400 font-body">No cache data available</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-xl border border-gray-700/50">
              <h3 className="text-xl font-bold font-heading text-white mb-6 flex items-center gap-2">
                <Server className="w-5 h-5 text-blue-400" />
                Application Health
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-300 font-body">Overall Status</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      systemHealth?.status?.toLowerCase() === 'healthy' ? 'bg-green-500/20 text-green-300' :
                      systemHealth?.status?.toLowerCase() === 'degraded' ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {systemHealth?.status || 'Unknown'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: systemHealth?.status?.toLowerCase() === 'healthy' ? '100%' : systemHealth?.status?.toLowerCase() === 'degraded' ? '60%' : '20%' }}
                    ></div>
                  </div>
                </div>
                <div className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-300 font-body">API Endpoints</span>
                    <span className="text-green-300 font-medium">Operational</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: '100%' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-xl border border-gray-700/50">
              <h3 className="text-xl font-bold font-heading text-white mb-6 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-400" />
                Performance Overview
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Database Response</span>
                  <span className="font-mono text-white">
                    {systemHealth?.database?.response_time_ms?.toFixed(2) || 0}ms
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">RAG System</span>
                  <span className="font-mono text-white">
                    {systemHealth?.rag_system?.response_time_ms?.toFixed(2) || 0}ms
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Total Response</span>
                  <span className="font-mono text-white">
                    {systemHealth?.system?.total_response_time_ms?.toFixed(2) || 0}ms
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg">
                  <span className="text-gray-300 font-body">Cache Status</span>
                  <span className={`font-medium ${
                    cacheStats?.status === 'success' ? 'text-green-300' : 'text-gray-400'
                  }`}>
                    {cacheStats?.status === 'success' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;