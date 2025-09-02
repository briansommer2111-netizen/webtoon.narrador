// src/monitoring/error-logger.js
// Sistema centralizado de registro y reporte de errores

const fs = require('fs').promises;
const path = require('path');

class ErrorLogger {
  /**
   * Constructor del registrador de errores
   * @param {Object} config - Configuración del registrador
   */
  constructor(config = {}) {
    this.config = {
      logToFile: config.logToFile !== false,
      logToConsole: config.logToConsole !== false,
      logFilePath: config.logFilePath || path.join(__dirname, '../../logs/error.log'),
      maxLogSize: config.maxLogSize || 10 * 1024 * 1024, // 10MB por defecto
      ...config
    };
    
    // Crear directorio de logs si no existe
    this._ensureLogDirectory();
  }

  /**
   * Asegura que el directorio de logs exista
   * @private
   */
  async _ensureLogDirectory() {
    try {
      const logDir = path.dirname(this.config.logFilePath);
      await fs.mkdir(logDir, { recursive: true });
    } catch (error) {
      console.error('Error creando directorio de logs:', error.message);
    }
  }

  /**
   * Registra un error
   * @param {Error} error - Error a registrar
   * @param {Object} context - Contexto adicional
   * @param {string} level - Nivel de error (error, warn, info)
   */
  async logError(error, context = {}, level = 'error') {
    try {
      const timestamp = new Date().toISOString();
      const errorInfo = {
        timestamp,
        level,
        message: error.message || 'Error desconocido',
        stack: error.stack || 'No stack trace available',
        context,
        moduleName: context.moduleName || 'Unknown',
        functionName: context.functionName || 'Unknown'
      };

      // Formatear mensaje de error
      const logMessage = `[${timestamp}] [${level.toUpperCase()}] [${errorInfo.moduleName}:${errorInfo.functionName}] ${errorInfo.message}\nStack: ${errorInfo.stack}\nContext: ${JSON.stringify(context)}\n---\n`;

      // Registrar en consola si está habilitado
      if (this.config.logToConsole) {
        if (level === 'error') {
          console.error(logMessage);
        } else if (level === 'warn') {
          console.warn(logMessage);
        } else {
          console.info(logMessage);
        }
      }

      // Registrar en archivo si está habilitado
      if (this.config.logToFile) {
        await this._writeToFile(logMessage);
      }

      return errorInfo;
    } catch (logError) {
      console.error('Error al registrar error:', logError.message);
      return null;
    }
  }

  /**
   * Escribe un mensaje en el archivo de log
   * @private
   * @param {string} message - Mensaje a escribir
   */
  async _writeToFile(message) {
    try {
      // Verificar tamaño del archivo y rotar si es necesario
      await this._rotateLogFileIfNecessary();
      
      // Escribir en el archivo
      await fs.appendFile(this.config.logFilePath, message);
    } catch (error) {
      console.error('Error escribiendo en archivo de log:', error.message);
    }
  }

  /**
   * Rota el archivo de log si excede el tamaño máximo
   * @private
   */
  async _rotateLogFileIfNecessary() {
    try {
      // Verificar si el archivo existe
      try {
        await fs.access(this.config.logFilePath);
      } catch {
        // El archivo no existe, no es necesario rotar
        return;
      }

      // Obtener estadísticas del archivo
      const stats = await fs.stat(this.config.logFilePath);
      
      // Si el archivo excede el tamaño máximo, rotarlo
      if (stats.size > this.config.maxLogSize) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = `${this.config.logFilePath}.${timestamp}.bak`;
        
        // Renombrar archivo actual
        await fs.rename(this.config.logFilePath, backupPath);
        console.log(`Archivo de log rotado: ${backupPath}`);
      }
    } catch (error) {
      console.error('Error al rotar archivo de log:', error.message);
    }
  }

  /**
   * Registra un error de tipo warning
   * @param {Error|string} warning - Advertencia a registrar
   * @param {Object} context - Contexto adicional
   */
  async logWarning(warning, context = {}) {
    const errorObj = typeof warning === 'string' ? new Error(warning) : warning;
    return await this.logError(errorObj, context, 'warn');
  }

  /**
   * Registra un mensaje de información
   * @param {string} message - Mensaje a registrar
   * @param {Object} context - Contexto adicional
   */
  async logInfo(message, context = {}) {
    const errorObj = new Error(message);
    return await this.logError(errorObj, context, 'info');
  }

  /**
   * Obtiene los últimos errores registrados
   * @param {number} count - Número de errores a obtener
   * @returns {Promise<Array>} Lista de errores
   */
  async getRecentErrors(count = 10) {
    try {
      if (!this.config.logToFile) {
        return [];
      }

      // Verificar si el archivo existe
      try {
        await fs.access(this.config.logFilePath);
      } catch {
        return [];
      }

      // Leer el archivo de log
      const content = await fs.readFile(this.config.logFilePath, 'utf8');
      
      // Dividir en entradas de log (separadas por ---)
      const entries = content.split('\n---\n').filter(entry => entry.trim());
      
      // Tomar las últimas 'count' entradas
      const recentEntries = entries.slice(-count);
      
      // Parsear las entradas
      return recentEntries.map(entry => {
        try {
          const lines = entry.split('\n');
          const firstLine = lines[0];
          const match = firstLine.match(/\[(.*?)\] \[(.*?)\] \[(.*?):(.*?)\] (.*)/);
          
          if (match) {
            return {
              timestamp: match[1],
              level: match[2],
              module: match[3],
              function: match[4],
              message: match[5],
              stack: lines.find(line => line.startsWith('Stack:'))?.substring(7) || '',
              context: lines.find(line => line.startsWith('Context:'))?.substring(9) || '{}'
            };
          }
        } catch (parseError) {
          // Si no se puede parsear, devolver la entrada completa
          return { raw: entry };
        }
      });
    } catch (error) {
      console.error('Error obteniendo errores recientes:', error.message);
      return [];
    }
  }

  /**
   * Limpia el archivo de log
   * @returns {Promise<void>}
   */
  async clearLogs() {
    try {
      if (!this.config.logToFile) {
        return;
      }

      // Verificar si el archivo existe
      try {
        await fs.access(this.config.logFilePath);
      } catch {
        return;
      }

      // Limpiar el archivo
      await fs.writeFile(this.config.logFilePath, '');
      console.log('Archivo de log limpiado');
    } catch (error) {
      console.error('Error limpiando archivo de log:', error.message);
    }
  }
}

module.exports = ErrorLogger;