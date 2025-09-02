// src/server/secure-server.js
// Secure server implementation for the ORC module

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const SecurityManager = require('../security/security-manager');
const { getConfig } = require('../config/orc-config');

class SecureServer {
  constructor(config = {}) {
    this.config = getConfig(config);
    this.app = express();
    this.securityManager = new SecurityManager();
    this.server = null;
    this.initialized = false;
  }

  /**
   * Initialize the secure server
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      // Initialize security manager
      await this.securityManager.initialize();
      
      // Apply security middleware
      this._applySecurityMiddleware();
      
      // Apply rate limiting
      this._applyRateLimiting();
      
      // Apply CORS configuration
      this._applyCors();
      
      // Apply body parsing middleware
      this.app.use(express.json({ limit: '10mb' }));
      this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
      
      // Add authentication routes
      this._setupAuthRoutes();
      
      // Add protected routes
      this._setupProtectedRoutes();
      
      // Add error handling middleware
      this._setupErrorHandling();
      
      this.initialized = true;
      console.log('Secure server initialized');
    } catch (error) {
      console.error('Error initializing secure server:', error);
      throw new Error(`Failed to initialize secure server: ${error.message}`);
    }
  }

  /**
   * Apply security middleware
   * @private
   */
  _applySecurityMiddleware() {
    // Use helmet for security headers
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'", "https:", "data:"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'", "https:"],
          frameSrc: ["'none'"]
        }
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    }));
    
    // Hide Express server information
    this.app.disable('x-powered-by');
    
    // Add additional security headers
    this.app.use((req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      next();
    });
  }

  /**
   * Apply rate limiting
   * @private
   */
  _applyRateLimiting() {
    // Global rate limiter
    const globalLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: {
        error: 'Too Many Requests',
        message: 'Too many requests from this IP, please try again later.'
      },
      standardHeaders: true,
      legacyHeaders: false
    });
    
    // Authentication rate limiter (stricter)
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // limit each IP to 5 requests per windowMs for auth endpoints
      message: {
        error: 'Too Many Requests',
        message: 'Too many authentication attempts, please try again later.'
      },
      standardHeaders: true,
      legacyHeaders: false
    });
    
    // Apply global rate limiting to all requests
    this.app.use(globalLimiter);
    
    // Apply stricter rate limiting to authentication endpoints
    this.app.use('/api/auth/login', authLimiter);
    this.app.use('/api/auth/register', authLimiter);
  }

  /**
   * Apply CORS configuration
   * @private
   */
  _applyCors() {
    const corsOptions = {
      origin: this.config.server.cors.origin,
      credentials: this.config.server.cors.credentials,
      optionsSuccessStatus: 200
    };
    
    this.app.use(cors(corsOptions));
  }

  /**
   * Setup authentication routes
   * @private
   */
  _setupAuthRoutes() {
    // Secure the app with authentication
    this.securityManager.secureApp(this.app);
  }

  /**
   * Setup protected routes
   * @private
   */
  _setupProtectedRoutes() {
    // Example protected route
    this.app.get('/api/protected', 
      (req, res, next) => this.securityManager.getRequireAuthMiddleware()(req, res, next),
      (req, res) => {
        res.json({
          message: 'This is a protected route',
          user: req.user
        });
      }
    );
    
    // Example admin-only route
    this.app.get('/api/admin',
      (req, res, next) => this.securityManager.getRequireRoleMiddleware('admin')(req, res, next),
      (req, res) => {
        res.json({
          message: 'This is an admin-only route',
          user: req.user
        });
      }
    );
    
    // Example route with optional authentication
    this.app.get('/api/public',
      (req, res, next) => this.securityManager.getOptionalAuthMiddleware()(req, res, next),
      (req, res) => {
        res.json({
          message: 'This is a public route',
          user: req.user || null
        });
      }
    );
  }

  /**
   * Setup error handling middleware
   * @private
   */
  _setupErrorHandling() {
    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        error: 'Not Found',
        message: 'Route not found'
      });
    });
    
    // Global error handler
    this.app.use((error, req, res, next) => {
      console.error('Server error:', error);
      
      // Handle specific error types
      if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid JSON in request body'
        });
      }
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred'
      });
    });
  }

  /**
   * Start the server
   * @param {number} port - Port to listen on
   * @param {string} host - Host to listen on
   * @returns {Promise<void>}
   */
  async start(port = this.config.server.port, host = this.config.server.host) {
    if (!this.initialized) {
      throw new Error('Server not initialized');
    }
    
    return new Promise((resolve, reject) => {
      this.server = this.app.listen(port, host, () => {
        console.log(`Secure server running on http://${host}:${port}`);
        resolve();
      });
      
      this.server.on('error', (error) => {
        console.error('Server error:', error);
        reject(error);
      });
    });
  }

  /**
   * Stop the server
   * @returns {Promise<void>}
   */
  async stop() {
    if (this.server) {
      return new Promise((resolve) => {
        this.server.close(() => {
          console.log('Secure server stopped');
          resolve();
        });
      });
    }
  }

  /**
   * Get the Express app instance
   * @returns {Object} Express app instance
   */
  getApp() {
    return this.app;
  }

  /**
   * Get the security manager instance
   * @returns {SecurityManager} Security manager instance
   */
  getSecurityManager() {
    return this.securityManager;
  }

  /**
   * Check if the server is initialized
   * @returns {boolean} True if initialized
   */
  isInitialized() {
    return this.initialized;
  }
}

module.exports = SecureServer;