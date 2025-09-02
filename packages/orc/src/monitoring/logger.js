// src/monitoring/logger.js
// Sistema de registro para el módulo OrC

class Logger {
  constructor(config = {}) {
    this.config = {
      level: config.level || 'info',
      format: config.format || 'simple',
      ...config
    };
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
  }

  /**
   * Registra un mensaje de error
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  error(message, metadata = {}) {
    this.log('error', message, metadata);
  }

  /**
   * Registra un mensaje de advertencia
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  warn(message, metadata = {}) {
    this.log('warn', message, metadata);
  }

  /**
   * Registra un mensaje informativo
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  info(message, metadata = {}) {
    this.log('info', message, metadata);
  }

  /**
   * Registra un mensaje de depuración
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  debug(message, metadata = {}) {
    this.log('debug', message, metadata);
  }

  /**
   * Registra un mensaje con el nivel especificado
   * @param {string} level - Nivel de registro
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  log(level, message, metadata = {}) {
    // Verificar si el nivel de registro está habilitado
    if (this.levels[level] > this.levels[this.config.level]) {
      return;
    }
    
    const timestamp = new Date().toISOString();
    const formattedMessage = this.formatMessage(level, timestamp, message, metadata);
    
    // En entorno de desarrollo, usar console
    switch (level) {
      case 'error':
        console.error(formattedMessage);
        break;
      case 'warn':
        console.warn(formattedMessage);
        break;
      case 'info':
        console.info(formattedMessage);
        break;
      case 'debug':
        console.debug(formattedMessage);
        break;
      default:
        console.log(formattedMessage);
    }
    
    // En una implementación real, también se guardaría en archivo de registro
  }

  /**
   * Formatea el mensaje de registro
   * @param {string} level - Nivel de registro
   * @param {string} timestamp - Marca de tiempo
   * @param {string} message - Mensaje
   * @param {Object} metadata - Metadatos
   * @returns {string} Mensaje formateado
   */
  formatMessage(level, timestamp, message, metadata) {
    if (this.config.format === 'json') {
      return JSON.stringify({
        timestamp,
        level,
        message,
        ...metadata
      });
    } else {
      // Formato simple
      let formatted = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
      
      if (Object.keys(metadata).length > 0) {
        formatted += ` ${JSON.stringify(metadata)}`;
      }
      
      return formatted;
    }
  }
}

module.exports = Logger;