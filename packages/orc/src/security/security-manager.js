// src/security/security-manager.js
// Security manager for the ORC module

const AuthRouter = require('./auth-router');
const AuthMiddleware = require('./auth-middleware');
const EncryptionService = require('./encryption-service');
const SanitizationService = require('./sanitization-service');

class SecurityManager {
  constructor(config = {}) {
    this.authRouter = new AuthRouter();
    this.authService = this.authRouter.getAuthService();
    this.authMiddleware = this.authRouter.getAuthMiddleware();
    this.encryptionService = new EncryptionService(config.encryption);
    this.sanitizationService = new SanitizationService(config.sanitization);
    this.initialized = false;
  }

  /**
   * Initialize the security manager
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      await this.authRouter.initialize();
      await this.encryptionService.initialize();
      await this.sanitizationService.initialize();
      this.initialized = true;
      console.log('Security manager initialized');
    } catch (error) {
      console.error('Error initializing security manager:', error);
      throw new Error(`Failed to initialize security manager: ${error.message}`);
    }
  }

  /**
   * Get the authentication router
   * @returns {Object} Express router for authentication endpoints
   */
  getAuthRouter() {
    return this.authRouter.getRouter();
  }

  /**
   * Get the authentication service
   * @returns {Object} Authentication service instance
   */
  getAuthService() {
    return this.authService;
  }

  /**
   * Get the authentication middleware
   * @returns {Object} Authentication middleware instance
   */
  getAuthMiddleware() {
    return this.authMiddleware;
  }

  /**
   * Get the require authentication middleware
   * @returns {Function} Express middleware function
   */
  getRequireAuthMiddleware() {
    return this.authMiddleware.requireAuth();
  }

  /**
   * Get the require role middleware
   * @param {...string} roles - Roles that are allowed
   * @returns {Function} Express middleware function
   */
  getRequireRoleMiddleware(...roles) {
    return this.authMiddleware.requireRole(...roles);
  }

  /**
   * Get the optional authentication middleware
   * @returns {Function} Express middleware function
   */
  getOptionalAuthMiddleware() {
    return this.authMiddleware.optionalAuth();
  }

  /**
   * Check if the security manager is initialized
   * @returns {boolean} True if initialized
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Secure an Express app with authentication
   * @param {Object} app - Express app instance
   * @returns {void}
   */
  secureApp(app) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }

    // Add security headers
    app.use((req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      next();
    });

    // Add CORS headers (configure as needed)
    app.use((req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      
      // Handle preflight requests
      if (req.method === 'OPTIONS') {
        res.sendStatus(200);
        return;
      }
      
      next();
    });

    // Add authentication routes
    app.use('/api/auth', this.getAuthRouter());

    console.log('Application secured with authentication');
  }

  /**
   * Validate a session token
   * @param {string} token - Session token
   * @returns {Object|null} Session data or null if invalid
   */
  validateSession(token) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.authService.validateSession(token);
  }

  /**
   * Revoke a session
   * @param {string} token - Session token
   * @returns {boolean} True if session was revoked
   */
  revokeSession(token) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.authService.revokeSession(token);
  }

  /**
   * Get user by username
   * @param {string} username - Username
   * @returns {Object|null} User object or null if not found
   */
  getUser(username) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.authService.getUser(username);
  }

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Registered user object
   */
  async registerUser(userData) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return await this.authService.registerUser(userData);
  }

  /**
   * Authenticate a user
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Promise<Object>} Authentication result with token
   */
  async authenticateUser(username, password) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return await this.authService.authenticateUser(username, password);
  }

  /**
   * Change a user's password
   * @param {string} username - Username
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>} True if password was changed
   */
  async changePassword(username, currentPassword, newPassword) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return await this.authService.changePassword(username, currentPassword, newPassword);
  }

  /**
   * Update user role
   * @param {string} username - Username
   * @param {string} newRole - New role
   * @returns {Promise<boolean>} True if role was updated
   */
  async updateUserRole(username, newRole) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return await this.authService.updateUserRole(username, newRole);
  }

  /**
   * Delete a user
   * @param {string} username - Username
   * @returns {Promise<boolean>} True if user was deleted
   */
  async deleteUser(username) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return await this.authService.deleteUser(username);
  }

  /**
   * Get the encryption service
   * @returns {EncryptionService} Encryption service instance
   */
  getEncryptionService() {
    return this.encryptionService;
  }

  /**
   * Get the sanitization service
   * @returns {SanitizationService} Sanitization service instance
   */
  getSanitizationService() {
    return this.sanitizationService;
  }

  /**
   * Encrypt data
   * @param {string|Buffer} data - Data to encrypt
   * @returns {Object} Encrypted data with IV and auth tag
   */
  encrypt(data) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.encryptionService.encrypt(data);
  }

  /**
   * Decrypt data
   * @param {Object} encryptedData - Encrypted data with IV and auth tag
   * @returns {string|Buffer} Decrypted data
   */
  decrypt(encryptedData) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.encryptionService.decrypt(encryptedData);
  }

  /**
   * Hash data
   * @param {string|Buffer} data - Data to hash
   * @returns {string} Hashed data
   */
  hash(data) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.encryptionService.hash(data);
  }

  /**
   * Sanitize HTML content
   * @param {string} html - HTML content to sanitize
   * @returns {string} Sanitized HTML content
   */
  sanitizeHTML(html) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.sanitizationService.sanitizeHTML(html);
  }

  /**
   * Sanitize user input
   * @param {string} input - User input to sanitize
   * @param {Object} options - Sanitization options
   * @returns {string} Sanitized input
   */
  sanitizeInput(input, options = {}) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.sanitizationService.sanitizeInput(input, options);
  }

  /**
   * Sanitize email address
   * @param {string} email - Email address to sanitize
   * @returns {string|null} Sanitized email address or null if invalid
   */
  sanitizeEmail(email) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.sanitizationService.sanitizeEmail(email);
  }

  /**
   * Sanitize URL
   * @param {string} url - URL to sanitize
   * @returns {string|null} Sanitized URL or null if invalid
   */
  sanitizeURL(url) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.sanitizationService.sanitizeURL(url);
  }

  /**
   * Sanitize filename
   * @param {string} filename - Filename to sanitize
   * @returns {string} Sanitized filename
   */
  sanitizeFilename(filename) {
    if (!this.initialized) {
      throw new Error('Security manager not initialized');
    }
    return this.sanitizationService.sanitizeFilename(filename);
  }
}

module.exports = SecurityManager;