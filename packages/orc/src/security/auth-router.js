// src/security/auth-router.js
// Authentication router for the ORC module

const express = require('express');
const AuthService = require('./auth-service');
const AuthMiddleware = require('./auth-middleware');
const AuthController = require('./auth-controller');

class AuthRouter {
  constructor(config = {}) {
    this.router = express.Router();
    this.authService = new AuthService(config.auth);
    this.authMiddleware = new AuthMiddleware(this.authService);
    this.authController = new AuthController(this.authService);
    
    this.setupRoutes();
  }

  /**
   * Setup authentication routes
   * @returns {void}
   */
  setupRoutes() {
    // Public routes
    this.router.post('/login', (req, res) => this.authController.login(req, res));
    this.router.post('/register', (req, res) => this.authController.register(req, res));
    
    // Protected routes
    this.router.post('/logout', 
      (req, res, next) => this.authMiddleware.requireAuth()(req, res, next),
      (req, res) => this.authController.logout(req, res)
    );
    
    this.router.get('/me',
      (req, res, next) => this.authMiddleware.requireAuth()(req, res, next),
      (req, res) => this.authController.getCurrentUser(req, res)
    );
    
    this.router.put('/password',
      (req, res, next) => this.authMiddleware.requireAuth()(req, res, next),
      (req, res) => this.authController.changePassword(req, res)
    );
    
    // Admin routes
    this.router.get('/users',
      (req, res, next) => this.authMiddleware.requireRole('admin')(req, res, next),
      (req, res) => this.authController.getAllUsers(req, res)
    );
    
    this.router.put('/users/role',
      (req, res, next) => this.authMiddleware.requireRole('admin')(req, res, next),
      (req, res) => this.authController.updateUserRole(req, res)
    );
    
    this.router.delete('/users',
      (req, res, next) => this.authMiddleware.requireRole('admin')(req, res, next),
      (req, res) => this.authController.deleteUser(req, res)
    );
  }

  /**
   * Get the Express router
   * @returns {Object} Express router
   */
  getRouter() {
    return this.router;
  }

  /**
   * Get the authentication service
   * @returns {AuthService} Authentication service instance
   */
  getAuthService() {
    return this.authService;
  }

  /**
   * Get the authentication middleware
   * @returns {AuthMiddleware} Authentication middleware instance
   */
  getAuthMiddleware() {
    return this.authMiddleware;
  }

  /**
   * Initialize the authentication router
   * @returns {Promise<void>}
   */
  async initialize() {
    await this.authService.initialize();
  }
}

module.exports = AuthRouter;