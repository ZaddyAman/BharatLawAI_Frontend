import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  Database,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Settings,
  Zap,
  Clock,
  Server,
  Wifi,
  WifiOff
} from 'lucide-react';

interface SystemMetrics {
  timestamp: string;
  cpu: {
    percent: number;
    count: number;
    count_logical: number;
    load_average: {
      load_1m: number;
      load_5m: number;
      load_15m: number;
    };
  };
  memory: {
    total_gb: number;
    available_gb: number;
    percent: number;
    used_gb: number;
    free_gb: number;
  };
  disk: {
    total_gb: number;
    used_gb: number;
    free_gb: number;
    percent: number;
  };
  network: {
    bytes_sent: number;
    bytes_recv: number;
    packets_sent: number;
    packets_recv: number;
    errors_in: number;
    errors_out: number;
  };
  process: {
    current_memory_mb: number;
    current_cpu_percent: number;
    connections: number;
    threads: number;
    open_files: number;
    create_time: string;
  };
}

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  health_score: number;
  issues: string[];
  timestamp: string;
  response_time_ms: number;
  checks: {
    database: {
      connected: boolean;
      response_time_ms: number;
      users: number;
      conversations: number;
    };
    rag_system: {
      status: string;
      response_time_ms: number;
      pinecone_configured: boolean;
    };
    system: {
      cpu_percent: number;
      memory_percent: number;
      disk_percent: number;
    };
    performance: {
      total_requests: number;
      error_rate: number;
      average_response_time: number;
    };
  };
}

interface PerformanceAnalytics {
  timestamp: string;
  period_hours: number;
  summary: {
    total_requests: number;
    error_rate: number;
    average_response_time: number;
    active_connections: number;
  };
  endpoint_performance: Record<string, any>;
  database_performance: Record<string, any>;
  database_report: any;
  system_metrics: any;
  log_metrics: any;
}

interface ErrorSummary {
  timestamp: string;
  period_hours: number;
  summary: {
    total_api_errors: number;
    total_db_errors: number;
    unique_error_types: number;
    recent_db_errors: number;
  };
  api_errors: Record<string, number>;
  database_errors: Record<string, number>;
  recent_db_errors: Array<{
    query: string;
    timestamp: string;
    connection_id: string;
  }>;
}

interface RealtimeMetrics {
  timestamp: string;
  cpu_percent: number;
  memory_percent: number;
  memory_used_gb: number;
  memory_available_gb: number;
  disk_percent: number;
  disk_used_gb: number;
  disk_free_gb: number;
  network_bytes_sent: number;
  network_bytes_recv: number;
  process_count: number;
  current_process_memory_mb: number;
  current_process_cpu_percent: number;
  thread_count: number;
}

