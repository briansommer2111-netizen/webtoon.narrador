// src/monitoring/enhanced-metrics.js
// Sistema de métricas mejorado para el sistema Webtoon Narrador

class EnhancedMetrics {
  constructor(config = {}) {
    this.config = {
      enabled: config.metricsEnabled !== false,
      collectInterval: config.metricsCollectInterval || 60000, // 1 minute
      enableHistograms: config.enableHistograms !== false,
      histogramBuckets: config.histogramBuckets || [10, 50, 100, 500, 1000, 5000],
      module: config.module || 'orc',
      ...config
    };
    
    // Initialize metrics counters
    this.counters = {
      // Operation counters
      operations: 0,
      errors: 0,
      warnings: 0,
      cacheHits: 0,
      cacheMisses: 0,
      retries: 0,
      connections: 0,
      disconnections: 0,
      
      // Module specific counters
      moduleOperations: {},
      
      // Performance metrics
      totalResponseTime: 0,
      maxResponseTime: 0,
      minResponseTime: Infinity,
      
      // Resource usage
      memoryUsage: 0,
      cpuUsage: 0
    };
    
    // Histograms for response times
    this.histograms = {};
    if (this.config.enableHistograms) {
      this.initializeHistograms();
    }
    
    // Track active operations
    this.activeOperations = new Map();
    
    // Track recent operations for detailed analysis
    this.recentOperations = [];
    this.maxRecentOperations = 1000;
    
    // Track system metrics
    this.systemMetrics = {
      memory: [],
      cpu: [],
      uptime: process.uptime()
    };
    
    // Start collection interval if enabled
    if (this.config.enabled && this.config.collectInterval > 0) {
      this.collectionInterval = setInterval(() => {
        this.collectSystemMetrics();
      }, this.config.collectInterval);
    }
  }

  /**
   * Initialize histograms for response times
   */
  initializeHistograms() {
    const operations = [
      'operation', 'request', 'process', 'save', 'load', 'delete'
    ];
    
    for (const operation of operations) {
      this.histograms[operation] = {
        buckets: this.config.histogramBuckets.map(bucket => ({ le: bucket, count: 0 })),
        count: 0,
        sum: 0
      };
    }
  }

  /**
   * Increment a counter
   * @param {string} counter - Counter name
   * @param {number} value - Value to increment by (default: 1)
   */
  increment(counter, value = 1) {
    if (!this.config.enabled) return;
    
    if (this.counters[counter] !== undefined) {
      this.counters[counter] += value;
    }
  }

  /**
   * Record a response time
   * @param {number} time - Response time in milliseconds
   * @param {string} operation - Operation name (optional)
   */
  recordResponseTime(time, operation = null) {
    if (!this.config.enabled) return;
    
    this.counters.totalResponseTime += time;
    
    if (time > this.counters.maxResponseTime) {
      this.counters.maxResponseTime = time;
    }
    
    if (time < this.counters.minResponseTime) {
      this.counters.minResponseTime = time;
    }
    
    // Update histogram if enabled
    if (this.config.enableHistograms && operation && this.histograms[operation]) {
      const histogram = this.histograms[operation];
      histogram.sum += time;
      histogram.count++;
      
      // Find the appropriate bucket
      for (const bucket of histogram.buckets) {
        if (time <= bucket.le) {
          bucket.count++;
        }
      }
    }
  }

  /**
   * Start tracking an operation
   * @param {string} operation - Operation name
   * @param {Object} metadata - Additional metadata
   * @returns {string} Operation ID
   */
  startOperation(operation, metadata = {}) {
    if (!this.config.enabled) return null;
    
    const operationId = `${operation}-${Date.now()}-${Math.random()}`;
    const startTime = Date.now();
    
    this.activeOperations.set(operationId, {
      operation,
      startTime,
      timestamp: new Date().toISOString(),
      metadata
    });
    
    this.increment('operations');
    
    // Increment module specific counter
    if (!this.counters.moduleOperations[operation]) {
      this.counters.moduleOperations[operation] = 0;
    }
    this.counters.moduleOperations[operation]++;
    
    return operationId;
  }

