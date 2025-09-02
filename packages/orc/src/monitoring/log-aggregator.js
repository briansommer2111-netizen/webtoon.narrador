// src/monitoring/log-aggregator.js
// Sistema de agregación y análisis de registros para el sistema Webtoon Narrador

const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');

class LogAggregator {
  constructor(config = {}, logger = null) {
    this.config = {
      enabled: config.aggregationEnabled !== false,
      logDirectories: config.logDirectories || ['./logs'],
      outputFile: config.outputFile || './logs/aggregated.log',
      analysisInterval: config.analysisInterval || 300000, // 5 minutes
      retentionDays: config.retentionDays || 30, // Keep logs for 30 days
      ...config
    };
    
    this.logger = logger;
    this.aggregationStats = {
      totalFilesProcessed: 0,
      totalLinesProcessed: 0,
      errorsFound: 0,
      warningsFound: 0,
      lastAggregation: null
    };
    
    // Start analysis interval if enabled
    if (this.config.enabled && this.config.analysisInterval > 0) {
      this.analysisInterval = setInterval(() => {
        this.analyzeLogs();
      }, this.config.analysisInterval);
    }
    
    // Ensure output directory exists
    this.ensureOutputDirectory();
  }

  /**
   * Ensure output directory exists
   */
  async ensureOutputDirectory() {
    try {
      const dir = path.dirname(this.config.outputFile);
      await fs.ensureDir(dir);
    } catch (error) {
      if (this.logger) {
        this.logger.warn('Failed to create output directory:', { error: error.message });
      }
    }
  }

