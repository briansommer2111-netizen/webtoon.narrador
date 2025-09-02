// src/ui/views/MonitoringView.js
// Vista de monitoreo en tiempo real para Webtoon Narrador

import React, { useState, useEffect } from 'react';

const MonitoringView = () => {
  const [metrics, setMetrics] = useState({
    operations: { total: 0, active: 0 },
    performance: { averageResponseTime: 0, maxResponseTime: 0 },
    cache: { hitRate: '0%', hits: 0, misses: 0 },
    errors: 0,
    warnings: 0,
    system: { memoryUsage: 0, cpuUsage: 0 }
  });
  
  const [alerts, setAlerts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(5000); // 5 seconds

  useEffect(() => {
    // Fetch initial metrics
    fetchMetrics();
    
    // Set up polling for metrics
    const interval = setInterval(() => {
      fetchMetrics();
    }, refreshInterval);
    
    // Set up alert polling
    const alertInterval = setInterval(() => {
      fetchAlerts();
    }, 10000); // 10 seconds
    
    return () => {
      clearInterval(interval);
      clearInterval(alertInterval);
    };
  }, [refreshInterval]);

  const fetchMetrics = async () => {
    try {
      // In a real implementation, this would call the backend API
      // For now, we'll simulate data
      const mockMetrics = {
        operations: {
          total: Math.floor(Math.random() * 10000),
          active: Math.floor(Math.random() * 50)
        },
        performance: {
          averageResponseTime: Math.floor(Math.random() * 500),
          maxResponseTime: Math.floor(Math.random() * 2000)
        },
        cache: {
          hitRate: Math.floor(Math.random() * 100) + '%',
          hits: Math.floor(Math.random() * 5000),
          misses: Math.floor(Math.random() * 1000)
        },
        errors: Math.floor(Math.random() * 100),
        warnings: Math.floor(Math.random() * 200),
        system: {
          memoryUsage: Math.floor(Math.random() * 100),
          cpuUsage: Math.floor(Math.random() * 100)
        }
      };
      
      setMetrics(mockMetrics);
      setIsConnected(true);
    } catch (error) {
      console.error('Error fetching metrics:', error);
      setIsConnected(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      // In a real implementation, this would call the backend API
      // For now, we'll simulate data
      const mockAlerts = [
        {
          id: '1',
          timestamp: new Date().toISOString(),
          level: 'warning',
          message: 'High memory usage detected',
          metadata: { memoryUsage: '85%' }
        },
        {
          id: '2',
          timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
          level: 'error',
          message: 'Database connection failed',
          metadata: { retries: 3 }
        }
      ];
      
      setAlerts(mockAlerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const handleRefreshIntervalChange = (interval) => {
    setRefreshInterval(interval);
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="monitoring-view">
      <div className="monitoring-header">
        <h1>Monitoreo en Tiempo Real</h1>
        <div className="monitoring-controls">
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? '● Conectado' : '● Desconectado'}
          </div>
          <div className="refresh-controls">
            <label>Intervalo de actualización:</label>
            <select 
              value={refreshInterval} 
              onChange={(e) => handleRefreshIntervalChange(Number(e.target.value))}
            >
              <option value={1000}>1 segundo</option>
              <option value={5000}>5 segundos</option>
              <option value={10000}>10 segundos</option>
              <option value={30000}>30 segundos</option>
              <option value={60000}>1 minuto</option>
            </select>
          </div>
        </div>
      </div>

      <div className="monitoring-dashboard">
        {/* System Metrics */}
        <div className="metrics-section">
          <h2>Métricas del Sistema</h2>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-value">{metrics.system.memoryUsage}%</div>
              <div className="metric-label">Uso de Memoria</div>
              <div className="metric-progress">
                <div 
                  className="metric-progress-bar" 
                  style={{ 
                    width: `${metrics.system.memoryUsage}%`,
                    backgroundColor: metrics.system.memoryUsage > 80 ? '#f48771' : '#4ec9b0'
                  }}
                ></div>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.system.cpuUsage}%</div>
              <div className="metric-label">Uso de CPU</div>
              <div className="metric-progress">
                <div 
                  className="metric-progress-bar" 
                  style={{ 
                    width: `${metrics.system.cpuUsage}%`,
                    backgroundColor: metrics.system.cpuUsage > 80 ? '#f48771' : '#4ec9b0'
                  }}
                ></div>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.operations.total}</div>
              <div className="metric-label">Operaciones Totales</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.operations.active}</div>
              <div className="metric-label">Operaciones Activas</div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="metrics-section">
          <h2>Rendimiento</h2>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-value">{metrics.performance.averageResponseTime}ms</div>
              <div className="metric-label">Tiempo Promedio de Respuesta</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.performance.maxResponseTime}ms</div>
              <div className="metric-label">Tiempo Máximo de Respuesta</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.cache.hitRate}</div>
              <div className="metric-label">Tasa de Aciertos en Caché</div>
            </div>
          </div>
        </div>

        {/* Error Metrics */}
        <div className="metrics-section">
          <h2>Errores y Advertencias</h2>
          <div className="metrics-grid">
            <div className="metric-card error">
              <div className="metric-value">{metrics.errors}</div>
              <div className="metric-label">Errores</div>
            </div>
            
            <div className="metric-card warning">
              <div className="metric-value">{metrics.warnings}</div>
              <div className="metric-label">Advertencias</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.cache.hits}</div>
              <div className="metric-label">Aciertos en Caché</div>
            </div>
            
            <div className="metric-card">
              <div className="metric-value">{metrics.cache.misses}</div>
              <div className="metric-label">Fallos en Caché</div>
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        <div className="alerts-section">
          <h2>Alertas Recientes</h2>
          {alerts.length > 0 ? (
            <div className="alerts-list">
              {alerts.map(alert => (
                <div key={alert.id} className={`alert-item ${alert.level}`}>
                  <div className="alert-header">
                    <span className={`alert-level ${alert.level}`}>
                      {alert.level.toUpperCase()}
                    </span>
                    <span className="alert-timestamp">
                      {new Date(alert.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="alert-message">{alert.message}</div>
                  {alert.metadata && (
                    <div className="alert-metadata">
                      {Object.entries(alert.metadata).map(([key, value]) => (
                        <span key={key} className="metadata-item">
                          <strong>{key}:</strong> {value}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="no-alerts">No hay alertas recientes</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MonitoringView;