  /**
   * End tracking an operation
   * @param {string} operationId - Operation ID returned by startOperation
   * @param {Object} resultMetadata - Additional metadata about the operation result
   */
  endOperation(operationId, resultMetadata = {}) {
    if (!this.config.enabled || !operationId) return;
    
    const operation = this.activeOperations.get(operationId);
    if (operation) {
      const duration = Date.now() - operation.startTime;
      this.recordResponseTime(duration, operation.operation);
      
      // Add to recent operations for analysis
      this.recentOperations.push({
        operation: operation.operation,
        duration,
        timestamp: new Date().toISOString(),
        ...operation.metadata,
        ...resultMetadata
      });
      
      if (this.recentOperations.length > this.maxRecentOperations) {
        this.recentOperations.shift();
      }
      
      this.activeOperations.delete(operationId);
    }
  }

  /**
   * Record an error
   * @param {string} type - Error type (e.g., 'network', 'database', 'validation')
   * @param {Object} metadata - Additional error metadata
   */
  recordError(type = 'general', metadata = {}) {
    if (!this.config.enabled) return;
    
    this.increment('errors');
    
    // Record specific error type
    const errorCounter = `error_${type}`;
    if (!this.counters[errorCounter]) {
      this.counters[errorCounter] = 0;
    }
    this.increment(errorCounter);
    
    // Add to recent operations
    this.recentOperations.push({
      operation: 'error',
      type,
      timestamp: new Date().toISOString(),
      ...metadata
    });
    
    if (this.recentOperations.length > this.maxRecentOperations) {
      this.recentOperations.shift();
    }
  }

  /**
   * Record a warning
   * @param {string} type - Warning type
   * @param {Object} metadata - Additional warning metadata
   */
  recordWarning(type = 'general', metadata = {}) {
    if (!this.config.enabled) return;
    
    this.increment('warnings');
    
    // Record specific warning type
    const warningCounter = `warning_${type}`;
    if (!this.counters[warningCounter]) {
      this.counters[warningCounter] = 0;
    }
    this.increment(warningCounter);
    
    // Add to recent operations
    this.recentOperations.push({
      operation: 'warning',
      type,
      timestamp: new Date().toISOString(),
      ...metadata
    });
    
    if (this.recentOperations.length > this.maxRecentOperations) {
      this.recentOperations.shift();
    }
  }

  /**
   * Record a cache hit
   */
  recordCacheHit() {
    if (!this.config.enabled) return;
    
    this.increment('cacheHits');
  }

  /**
   * Record a cache miss
   */
  recordCacheMiss() {
    if (!this.config.enabled) return;
    
    this.increment('cacheMisses');
  }

  /**
   * Record a retry
   */
  recordRetry() {
    if (!this.config.enabled) return;
    
    this.increment('retries');
  }

  /**
   * Record a connection
   */
  recordConnection() {
    if (!this.config.enabled) return;
    
    this.increment('connections');
  }

  /**
   * Record a disconnection
   */
  recordDisconnection() {
    if (!this.config.enabled) return;
    
    this.increment('disconnections');
  }

  /**
   * Record system metrics
   */
  collectSystemMetrics() {
    if (!this.config.enabled) return;
    
    const timestamp = Date.now();
    
    // Collect memory usage
    const memoryUsage = process.memoryUsage();
    this.systemMetrics.memory.push({
      timestamp,
      rss: memoryUsage.rss,
      heapTotal: memoryUsage.heapTotal,
      heapUsed: memoryUsage.heapUsed,
      external: memoryUsage.external
    });
    
    // Keep only recent memory metrics
    if (this.systemMetrics.memory.length > 100) {
      this.systemMetrics.memory.shift();
    }
    
    // Update current memory usage counter
    this.counters.memoryUsage = memoryUsage.heapUsed;
    
    // In a real implementation, we would also collect CPU usage
    // For now, we'll just set it to a placeholder value
    this.counters.cpuUsage = process.cpuUsage ? process.cpuUsage().user : 0;
  }

