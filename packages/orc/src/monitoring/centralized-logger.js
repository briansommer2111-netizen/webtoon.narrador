// src/monitoring/centralized-logger.js
// Sistema de registro centralizado para el sistema Webtoon Narrador

const fs = require('fs-extra');
const path = require('path');
const os = require('os');

class CentralizedLogger {
  constructor(config = {}) {
    this.config = {
      enabled: config.loggingEnabled !== false,
      level: config.logLevel || 'info',
      outputPath: config.logOutputPath || './logs/webtoon-narrador.log',
      maxFileSize: config.logMaxFileSize || 10 * 1024 * 1024, // 10MB
      maxFiles: config.logMaxFiles || 5,
      consoleOutput: config.logConsoleOutput !== false,
      jsonFormat: config.logJsonFormat !== false,
      includePid: config.logIncludePid !== false,
      includeHostname: config.logIncludeHostname !== false,
      module: config.module || 'orc',
      ...config
    };
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
    
    this.currentLogLevel = this.levels[this.config.level] || this.levels.info;
    this.hostname = this.config.includeHostname ? os.hostname() : null;
    
    // Ensure log directory exists
    this.ensureLogDirectory();
  }

  /**
   * Ensure log directory exists
   */
  async ensureLogDirectory() {
    try {
      const dir = path.dirname(this.config.outputPath);
      await fs.ensureDir(dir);
    } catch (error) {
      console.warn('Failed to create log directory:', error.message);
    }
  }

  /**
   * Log an error message
   * @param {string} message - Log message
   * @param {Object} metadata - Additional metadata
   */
  error(message, metadata = {}) {
    this.log('error', message, metadata);
  }

  /**
   * Log a warning message
   * @param {string} message - Log message
   * @param {Object} metadata - Additional metadata
   */
  warn(message, metadata = {}) {
    this.log('warn', message, metadata);
  }

  /**
   * Log an info message
   * @param {string} message - Log message
   * @param {Object} metadata - Additional metadata
   */
  info(message, metadata = {}) {
    this.log('info', message, metadata);
  }

  /**
   * Log a debug message
   * @param {string} message - Log message
   * @param {Object} metadata - Additional metadata
   */
  debug(message, metadata = {}) {
    this.log('debug', message, metadata);
  }

  /**
   * Generic log method
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @param {Object} metadata - Additional metadata
   */
  log(level, message, metadata = {}) {
    if (!this.config.enabled) return;
    
    const levelValue = this.levels[level] || this.levels.info;
    
    // Check if this message should be logged based on the current log level
    if (levelValue > this.currentLogLevel) return;
    
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      module: this.config.module,
      message,
      metadata
    };
    
    // Add optional fields
    if (this.config.includePid) {
      logEntry.pid = process.pid;
    }
    
    if (this.hostname) {
      logEntry.hostname = this.hostname;
    }
    
    let logString;
    if (this.config.jsonFormat) {
      logString = JSON.stringify(logEntry);
    } else {
      // Human-readable format
      const metaString = Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : '';
      logString = `[${timestamp}] [${this.config.module.toUpperCase()}] [${level.toUpperCase()}] ${message}${metaString ? ' ' + metaString : ''}`;
    }
    
    // Output to console if enabled
    if (this.config.consoleOutput) {
      const consoleMethod = level === 'error' ? 'error' : 
                           level === 'warn' ? 'warn' : 'log';
      console[consoleMethod](logString);
    }
    
    // Output to file if enabled
    if (this.config.outputPath) {
      this.writeToFile(logString);
    }
  }

  /**
   * Write log entry to file
   * @param {string} logString - Stringified log entry
   */
  async writeToFile(logString) {
    try {
      // Check if we need to rotate the log file
      await this.rotateLogFile();
      
      // Append to log file
      await fs.appendFile(this.config.outputPath, logString + '\n');
    } catch (error) {
      // If we can't write to the log file, output to console as fallback
      console.warn(`Failed to write to ${this.config.module} log file:`, error.message);
    }
  }

  /**
   * Rotate log file if it exceeds max size
   */
  async rotateLogFile() {
    try {
      const stats = await fs.stat(this.config.outputPath).catch(() => null);
      
      if (stats && stats.size > this.config.maxFileSize) {
        // Rotate existing log files
        for (let i = this.config.maxFiles - 1; i > 0; i--) {
          const oldFile = i === 1 ? this.config.outputPath : `${this.config.outputPath}.${i - 1}`;
          const newFile = `${this.config.outputPath}.${i}`;
          
          if (await fs.pathExists(oldFile)) {
            await fs.move(oldFile, newFile, { overwrite: true });
          }
        }
      }
    } catch (error) {
      console.warn(`Failed to rotate ${this.config.module} log file:`, error.message);
    }
  }

  /**
   * Set the log level
   * @param {string} level - New log level
   */
  setLevel(level) {
    if (this.levels[level] !== undefined) {
      this.config.level = level;
      this.currentLogLevel = this.levels[level];
    }
  }

  /**
   * Get current log level
   * @returns {string} Current log level
   */
  getLevel() {
    return this.config.level;
  }

  /**
   * Check if a level is enabled
   * @param {string} level - Level to check
   * @returns {boolean} True if level is enabled
   */
  isLevelEnabled(level) {
    const levelValue = this.levels[level] || this.levels.info;
    return levelValue <= this.currentLogLevel;
  }

  /**
   * Log a message with a specific category
   * @param {string} level - Log level
   * @param {string} category - Log category
   * @param {string} message - Log message
   * @param {Object} metadata - Additional metadata
   */
  logWithCategory(level, category, message, metadata = {}) {
    const categorizedMetadata = {
      category,
      ...metadata
    };
    this.log(level, message, categorizedMetadata);
  }

  /**
   * Log an HTTP request
   * @param {Object} req - HTTP request object
   * @param {Object} res - HTTP response object
   * @param {number} responseTime - Response time in milliseconds
   */
  logHttpRequest(req, res, responseTime) {
    if (!this.config.enabled || !this.isLevelEnabled('info')) return;
    
    const metadata = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime,
      userAgent: req.headers['user-agent'],
      ip: req.ip || req.connection.remoteAddress
    };
    
    this.info(`HTTP ${req.method} ${req.url}`, metadata);
  }

  /**
   * Flush logs to disk (if using buffering)
   */
  async flush() {
    // For now, we're not buffering, so this is a no-op
    // In a more advanced implementation, this would flush buffered logs
  }
}

module.exports = CentralizedLogger;