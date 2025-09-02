// src/utils/logger.js
// Utilidad de registro para el módulo SPM

class Logger {
  constructor() {
    this.levels = {
      ERROR: 0,
      WARN: 1,
      INFO: 2,
      DEBUG: 3
    };
    
    this.currentLevel = this.levels.INFO;
  }

  /**
   * Establece el nivel de registro
   * @param {string} level - Nivel de registro
   */
  setLevel(level) {
    if (this.levels.hasOwnProperty(level)) {
      this.currentLevel = this.levels[level];
    }
  }

  /**
   * Registra un mensaje de error
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  error(message, metadata = {}) {
    if (this.currentLevel >= this.levels.ERROR) {
      console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, metadata);
    }
  }

  /**
   * Registra un mensaje de advertencia
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  warn(message, metadata = {}) {
    if (this.currentLevel >= this.levels.WARN) {
      console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, metadata);
    }
  }

  /**
   * Registra un mensaje de información
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  info(message, metadata = {}) {
    if (this.currentLevel >= this.levels.INFO) {
      console.info(`[INFO] ${new Date().toISOString()} - ${message}`, metadata);
    }
  }

  /**
   * Registra un mensaje de depuración
   * @param {string} message - Mensaje a registrar
   * @param {Object} metadata - Metadatos adicionales
   */
  debug(message, metadata = {}) {
    if (this.currentLevel >= this.levels.DEBUG) {
      console.debug(`[DEBUG] ${new Date().toISOString()} - ${message}`, metadata);
    }
  }
}

module.exports = { Logger };