  /**
   * Analyze logs from all configured directories
   */
  async analyzeLogs() {
    if (!this.config.enabled) return;
    
    try {
      if (this.logger) {
        this.logger.info('Starting log analysis');
      }
      
      // Process each log directory
      for (const logDir of this.config.logDirectories) {
        await this.processLogDirectory(logDir);
      }
      
      // Update aggregation stats
      this.aggregationStats.lastAggregation = new Date().toISOString();
      
      if (this.logger) {
        this.logger.info('Log analysis completed', { stats: this.aggregationStats });
      }
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error analyzing logs:', { error: error.message });
      }
    }
  }

  /**
   * Process a log directory
   * @param {string} logDir - Log directory path
   */
  async processLogDirectory(logDir) {
    if (!this.config.enabled) return;
    
    try {
      // Check if directory exists
      if (!(await fs.pathExists(logDir))) {
        if (this.logger) {
          this.logger.warn('Log directory does not exist:', { directory: logDir });
        }
        return;
      }
      
      // Find all log files in the directory
      const logFiles = glob.sync(path.join(logDir, '**/*.log'), { 
        nodir: true,
        ignore: [this.config.outputFile] // Don't process the output file
      });
      
      // Process each log file
      for (const logFile of logFiles) {
        await this.processLogFile(logFile);
      }
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error processing log directory:', { 
          directory: logDir, 
          error: error.message 
        });
      }
    }
  }

  /**
   * Process a log file
   * @param {string} logFile - Log file path
   */
  async processLogFile(logFile) {
    if (!this.config.enabled) return;
    
    try {
      // Check if file exists
      if (!(await fs.pathExists(logFile))) {
        return;
      }
      
      // Read the log file
      const content = await fs.readFile(logFile, 'utf8');
      const lines = content.split('\n').filter(line => line.trim() !== '');
      
      // Update stats
      this.aggregationStats.totalFilesProcessed++;
      this.aggregationStats.totalLinesProcessed += lines.length;
      
      // Analyze each line
      for (const line of lines) {
        await this.analyzeLogLine(line, logFile);
      }
      
      // Check if file should be archived based on retention policy
      await this.checkFileRetention(logFile);
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error processing log file:', { 
          file: logFile, 
          error: error.message 
        });
      }
    }
  }

  /**
   * Analyze a log line
   * @param {string} line - Log line
   * @param {string} sourceFile - Source file path
   */
  async analyzeLogLine(line, sourceFile) {
    if (!this.config.enabled) return;
    
    try {
      let logEntry;
      
      // Try to parse as JSON first
      try {
        logEntry = JSON.parse(line);
      } catch (parseError) {
        // If not JSON, try to parse as plain text log
        logEntry = this.parsePlainTextLog(line);
      }
      
      // Count errors and warnings
      if (logEntry.level) {
        if (logEntry.level === 'error') {
          this.aggregationStats.errorsFound++;
        } else if (logEntry.level === 'warn') {
          this.aggregationStats.warningsFound++;
        }
      }
      
      // In a real implementation, we could do more sophisticated analysis:
      // - Pattern matching for specific error types
      // - Correlation of related log entries
      // - Anomaly detection
      // - Trend analysis
    } catch (error) {
      // Ignore parsing errors
    }
  }

  /**
   * Parse plain text log line
   * @param {string} line - Log line
   * @returns {Object} Parsed log entry
   */
  parsePlainTextLog(line) {
    // Simple parser for common log formats
    // This is a basic implementation and would need to be enhanced for production use
    const timestampMatch = line.match(/\[(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)\]/);
    const levelMatch = line.match(/\[(ERROR|WARN|INFO|DEBUG)\]/i);
    const messageMatch = line.match(/\]\s*(.*)$/);
    
    return {
      timestamp: timestampMatch ? timestampMatch[1] : null,
      level: levelMatch ? levelMatch[1].toLowerCase() : null,
      message: messageMatch ? messageMatch[1] : line
    };
  }

  /**
   * Check file retention and archive old files
   * @param {string} logFile - Log file path
   */
  async checkFileRetention(logFile) {
    if (!this.config.enabled) return;
    
    try {
      const stats = await fs.stat(logFile);
      const fileAge = (Date.now() - stats.mtime.getTime()) / (1000 * 60 * 60 * 24); // Age in days
      
      if (fileAge > this.config.retentionDays) {
        // Archive old file
        const archiveDir = path.join(path.dirname(logFile), 'archive');
        await fs.ensureDir(archiveDir);
        
        const fileName = path.basename(logFile);
        const archiveFile = path.join(archiveDir, fileName);
        
        await fs.move(logFile, archiveFile, { overwrite: true });
        
        if (this.logger) {
          this.logger.info('Archived old log file', { 
            file: logFile, 
            age: fileAge.toFixed(2) + ' days' 
          });
        }
      }
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error checking file retention:', { 
          file: logFile, 
          error: error.message 
        });
      }
    }
  }

  /**
   * Get aggregation statistics
   * @returns {Object} Aggregation statistics
   */
  getStats() {
    return { ...this.aggregationStats };
  }

  /**
   * Reset aggregation statistics
   */
  resetStats() {
    this.aggregationStats = {
      totalFilesProcessed: 0,
      totalLinesProcessed: 0,
      errorsFound: 0,
      warningsFound: 0,
      lastAggregation: null
    };
  }

  /**
   * Search logs for specific patterns
   * @param {string|RegExp} pattern - Search pattern
   * @param {number} limit - Maximum number of results
   * @returns {Array} Matching log entries
   */
  async searchLogs(pattern, limit = 100) {
    if (!this.config.enabled) return [];
    
    const results = [];
    
    try {
      // Process each log directory
      for (const logDir of this.config.logDirectories) {
        // Find all log files in the directory
        const logFiles = glob.sync(path.join(logDir, '**/*.log'), { nodir: true });
        
        // Process each log file
        for (const logFile of logFiles) {
          const content = await fs.readFile(logFile, 'utf8');
          const lines = content.split('\n').filter(line => line.trim() !== '');
          
          for (const line of lines) {
            let matches = false;
            
            if (pattern instanceof RegExp) {
              matches = pattern.test(line);
            } else {
              matches = line.includes(pattern);
            }
            
            if (matches) {
              results.push({
                file: logFile,
                line,
                timestamp: new Date().toISOString()
              });
              
              if (results.length >= limit) {
                return results;
              }
            }
          }
        }
      }
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error searching logs:', { error: error.message });
      }
    }
    
    return results;
  }

  /**
   * Close log aggregator
   */
  close() {
    if (this.analysisInterval) {
      clearInterval(this.analysisInterval);
    }
  }
}

module.exports = LogAggregator;