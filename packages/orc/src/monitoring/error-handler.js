// src/monitoring/error-handler.js
// Manejador centralizado de errores con estrategias de recuperación

const ErrorLogger = require('./error-logger');

class ErrorHandler {
  /**
   * Constructor del manejador de errores
   * @param {Object} config - Configuración del manejador
   */
  constructor(config = {}) {
    this.logger = new ErrorLogger(config.logger || {});
    this.config = {
      enableRecovery: config.enableRecovery !== false,
      maxRetryAttempts: config.maxRetryAttempts || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
  }

  /**
   * Maneja un error con registro y posibles estrategias de recuperación
   * @param {Error} error - Error a manejar
   * @param {Object} context - Contexto adicional
   * @param {Function} recoveryStrategy - Estrategia de recuperación opcional
   * @returns {Promise<any>} Resultado de la recuperación o null
   */
  async handleError(error, context = {}, recoveryStrategy = null) {
    try {
      // Registrar el error
      await this.logger.logError(error, context);
      
      // Si se proporciona una estrategia de recuperación y está habilitada, intentarla
      if (this.config.enableRecovery && recoveryStrategy) {
        return await this._attemptRecovery(error, context, recoveryStrategy);
      }
      
      return null;
    } catch (handlerError) {
      console.error('Error en el manejador de errores:', handlerError.message);
      return null;
    }
  }

  /**
   * Intenta recuperarse de un error usando una estrategia específica
   * @private
   * @param {Error} error - Error a recuperar
   * @param {Object} context - Contexto adicional
   * @param {Function} recoveryStrategy - Estrategia de recuperación
   * @returns {Promise<any>} Resultado de la recuperación
   */
  async _attemptRecovery(error, context, recoveryStrategy) {
    try {
      console.log(`Intentando recuperación de error: ${error.message}`);
      
      // Intentar la estrategia de recuperación
      const result = await recoveryStrategy(error, context);
      
      // Registrar éxito en la recuperación
      await this.logger.logInfo(`Recuperación exitosa de error: ${error.message}`, context);
      
      return result;
    } catch (recoveryError) {
      // Registrar fallo en la recuperación
      await this.logger.logError(recoveryError, {
        ...context,
        originalError: error.message,
        recoveryFailed: true
      });
      
      throw recoveryError;
    }
  }

  /**
   * Maneja un error con reintentos
   * @param {Function} operation - Operación a ejecutar
   * @param {Object} context - Contexto adicional
   * @param {number} maxRetries - Número máximo de reintentos
   * @param {number} retryDelay - Retraso entre reintentos
   * @returns {Promise<any>} Resultado de la operación
   */
  async handleWithRetry(operation, context = {}, maxRetries = this.config.maxRetryAttempts, retryDelay = this.config.retryDelay) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        // Registrar intento fallido
        await this.logger.logWarning(error, {
          ...context,
          attempt,
          maxRetries,
          retry: true
        });
        
        // Si no es el último intento, esperar antes de reintentar
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt - 1) * retryDelay;
          console.log(`Reintentando en ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // Si llegamos aquí, todos los intentos fallaron
    await this.logger.logError(lastError, {
      ...context,
      maxRetries,
      allRetriesFailed: true
    });
    
    throw new Error(`Operación falló después de ${maxRetries} intentos: ${lastError.message}`);
  }

  /**
   * Maneja un error con fallback a una operación alternativa
   * @param {Function} primaryOperation - Operación principal
   * @param {Function} fallbackOperation - Operación de respaldo
   * @param {Object} context - Contexto adicional
   * @returns {Promise<any>} Resultado de la operación principal o de respaldo
   */
  async handleWithFallback(primaryOperation, fallbackOperation, context = {}) {
    try {
      // Intentar operación principal
      return await primaryOperation();
    } catch (primaryError) {
      // Registrar error de operación principal
      await this.logger.logWarning(primaryError, {
        ...context,
        fallbackTriggered: true,
        operationType: 'primary'
      });
      
      try {
        // Intentar operación de respaldo
        const result = await fallbackOperation();
        
        // Registrar éxito de operación de respaldo
        await this.logger.logInfo('Operación de respaldo exitosa', {
          ...context,
          fallbackSuccess: true
        });
        
        return result;
      } catch (fallbackError) {
        // Registrar error de operación de respaldo
        await this.logger.logError(fallbackError, {
          ...context,
          fallbackFailed: true,
          operationType: 'fallback'
        });
        
        // Lanzar el error de la operación de respaldo
        throw fallbackError;
      }
    }
  }

  /**
   * Maneja un error con degradación elegante
   * @param {Function} operation - Operación a ejecutar
   * @param {any} fallbackValue - Valor de respaldo si la operación falla
   * @param {Object} context - Contexto adicional
   * @returns {Promise<any>} Resultado de la operación o valor de respaldo
   */
  async handleWithGracefulDegradation(operation, fallbackValue = null, context = {}) {
    try {
      return await operation();
    } catch (error) {
      // Registrar error
      await this.logger.logWarning(error, {
        ...context,
        gracefulDegradation: true
      });
      
      // Devolver valor de respaldo
      return fallbackValue;
    }
  }

  /**
   * Crea un contexto de error estructurado
   * @param {string} moduleName - Nombre del módulo
   * @param {string} functionName - Nombre de la función
   * @param {Object} additionalContext - Contexto adicional
   * @returns {Object} Contexto estructurado
   */
  createContext(moduleName, functionName, additionalContext = {}) {
    return {
      moduleName,
      functionName,
      timestamp: new Date().toISOString(),
      ...additionalContext
    };
  }

  /**
   * Obtiene el registrador de errores
   * @returns {ErrorLogger} Instancia del registrador de errores
   */
  getLogger() {
    return this.logger;
  }
}

module.exports = ErrorHandler;