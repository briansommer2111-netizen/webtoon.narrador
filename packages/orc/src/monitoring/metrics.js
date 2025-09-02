// src/monitoring/metrics.js
// Métricas de rendimiento para el módulo OrC

class Metrics {
  constructor(config = {}) {
    this.config = {
      collectInterval: config.collectInterval || 60000, // 1 minuto
      ...config
    };
    
    this.metrics = {
      moduleCalls: {}, // Contador de llamadas por módulo
      processingTimes: {}, // Tiempos de procesamiento
      errors: {}, // Contador de errores por tipo
      resourceUsage: {
        memory: [],
        cpu: []
      }
    };
    
    this.startTime = Date.now();
  }

  /**
   * Registra el inicio de una operación
   * @param {string} operationName - Nombre de la operación
   * @returns {string} ID de la operación
   */
  startOperation(operationName) {
    const operationId = `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    if (!this.metrics.processingTimes[operationName]) {
      this.metrics.processingTimes[operationName] = [];
    }
    
    this.metrics.processingTimes[operationName][operationId] = {
      startTime: Date.now(),
      operationName
    };
    
    return operationId;
  }

  /**
   * Registra el final de una operación
   * @param {string} operationId - ID de la operación
   */
  endOperation(operationId) {
    const now = Date.now();
    
    // Encontrar la operación
    for (const [operationName, operations] of Object.entries(this.metrics.processingTimes)) {
      if (operations[operationId]) {
        const operation = operations[operationId];
        const duration = now - operation.startTime;
        
        // Guardar la duración
        this.metrics.processingTimes[operationName].push(duration);
        
        // Eliminar la operación del tracking
        delete operations[operationId];
        
        break;
      }
    }
  }

  /**
   * Registra una llamada a un módulo
   * @param {string} moduleName - Nombre del módulo
   */
  recordModuleCall(moduleName) {
    if (!this.metrics.moduleCalls[moduleName]) {
      this.metrics.moduleCalls[moduleName] = 0;
    }
    
    this.metrics.moduleCalls[moduleName]++;
  }

  /**
   * Registra un error
   * @param {string} errorType - Tipo de error
   */
  recordError(errorType) {
    if (!this.metrics.errors[errorType]) {
      this.metrics.errors[errorType] = 0;
    }
    
    this.metrics.errors[errorType]++;
  }

  /**
   * Registra el uso de recursos
   * @param {Object} usage - Datos de uso de recursos
   */
  recordResourceUsage(usage) {
    const timestamp = Date.now();
    
    if (usage.memory) {
      this.metrics.resourceUsage.memory.push({
        timestamp,
        value: usage.memory
      });
    }
    
    if (usage.cpu) {
      this.metrics.resourceUsage.cpu.push({
        timestamp,
        value: usage.cpu
      });
    }
    
    // Mantener solo los últimos 100 registros
    if (this.metrics.resourceUsage.memory.length > 100) {
      this.metrics.resourceUsage.memory.shift();
    }
    
    if (this.metrics.resourceUsage.cpu.length > 100) {
      this.metrics.resourceUsage.cpu.shift();
    }
  }

  /**
   * Obtiene las métricas actuales
   * @returns {Object} Métricas
   */
  getMetrics() {
    return {
      ...this.metrics,
      uptime: Date.now() - this.startTime
    };
  }

  /**
   * Obtiene estadísticas resumidas
   * @returns {Object} Estadísticas
   */
  getStats() {
    const stats = {};
    
    // Calcular promedios de tiempos de procesamiento
    for (const [operationName, times] of Object.entries(this.metrics.processingTimes)) {
      if (Array.isArray(times) && times.length > 0) {
        const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;
        stats[`${operationName}_avg_time`] = avgTime;
        stats[`${operationName}_count`] = times.length;
      }
    }
    
    // Copiar contadores de llamadas a módulos
    stats.moduleCalls = { ...this.metrics.moduleCalls };
    
    // Copiar contadores de errores
    stats.errors = { ...this.metrics.errors };
    
    // Calcular uso promedio de recursos
    if (this.metrics.resourceUsage.memory.length > 0) {
      const memValues = this.metrics.resourceUsage.memory.map(m => m.value);
      stats.avgMemoryUsage = memValues.reduce((sum, val) => sum + val, 0) / memValues.length;
    }
    
    if (this.metrics.resourceUsage.cpu.length > 0) {
      const cpuValues = this.metrics.resourceUsage.cpu.map(c => c.value);
      stats.avgCpuUsage = cpuValues.reduce((sum, val) => sum + val, 0) / cpuValues.length;
    }
    
    stats.uptime = Date.now() - this.startTime;
    
    return stats;
  }

  /**
   * Reinicia las métricas
   */
  reset() {
    this.metrics = {
      moduleCalls: {},
      processingTimes: {},
      errors: {},
      resourceUsage: {
        memory: [],
        cpu: []
      }
    };
    this.startTime = Date.now();
  }
}

module.exports = Metrics;