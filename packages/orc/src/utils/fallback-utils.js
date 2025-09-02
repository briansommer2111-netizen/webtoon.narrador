// src/utils/fallback-utils.js
// Utilidades para implementar estrategias de fallback y degradación elegante

class FallbackUtils {
  /**
   * Ejecuta una operación con una estrategia de fallback
   * @param {Function} primaryOperation - Operación principal
   * @param {Function} fallbackOperation - Operación de respaldo
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación principal o de respaldo
   */
  static async withFallback(primaryOperation, fallbackOperation, context = {}) {
    try {
      // Intentar operación principal
      return await primaryOperation();
    } catch (primaryError) {
      console.warn(`Operación principal fallida en ${context.operationName || 'operación'}, intentando fallback: ${primaryError.message}`);
      
      try {
        // Intentar operación de respaldo
        const result = await fallbackOperation();
        console.log(`Operación de fallback exitosa para ${context.operationName || 'operación'}`);
        return result;
      } catch (fallbackError) {
        console.error(`Operación de fallback también fallida para ${context.operationName || 'operación'}: ${fallbackError.message}`);
        // Lanzar el error de la operación de respaldo
        throw fallbackError;
      }
    }
  }

  /**
   * Ejecuta una operación con degradación elegante
   * @param {Function} operation - Operación a ejecutar
   * @param {any} fallbackValue - Valor de respaldo si la operación falla
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación o valor de respaldo
   */
  static async withGracefulDegradation(operation, fallbackValue = null, context = {}) {
    try {
      return await operation();
    } catch (error) {
      console.warn(`Operación fallida en ${context.operationName || 'operación'}, degradando elegantemente: ${error.message}`);
      return fallbackValue;
    }
  }

  /**
   * Ejecuta operaciones críticas con múltiples estrategias de recuperación
   * @param {Function} criticalOperation - Operación crítica
   * @param {Array<Function>} recoveryStrategies - Estrategias de recuperación en orden de preferencia
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación o de alguna estrategia de recuperación
   */
  static async withRecoveryStrategies(criticalOperation, recoveryStrategies = [], context = {}) {
    try {
      // Intentar operación crítica
      return await criticalOperation();
    } catch (criticalError) {
      console.warn(`Operación crítica fallida en ${context.operationName || 'operación'}: ${criticalError.message}`);
      
      // Intentar cada estrategia de recuperación en orden
      for (let i = 0; i < recoveryStrategies.length; i++) {
        try {
          const strategy = recoveryStrategies[i];
          const result = await strategy(criticalError);
          console.log(`Estrategia de recuperación #${i + 1} exitosa para ${context.operationName || 'operación'}`);
          return result;
        } catch (recoveryError) {
          console.warn(`Estrategia de recuperación #${i + 1} fallida: ${recoveryError.message}`);
          // Continuar con la siguiente estrategia
        }
      }
      
      // Si todas las estrategias fallan, lanzar el error original
      throw criticalError;
    }
  }

  /**
   * Ejecuta una operación con circuit breaker pattern
   * @param {Function} operation - Operación a ejecutar
   * @param {Object} options - Opciones del circuit breaker
   * @param {number} options.failureThreshold - Número de fallos antes de abrir el circuito
   * @param {number} options.resetTimeout - Tiempo en ms antes de intentar resetear el circuito
   * @param {any} fallbackValue - Valor de respaldo si el circuito está abierto
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación o valor de respaldo
   */
  static async withCircuitBreaker(operation, options = {}, fallbackValue = null, context = {}) {
    const {
      failureThreshold = 5,
      resetTimeout = 60000
    } = options;

    // Crear un circuit breaker para esta operación si no existe
    if (!this.circuitBreakers) {
      this.circuitBreakers = new Map();
    }

    const operationKey = context.operationName || operation.name || 'anonymous';
    if (!this.circuitBreakers.has(operationKey)) {
      this.circuitBreakers.set(operationKey, {
        state: 'CLOSED', // CLOSED, OPEN, HALF_OPEN
        failureCount: 0,
        lastFailureTime: null
      });
    }

    const circuitBreaker = this.circuitBreakers.get(operationKey);

    // Verificar estado del circuito
    if (circuitBreaker.state === 'OPEN') {
      // Verificar si es tiempo de resetear
      if (circuitBreaker.lastFailureTime && 
          Date.now() - circuitBreaker.lastFailureTime > resetTimeout) {
        circuitBreaker.state = 'HALF_OPEN';
        console.log(`Circuito HALF_OPEN para ${operationKey}`);
      } else {
        console.warn(`Circuito abierto para ${operationKey}, usando valor de respaldo`);
        return fallbackValue;
      }
    }

    try {
      const result = await operation();
      
      // Resetear el circuito en caso de éxito
      if (circuitBreaker.state === 'HALF_OPEN') {
        console.log(`Circuito cerrado nuevamente para ${operationKey}`);
      }
      
      circuitBreaker.state = 'CLOSED';
      circuitBreaker.failureCount = 0;
      circuitBreaker.lastFailureTime = null;
      
      return result;
    } catch (error) {
      // Registrar fallo
      circuitBreaker.failureCount++;
      circuitBreaker.lastFailureTime = Date.now();
      
      console.warn(`Fallo #${circuitBreaker.failureCount} en ${operationKey}: ${error.message}`);
      
      // Abrir circuito si se alcanza el umbral
      if (circuitBreaker.failureCount >= failureThreshold) {
        circuitBreaker.state = 'OPEN';
        console.error(`Circuito abierto para ${operationKey} después de ${failureThreshold} fallos`);
      }
      
      // Si el circuito estaba medio abierto, cerrarlo
      if (circuitBreaker.state === 'HALF_OPEN') {
        circuitBreaker.state = 'OPEN';
        console.error(`Circuito abierto para ${operationKey} (HALF_OPEN -> OPEN)`);
      }
      
      return fallbackValue;
    }
  }