  /**
   * Get current metrics
   * @returns {Object} Current metrics
   */
  getMetrics() {
    if (!this.config.enabled) {
      return { enabled: false };
    }
    
    const totalOperations = this.counters.operations;
    const averageResponseTime = totalOperations > 0 ? 
      this.counters.totalResponseTime / totalOperations : 0;
      
    const cacheHitRate = (this.counters.cacheHits + this.counters.cacheMisses) > 0 ?
      (this.counters.cacheHits / (this.counters.cacheHits + this.counters.cacheMisses)) * 100 : 0;
    
    const result = {
      enabled: true,
      module: this.config.module,
      counters: { ...this.counters },
      operations: {
        total: totalOperations,
        active: this.activeOperations.size
      },
      performance: {
        averageResponseTime: parseFloat(averageResponseTime.toFixed(2)),
        maxResponseTime: this.counters.maxResponseTime,
        minResponseTime: isFinite(this.counters.minResponseTime) ? this.counters.minResponseTime : 0
      },
      cache: {
        hitRate: parseFloat(cacheHitRate.toFixed(2)) + '%',
        hits: this.counters.cacheHits,
        misses: this.counters.cacheMisses
      },
      system: {
        ...this.systemMetrics,
        currentMemory: this.counters.memoryUsage,
        currentCpu: this.counters.cpuUsage
      },
      timestamp: new Date().toISOString()
    };
    
    // Add histograms if enabled
    if (this.config.enableHistograms) {
      result.histograms = {};
      for (const [operation, histogram] of Object.entries(this.histograms)) {
        result.histograms[operation] = { ...histogram };
      }
    }
    
    return result;
  }

  /**
   * Get recent operations
   * @returns {Array} Array of recent operations
   */
  getRecentOperations() {
    if (!this.config.enabled) return [];
    return [...this.recentOperations];
  }

  /**
   * Reset all metrics
   */
  reset() {
    Object.keys(this.counters).forEach(counter => {
      this.counters[counter] = 0;
    });
    
    this.counters.minResponseTime = Infinity;
    this.activeOperations.clear();
    this.recentOperations = [];
    
    // Reset histograms
    if (this.config.enableHistograms) {
      this.initializeHistograms();
    }
    
    // Reset system metrics
    this.systemMetrics = {
      memory: [],
      cpu: [],
      uptime: process.uptime()
    };
  }

  /**
   * Close metrics collection
   */
  close() {
    if (this.collectionInterval) {
      clearInterval(this.collectionInterval);
    }
  }
  
  /**
   * Get metrics summary
   * @returns {Object} Metrics summary
   */
  getSummary() {
    if (!this.config.enabled) {
      return { enabled: false };
    }
    
    const metrics = this.getMetrics();
    
    return {
      enabled: true,
      module: this.config.module,
      totalOperations: metrics.operations.total,
      activeOperations: metrics.operations.active,
      errorRate: metrics.counters.errors > 0 ? 
        (metrics.counters.errors / (metrics.operations.total + metrics.counters.errors)) * 100 : 0,
      cacheHitRate: metrics.cache.hitRate,
      averageResponseTime: metrics.performance.averageResponseTime,
      uptime: process.uptime()
    };
  }
  
  /**
   * Export metrics in Prometheus format
   * @returns {string} Prometheus formatted metrics
   */
  exportPrometheus() {
    if (!this.config.enabled) return '';
    
    const metrics = this.getMetrics();
    const lines = [];
    
    // Add module prefix
    const prefix = `webtoon_${this.config.module}`;
    
    // Add counters
    for (const [key, value] of Object.entries(metrics.counters)) {
      if (typeof value === 'number') {
        lines.push(`${prefix}_${key} ${value}`);
      }
    }
    
    // Add performance metrics
    lines.push(`${prefix}_average_response_time ${metrics.performance.averageResponseTime}`);
    lines.push(`${prefix}_max_response_time ${metrics.performance.maxResponseTime}`);
    lines.push(`${prefix}_min_response_time ${metrics.performance.minResponseTime}`);
    
    // Add cache metrics
    lines.push(`${prefix}_cache_hit_rate ${parseFloat(metrics.cache.hitRate)}`);
    lines.push(`${prefix}_cache_hits ${metrics.cache.hits}`);
    lines.push(`${prefix}_cache_misses ${metrics.cache.misses}`);
    
    return lines.join('\n');
  }
}

module.exports = EnhancedMetrics;