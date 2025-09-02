// src/utils/retry-utils.js
// Utilidades para implementar mecanismos de reintento con backoff exponencial

class RetryUtils {
  /**
   * Ejecuta una operación con reintentos y backoff exponencial
   * @param {Function} operation - Función a ejecutar
   * @param {Object} options - Opciones de reintento
   * @param {number} options.maxRetries - Número máximo de reintentos
   * @param {number} options.initialDelay - Retraso inicial en ms
   * @param {number} options.maxDelay - Retraso máximo en ms
   * @param {boolean} options.exponentialBackoff - Usar backoff exponencial
   * @param {Function} options.shouldRetry - Función para determinar si se debe reintentar
   * @param {Object} context - Contexto para logging
   * @returns {Promise<any>} Resultado de la operación
   */
  static async retryWithBackoff(operation, options = {}, context = {}) {
    const {
      maxRetries = 3,
      initialDelay = 1000,
      maxDelay = 30000,
      exponentialBackoff = true,
      shouldRetry = () => true
    } = options;

    let lastError;

    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;

        // Si es el último intento, no reintentar
        if (attempt > maxRetries) {
          break;
        }

        // Verificar si se debe reintentar según la función personalizada
        if (!shouldRetry(error)) {
          break;
        }

        // Calcular el retraso
        let delay;
        if (exponentialBackoff) {
          // Backoff exponencial: delay = initialDelay * 2^(attempt-1)
          delay = Math.min(initialDelay * Math.pow(2, attempt - 1), maxDelay);
        } else {
          // Retraso fijo
          delay = initialDelay;
        }

        // Añadir un factor de aleatoriedad para evitar el thundering herd
        const jitter = Math.random() * 0.1 * delay;
        delay = Math.min(delay + jitter, maxDelay);

        console.warn(`Intento ${attempt} fallido en ${context.operationName || 'operación'}: ${error.message}. Reintentando en ${delay}ms...`);

        // Esperar antes de reintentar
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // Si llegamos aquí, todos los intentos fallaron
    throw new Error(`Operación falló después de ${maxRetries} intentos: ${lastError.message}`);
  }

  /**
   * Determina si un error es recuperable y se debe reintentar
   * @param {Error} error - Error a evaluar
   * @returns {boolean} Si se debe reintentar
   */
  static isRecoverableError(error) {
    // Errores de red que pueden ser temporales
    if (error.code === 'ECONNREFUSED' || 
        error.code === 'ECONNRESET' || 
        error.code === 'ETIMEDOUT' || 
        error.code === 'ENOTFOUND') {
      return true;
    }

    // Errores HTTP que pueden ser temporales
    if (error.response) {
      const status = error.response.status;
      // 5xx errores del servidor (temporales)
      // 429 Too Many Requests (rate limiting)
      if (status >= 500 || status === 429) {
        return true;
      }
    }

    // Errores de base de datos que pueden ser temporales
    if (error.message && (
      error.message.includes('SQLITE_BUSY') ||
      error.message.includes('SQLITE_LOCKED') ||
      error.message.includes('timeout') ||
      error.message.includes('connection') ||
      error.message.includes('network')
    )) {
      return true;
    }

    return false;
  }

  /**
   * Crea una función de reintento para operaciones específicas
   * @param {Function} operation - Operación a envolver
   * @param {Object} options - Opciones de reintento
   * @returns {Function} Función envuelta con reintento
   */
  static withRetry(operation, options = {}) {
    return async (...args) => {
      return await this.retryWithBackoff(
        () => operation(...args),
        options,
        { operationName: operation.name || 'anonymous_operation' }
      );
    };
  }

  /**
   * Ejecuta operaciones en paralelo con reintentos individuales
   * @param {Array<Function>} operations - Array de operaciones a ejecutar
   * @param {Object} options - Opciones de reintento
   * @returns {Promise<Array>} Resultados de las operaciones
   */
  static async parallelWithRetry(operations, options = {}) {
    const promises = operations.map((operation, index) => 
      this.retryWithBackoff(operation, options, { 
        operationName: `parallel_operation_${index}` 
      })
    );
    
    return await Promise.all(promises);
  }

  /**
   * Ejecuta operaciones en serie con reintentos y límite de concurrencia
   * @param {Array<Function>} operations - Array de operaciones a ejecutar
   * @param {number} concurrencyLimit - Límite de concurrencia
   * @param {Object} options - Opciones de reintento
   * @returns {Promise<Array>} Resultados de las operaciones
   */
  static async concurrentWithRetry(operations, concurrencyLimit = 5, options = {}) {
    const results = [];
    
    // Procesar en lotes según el límite de concurrencia
    for (let i = 0; i < operations.length; i += concurrencyLimit) {
      const batch = operations.slice(i, i + concurrencyLimit);
      const batchPromises = batch.map((operation, index) => 
        this.retryWithBackoff(operation, options, { 
          operationName: `concurrent_operation_${i + index}` 
        })
      );
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }
    
    return results;
  }
}

module.exports = RetryUtils;