const SystemMonitoringDashboard: React.FC = () => {
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
  const [performanceAnalytics, setPerformanceAnalytics] = useState<PerformanceAnalytics | null>(null);
  const [errorSummary, setErrorSummary] = useState<ErrorSummary | null>(null);
  const [realtimeMetrics, setRealtimeMetrics] = useState<RealtimeMetrics[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'errors' | 'realtime'>('overview');

  const wsRef = useRef<WebSocket | null>(null);

  // Fetch initial data
  useEffect(() => {
    fetchHealthStatus();
    fetchSystemMetrics();
    fetchPerformanceAnalytics();
    fetchErrorSummary();

    // Set up WebSocket for real-time updates
    setupWebSocket();

    // Set up periodic refresh
    const interval = setInterval(() => {
      fetchHealthStatus();
      fetchSystemMetrics();
      fetchPerformanceAnalytics();
      fetchErrorSummary();
    }, 30000); // Refresh every 30 seconds

    return () => {
      clearInterval(interval);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const setupWebSocket = () => {
    const ws = new WebSocket('ws://localhost:8000/api/monitoring/ws');

    ws.onopen = () => {
      setIsConnected(true);
      console.log('Connected to monitoring WebSocket');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'system_metrics') {
        setRealtimeMetrics(prev => [...prev.slice(-99), data.data]); // Keep last 100 metrics
        setLastUpdate(new Date());
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      console.log('Disconnected from monitoring WebSocket');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    wsRef.current = ws;
  };

  const fetchHealthStatus = async () => {
    try {
      const response = await fetch('/api/monitoring/health/detailed');
      const data = await response.json();
      setHealthStatus(data);
    } catch (error) {
      console.error('Failed to fetch health status:', error);
    }
  };

  const fetchSystemMetrics = async () => {
    try {
      const response = await fetch('/api/monitoring/system/metrics');
      const data = await response.json();
      setSystemMetrics(data);
    } catch (error) {
      console.error('Failed to fetch system metrics:', error);
    }
  };

  const fetchPerformanceAnalytics = async () => {
    try {
      const response = await fetch('/api/monitoring/performance/analytics');
      const data = await response.json();
      setPerformanceAnalytics(data);
    } catch (error) {
      console.error('Failed to fetch performance analytics:', error);
    }
  };

  const fetchErrorSummary = async () => {
    try {
      const response = await fetch('/api/monitoring/errors/summary');
      const data = await response.json();
      setErrorSummary(data);
    } catch (error) {
      console.error('Failed to fetch error summary:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400';
      case 'degraded': return 'text-yellow-400';
      case 'unhealthy': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-400/20 border-green-400/30';
      case 'degraded': return 'bg-yellow-400/20 border-yellow-400/30';
      case 'unhealthy': return 'bg-red-400/20 border-red-400/30';
      default: return 'bg-gray-400/20 border-gray-400/30';
    }
  };

  const formatBytes = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatPercentage = (percent: number) => {
    return `${percent.toFixed(1)}%`;
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <div className="bg-gray-900/90 backdrop-blur-md rounded-lg p-6 border border-gray-700/50 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Activity className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">System Monitoring Dashboard</h2>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
            <span className="text-xs text-gray-400">
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-400">
            Last update: {lastUpdate.toLocaleTimeString()}
          </span>
          <button
            onClick={() => {
              fetchHealthStatus();
              fetchSystemMetrics();
              fetchPerformanceAnalytics();
              fetchErrorSummary();
            }}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-600/20 hover:bg-gray-600/30 text-gray-400 hover:text-gray-300 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Health Status Banner */}
      {healthStatus && (
        <div className={`mb-6 p-4 rounded-lg border ${getStatusBgColor(healthStatus.status)}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${
                healthStatus.status === 'healthy' ? 'bg-green-400' :
                healthStatus.status === 'degraded' ? 'bg-yellow-400' : 'bg-red-400'
              }`} />
              <span className={`font-medium ${getStatusColor(healthStatus.status)}`}>
                System Status: {healthStatus.status.toUpperCase()}
              </span>
              <span className="text-gray-400">
                Health Score: {healthStatus.health_score}/100
              </span>
            </div>
            <span className="text-xs text-gray-400">
              Response time: {formatDuration(healthStatus.response_time_ms)}
            </span>
          </div>
          {healthStatus.issues.length > 0 && (
            <div className="mt-2">
              <div className="text-xs text-gray-400 mb-1">Issues:</div>
              <div className="flex flex-wrap gap-2">
                {healthStatus.issues.map((issue, index) => (
                  <span key={index} className="text-xs bg-gray-700/50 px-2 py-1 rounded text-gray-300">
                    {issue}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-800/50 rounded-lg p-1">
        {[
          { key: 'overview', label: 'Overview', icon: Server },
          { key: 'performance', label: 'Performance', icon: TrendingUp },
          { key: 'errors', label: 'Errors', icon: AlertTriangle },
          { key: 'realtime', label: 'Real-time', icon: Zap }
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as any)}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === key
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* System Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* CPU */}
            {systemMetrics && (
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-medium text-gray-300">CPU</span>
                  </div>
                  <span className="text-lg font-bold text-white">
                    {formatPercentage(systemMetrics.cpu.percent)}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  Load: {systemMetrics.cpu.load_average.load_1m.toFixed(2)} / {systemMetrics.cpu.load_average.load_5m.toFixed(2)} / {systemMetrics.cpu.load_average.load_15m.toFixed(2)}
                </div>
              </div>
            )}

            {/* Memory */}
            {systemMetrics && (
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <MemoryStick className="w-4 h-4 text-green-400" />
                    <span className="text-sm font-medium text-gray-300">Memory</span>
                  </div>
                  <span className="text-lg font-bold text-white">
                    {formatPercentage(systemMetrics.memory.percent)}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {formatBytes(systemMetrics.memory.used_gb * 1024**3)} / {formatBytes(systemMetrics.memory.total_gb * 1024**3)}
                </div>
              </div>
            )}

            {/* Disk */}
            {systemMetrics && (
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <HardDrive className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm font-medium text-gray-300">Disk</span>
                  </div>
                  <span className="text-lg font-bold text-white">
                    {formatPercentage(systemMetrics.disk.percent)}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {formatBytes(systemMetrics.disk.used_gb * 1024**3)} / {formatBytes(systemMetrics.disk.total_gb * 1024**3)}
                </div>
              </div>
            )}

            {/* Network */}
            {systemMetrics && (
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Network className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-medium text-gray-300">Network</span>
                  </div>
                  <span className="text-lg font-bold text-white">
                    {formatBytes(systemMetrics.network.bytes_recv)}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  Sent: {formatBytes(systemMetrics.network.bytes_sent)}
                </div>
              </div>
            )}
          </div>

          {/* Database and RAG Status */}
          {healthStatus && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <div className="flex items-center space-x-2 mb-3">
                  <Database className="w-4 h-4 text-blue-400" />
                  <span className="font-medium text-gray-300">Database</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status:</span>
                    <span className={healthStatus.checks.database.connected ? 'text-green-400' : 'text-red-400'}>
                      {healthStatus.checks.database.connected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Response Time:</span>
                    <span className="text-white">{formatDuration(healthStatus.checks.database.response_time_ms)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Users:</span>
                    <span className="text-white">{healthStatus.checks.database.users}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Conversations:</span>
                    <span className="text-white">{healthStatus.checks.database.conversations}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <div className="flex items-center space-x-2 mb-3">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="font-medium text-gray-300">RAG System</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status:</span>
                    <span className="text-green-400">{healthStatus.checks.rag_system.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Response Time:</span>
                    <span className="text-white">{formatDuration(healthStatus.checks.rag_system.response_time_ms)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Pinecone:</span>
                    <span className={healthStatus.checks.rag_system.pinecone_configured ? 'text-green-400' : 'text-red-400'}>
                      {healthStatus.checks.rag_system.pinecone_configured ? 'Configured' : 'Not Configured'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Performance Tab */}
      {activeTab === 'performance' && performanceAnalytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-blue-400">{performanceAnalytics.summary.total_requests}</div>
              <div className="text-xs text-gray-400">Total Requests</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-red-400">{formatPercentage(performanceAnalytics.summary.error_rate)}</div>
              <div className="text-xs text-gray-400">Error Rate</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-green-400">{formatDuration(performanceAnalytics.summary.average_response_time)}</div>
              <div className="text-xs text-gray-400">Avg Response Time</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-purple-400">{performanceAnalytics.summary.active_connections}</div>
              <div className="text-xs text-gray-400">Active Connections</div>
            </div>
          </div>

          {/* Performance Charts would go here */}
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
            <h3 className="text-lg font-medium text-white mb-4">Performance Analytics</h3>
            <div className="text-center py-8 text-gray-400">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Performance charts will be implemented here</p>
            </div>
          </div>
        </div>
      )}

      {/* Errors Tab */}
      {activeTab === 'errors' && errorSummary && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-red-400">{errorSummary.summary.total_api_errors}</div>
              <div className="text-xs text-gray-400">API Errors</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-orange-400">{errorSummary.summary.total_db_errors}</div>
              <div className="text-xs text-gray-400">DB Errors</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-yellow-400">{errorSummary.summary.unique_error_types}</div>
              <div className="text-xs text-gray-400">Error Types</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-purple-400">{errorSummary.summary.recent_db_errors}</div>
              <div className="text-xs text-gray-400">Recent DB Errors</div>
            </div>
          </div>

          {/* Recent Errors */}
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
            <h3 className="text-lg font-medium text-white mb-4">Recent Database Errors</h3>
            {errorSummary.recent_db_errors.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No recent errors</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {errorSummary.recent_db_errors.map((error, index) => (
                  <div key={index} className="bg-gray-700/30 rounded p-3 text-sm">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="text-gray-300 font-mono text-xs mb-1">
                          {error.query.substring(0, 100)}...
                        </div>
                        <div className="text-xs text-gray-400">
                          Connection: {error.connection_id} • {new Date(error.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Real-time Tab */}
      {activeTab === 'realtime' && (
        <div className="space-y-6">
          {realtimeMetrics.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No real-time metrics available</p>
              <p className="text-xs mt-2">Make sure WebSocket connection is active</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* CPU Usage Chart */}
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <h3 className="text-lg font-medium text-white mb-4">CPU Usage</h3>
                <div className="h-32 flex items-end justify-center space-x-1">
                  {realtimeMetrics.slice(-20).map((metric, index) => (
                    <div
                      key={index}
                      className="bg-blue-400 rounded-t"
                      style={{
                        height: `${Math.max(metric.cpu_percent, 5)}%`,
                        width: '4px',
                        minHeight: '4px'
                      }}
                      title={`${metric.cpu_percent.toFixed(1)}%`}
                    />
                  ))}
                </div>
                <div className="text-center text-xs text-gray-400 mt-2">
                  Last 20 measurements
                </div>
              </div>

              {/* Memory Usage Chart */}
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                <h3 className="text-lg font-medium text-white mb-4">Memory Usage</h3>
                <div className="h-32 flex items-end justify-center space-x-1">
                  {realtimeMetrics.slice(-20).map((metric, index) => (
                    <div
                      key={index}
                      className="bg-green-400 rounded-t"
                      style={{
                        height: `${Math.max(metric.memory_percent, 5)}%`,
                        width: '4px',
                        minHeight: '4px'
                      }}
                      title={`${metric.memory_percent.toFixed(1)}%`}
                    />
                  ))}
                </div>
                <div className="text-center text-xs text-gray-400 mt-2">
                  Last 20 measurements
                </div>
              </div>
            </div>
          )}

          {/* Current Metrics */}
          {realtimeMetrics.length > 0 && (
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
              <h3 className="text-lg font-medium text-white mb-4">Current Metrics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-400">CPU</div>
                  <div className="text-white font-medium">
                    {realtimeMetrics[realtimeMetrics.length - 1].cpu_percent.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-gray-400">Memory</div>
                  <div className="text-white font-medium">
                    {realtimeMetrics[realtimeMetrics.length - 1].memory_percent.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-gray-400">Process Memory</div>
                  <div className="text-white font-medium">
                    {realtimeMetrics[realtimeMetrics.length - 1].current_process_memory_mb.toFixed(1)} MB
                  </div>
                </div>
                <div>
                  <div className="text-gray-400">Threads</div>
                  <div className="text-white font-medium">
                    {realtimeMetrics[realtimeMetrics.length - 1].thread_count}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SystemMonitoringDashboard;