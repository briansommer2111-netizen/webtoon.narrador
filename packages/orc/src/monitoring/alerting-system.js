// src/monitoring/alerting-system.js
// Sistema de alertas para el sistema Webtoon Narrador

const fs = require('fs-extra');
const path = require('path');

class AlertingSystem {
  constructor(config = {}, logger = null) {
    this.config = {
      enabled: config.alertingEnabled !== false,
      alertThresholds: {
        errorRate: config.errorRateThreshold || 5, // 5% error rate
        responseTime: config.responseTimeThreshold || 5000, // 5 seconds
        memoryUsage: config.memoryUsageThreshold || 80, // 80% memory usage
        cpuUsage: config.cpuUsageThreshold || 80, // 80% CPU usage
        queueLength: config.queueLengthThreshold || 100 // 100 items in queue
      },
      alertChannels: config.alertChannels || ['console', 'file'],
      alertOutputPath: config.alertOutputPath || './logs/alerts.log',
      checkInterval: config.checkInterval || 30000, // 30 seconds
      ...config
    };
    
    this.logger = logger;
    this.alerts = [];
    this.maxAlerts = 1000;
    
    // Start alert checking interval if enabled
    if (this.config.enabled && this.config.checkInterval > 0) {
      this.checkInterval = setInterval(() => {
        this.checkAlerts();
      }, this.config.checkInterval);
    }
    
    // Ensure alert directory exists
    this.ensureAlertDirectory();
  }

  /**
   * Ensure alert directory exists
   */
  async ensureAlertDirectory() {
    try {
      const dir = path.dirname(this.config.alertOutputPath);
      await fs.ensureDir(dir);
    } catch (error) {
      if (this.logger) {
        this.logger.warn('Failed to create alert directory:', { error: error.message });
      }
    }
  }

  /**
   * Check for alerts based on current metrics
   */
  async checkAlerts() {
    if (!this.config.enabled) return;
    
    try {
      // This would typically integrate with a metrics system
      // For now, we'll just log that the check is happening
      if (this.logger) {
        this.logger.debug('Checking for alerts');
      }
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error checking alerts:', { error: error.message });
      }
    }
  }

  /**
   * Create an alert
   * @param {string} level - Alert level (error, warning, info)
   * @param {string} message - Alert message
   * @param {Object} metadata - Additional metadata
   */
  createAlert(level, message, metadata = {}) {
    if (!this.config.enabled) return;
    
    const alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      level,
      message,
      metadata
    };
    
    // Add to alerts array
    this.alerts.push(alert);
    
    // Keep only recent alerts
    if (this.alerts.length > this.maxAlerts) {
      this.alerts.shift();
    }
    
    // Send alert through configured channels
    this.sendAlert(alert);
    
    return alert.id;
  }

  /**
   * Send alert through configured channels
   * @param {Object} alert - Alert object
   */
  async sendAlert(alert) {
    if (!this.config.enabled) return;
    
    try {
      // Send to console
      if (this.config.alertChannels.includes('console')) {
        const consoleMethod = alert.level === 'error' ? 'error' : 
                             alert.level === 'warning' ? 'warn' : 'log';
        console[consoleMethod](`[ALERT] [${alert.level.toUpperCase()}] ${alert.message}`, alert.metadata);
      }
      
      // Send to file
      if (this.config.alertChannels.includes('file')) {
        await this.writeAlertToFile(alert);
      }
      
      // Send to logger if available
      if (this.logger) {
        this.logger.log(alert.level, `[ALERT] ${alert.message}`, alert.metadata);
      }
      
      // In a real implementation, we could also send alerts via:
      // - Email
      // - Slack/Discord webhooks
      // - SMS
      // - External monitoring services (Datadog, New Relic, etc.)
    } catch (error) {
      if (this.logger) {
        this.logger.error('Error sending alert:', { error: error.message, alert });
      }
    }
  }

  /**
   * Write alert to file
   * @param {Object} alert - Alert object
   */
  async writeAlertToFile(alert) {
    try {
      const alertString = JSON.stringify(alert);
      await fs.appendFile(this.config.alertOutputPath, alertString + '\n');
    } catch (error) {
      if (this.logger) {
        this.logger.warn('Failed to write alert to file:', { error: error.message });
      }
    }
  }

  /**
   * Check error rate and create alert if threshold is exceeded
   * @param {number} errorCount - Number of errors
   * @param {number} totalCount - Total number of operations
   */
  checkErrorRate(errorCount, totalCount) {
    if (!this.config.enabled || totalCount === 0) return;
    
    const errorRate = (errorCount / totalCount) * 100;
    
    if (errorRate > this.config.alertThresholds.errorRate) {
      this.createAlert('error', 'High error rate detected', {
        errorRate: errorRate.toFixed(2) + '%',
        errorCount,
        totalCount,
        threshold: this.config.alertThresholds.errorRate + '%'
      });
    }
  }

  /**
   * Check response time and create alert if threshold is exceeded
   * @param {number} responseTime - Response time in milliseconds
   */
  checkResponseTime(responseTime) {
    if (!this.config.enabled) return;
    
    if (responseTime > this.config.alertThresholds.responseTime) {
      this.createAlert('warning', 'High response time detected', {
        responseTime: responseTime + 'ms',
        threshold: this.config.alertThresholds.responseTime + 'ms'
      });
    }
  }

  /**
   * Check memory usage and create alert if threshold is exceeded
   * @param {number} memoryUsage - Memory usage percentage
   */
  checkMemoryUsage(memoryUsage) {
    if (!this.config.enabled) return;
    
    if (memoryUsage > this.config.alertThresholds.memoryUsage) {
      this.createAlert('warning', 'High memory usage detected', {
        memoryUsage: memoryUsage.toFixed(2) + '%',
        threshold: this.config.alertThresholds.memoryUsage + '%'
      });
    }
  }

  /**
   * Check CPU usage and create alert if threshold is exceeded
   * @param {number} cpuUsage - CPU usage percentage
   */
  checkCpuUsage(cpuUsage) {
    if (!this.config.enabled) return;
    
    if (cpuUsage > this.config.alertThresholds.cpuUsage) {
      this.createAlert('warning', 'High CPU usage detected', {
        cpuUsage: cpuUsage.toFixed(2) + '%',
        threshold: this.config.alertThresholds.cpuUsage + '%'
      });
    }
  }

  /**
   * Check queue length and create alert if threshold is exceeded
   * @param {number} queueLength - Current queue length
   */
  checkQueueLength(queueLength) {
    if (!this.config.enabled) return;
    
    if (queueLength > this.config.alertThresholds.queueLength) {
      this.createAlert('warning', 'High queue length detected', {
        queueLength,
        threshold: this.config.alertThresholds.queueLength
      });
    }
  }

  /**
   * Get recent alerts
   * @param {number} limit - Number of alerts to return (default: 50)
   * @returns {Array} Array of recent alerts
   */
  getAlerts(limit = 50) {
    if (!this.config.enabled) return [];
    
    return this.alerts.slice(-limit);
  }

  /**
   * Get alert by ID
   * @param {string} alertId - Alert ID
   * @returns {Object|null} Alert object or null if not found
   */
  getAlertById(alertId) {
    if (!this.config.enabled) return null;
    
    return this.alerts.find(alert => alert.id === alertId) || null;
  }

  /**
   * Clear all alerts
   */
  clearAlerts() {
    if (!this.config.enabled) return;
    
    this.alerts = [];
  }

  /**
   * Close alerting system
   */
  close() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
  }
}

module.exports = AlertingSystem;