  /**
   * Ejecuta operaciones en paralelo con fallback individual
   * @param {Array<Object>} operations - Array de objetos {operation, fallback, context}
   * @returns {Promise<Array>} Resultados de las operaciones
   */
  static async parallelWithFallback(operations) {
    const promises = operations.map(({ operation, fallback, context }) => 
      this.withFallback(operation, fallback, context)
    );
    
    return await Promise.all(promises);
  }

  /**
   * Ejecuta operaciones con timeout y fallback
   * @param {Function} operation - Operación a ejecutar
   * @param {Function} fallback - Operación de fallback
   * @param {number} timeoutMs - Tiempo máximo en ms
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación o fallback
   */
  static async withTimeoutAndFallback(operation, fallback, timeoutMs = 5000, context = {}) {
    return await this.withFallback(
      () => Promise.race([
        operation(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), timeoutMs)
        )
      ]),
      fallback,
      { ...context, timeout: timeoutMs }
    );
  }

  /**
   * Ejecuta una operación con degradación elegante progresiva
   * @param {Function} operation - Operación principal
   * @param {Array<Object>} degradationLevels - Niveles de degradación [{operation, fallbackValue, priority}]
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación o valor degradado
   */
  static async withProgressiveDegradation(operation, degradationLevels = [], context = {}) {
    try {
      // Intentar operación principal
      return await operation();
    } catch (primaryError) {
      console.warn(`Operación principal fallida en ${context.operationName || 'operación'}: ${primaryError.message}`);
      
      // Ordenar niveles de degradación por prioridad (mayor prioridad primero)
      const sortedLevels = [...degradationLevels].sort((a, b) => b.priority - a.priority);
      
      // Intentar cada nivel de degradación en orden de prioridad
      for (const level of sortedLevels) {
        try {
          const result = await level.operation();
          console.log(`Degradación nivel ${level.priority} exitosa para ${context.operationName || 'operación'}`);
          return result;
        } catch (degradationError) {
          console.warn(`Degradación nivel ${level.priority} fallida: ${degradationError.message}`);
          // Continuar con el siguiente nivel de degradación
        }
      }
      
      // Si todos los niveles de degradación fallan, devolver el valor de fallback más básico
      const basicFallback = sortedLevels.find(level => level.priority === 0) || 
                           sortedLevels[sortedLevels.length - 1];
      
      if (basicFallback) {
        console.log(`Usando fallback básico para ${context.operationName || 'operación'}`);
        return basicFallback.fallbackValue || null;
      }
      
      // Si no hay fallback, lanzar el error original
      throw primaryError;
    }
  }

  /**
   * Ejecuta una operación opcional con degradación silenciosa
   * @param {Function} operation - Operación opcional
   * @param {any} defaultValue - Valor por defecto si la operación falla
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación o valor por defecto
   */
  static async withSilentDegradation(operation, defaultValue = null, context = {}) {
    try {
      return await operation();
    } catch (error) {
      // Registrar el error pero no mostrarlo en consola para operaciones opcionales
      console.debug(`Operación opcional fallida en ${context.operationName || 'operación'}: ${error.message}`);
      return defaultValue;
    }
  }
}

module.exports = FallbackUtils;