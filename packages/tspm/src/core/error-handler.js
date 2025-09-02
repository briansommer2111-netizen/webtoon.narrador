class ErrorHandler {
  constructor(logger, config = {}) {
    this.logger = logger;
    this.config = {
      logErrors: config.logErrors !== false,
      throwError: config.throwError !== false,
      includeStack: config.includeStack !== false,
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
    
    // Store recent errors for debugging
    this.recentErrors = [];
    this.maxRecentErrors = 100;
  }

  /**
   * Handle an error by logging it and optionally throwing it
   * @param {Error} error - The error to handle
   * @param {string} context - Context where the error occurred
   * @param {Object} metadata - Additional metadata about the error
   */
  handleError(error, context = '', metadata = {}) {
    // Create a standardized error object
    const errorInfo = {
      message: error.message || 'Unknown error',
      stack: this.config.includeStack ? (error.stack || '') : '',
      context,
      timestamp: new Date().toISOString(),
      ...metadata
    };

    // Add to recent errors
    this.recentErrors.push(errorInfo);
    if (this.recentErrors.length > this.maxRecentErrors) {
      this.recentErrors.shift();
    }

    // Log the error if logging is enabled
    if (this.config.logErrors && this.logger) {
      this.logger.error('TSPM Error', errorInfo);
    }

    // Throw the error if throwing is enabled
    if (this.config.throwError) {
      // Create a new error with additional context
      const tspmError = new Error(`TSPM Error in ${context}: ${error.message}`);
      tspmError.originalError = error;
      tspmError.context = context;
      tspmError.metadata = metadata;
      tspmError.timestamp = new Date().toISOString();
      throw tspmError;
    }

    // Return the error info if not throwing
    return errorInfo;
  }

  /**
   * Create a standardized error for SPM operations
   * @param {string} message - Error message
   * @param {string} code - Error code
   * @param {Object} details - Additional error details
   * @returns {Error} Standardized error object
   */
  createError(message, code = 'TSPM_ERROR', details = {}) {
    const error = new Error(message);
    error.code = code;
    error.details = details;
    error.timestamp = new Date().toISOString();
    return error;
  }

  /**
   * Handle SPM-specific errors
   * @param {string} operation - Operation that failed
   * @param {Error} error - The original error
   * @returns {Error} Standardized SPM error
   */
  handleSPMError(operation, error) {
    let message = `SPM operation '${operation}' failed`;
    let code = 'SPM_OPERATION_FAILED';
    
    // Handle different types of SPM errors
    if (error.code === 'ENOENT') {
      message = `SPM element not found during '${operation}'`;
      code = 'SPM_ELEMENT_NOT_FOUND';
    } else if (error.code === 'EACCES') {
      message = `Access denied to SPM during '${operation}'`;
      code = 'SPM_ACCESS_DENIED';
    } else if (error.code === 'ECONNREFUSED') {
      message = `Connection refused to SPM during '${operation}'`;
      code = 'SPM_CONNECTION_REFUSED';
    } else if (error.message && error.message.includes('JSON')) {
      message = `Invalid data format in SPM during '${operation}'`;
      code = 'SPM_INVALID_DATA';
    } else if (error.message && error.message.includes('timeout')) {
      message = `Timeout during SPM operation '${operation}'`;
      code = 'SPM_TIMEOUT';
    }
    
    const spmError = this.createError(message, code, {
      operation,
      originalError: error.message,
      originalErrorCode: error.code
    });
    
    return this.handleError(spmError, `SPM_${operation.toUpperCase()}`);
  }

  /**
   * Execute a function with retry logic
   * @param {Function} fn - Function to execute
   * @param {Object} options - Retry options
   * @returns {Promise<*>} Result of the function
   */
  async executeWithRetry(fn, options = {}) {
    const maxRetries = options.maxRetries || this.config.maxRetries;
    const retryDelay = options.retryDelay || this.config.retryDelay;
    const context = options.context || 'UNKNOWN_OPERATION';
    
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        // Log retry attempt
        if (this.logger) {
          this.logger.warn(`Attempt ${attempt}/${maxRetries} failed for ${context}`, {
            error: error.message,
            attempt
          });
        }
        
        // If this is the last attempt, don't wait
        if (attempt < maxRetries) {
          // Exponential backoff with jitter
          const delay = Math.min(
            retryDelay * Math.pow(2, attempt - 1),
            30000 // Max 30 seconds
          ) + Math.floor(Math.random() * 1000); // Add jitter
          
          if (this.logger) {
            this.logger.debug(`Waiting ${delay}ms before retry ${attempt + 1}`, { context });
          }
          
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // If all attempts failed, throw the last error
    if (this.logger) {
      this.logger.error(`All ${maxRetries} attempts failed for ${context}`, {
        error: lastError.message
      });
    }
    
    throw lastError;
  }

  /**
   * Get recent errors
   * @returns {Array} Array of recent errors
   */
  getRecentErrors() {
    return [...this.recentErrors];
  }

  /**
   * Clear recent errors
   */
  clearRecentErrors() {
    this.recentErrors = [];
  }

  /**
   * Get error statistics
   * @returns {Object} Error statistics
   */
  getErrorStats() {
    const errorTypes = {};
    for (const error of this.recentErrors) {
      const type = error.context || 'UNKNOWN';
      errorTypes[type] = (errorTypes[type] || 0) + 1;
    }
    
    return {
      totalErrors: this.recentErrors.length,
      errorTypes,
      since: this.recentErrors.length > 0 ? this.recentErrors[0].timestamp : null
    };
  }
}

module.exports = ErrorHandler;