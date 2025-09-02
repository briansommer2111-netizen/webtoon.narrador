// src/security/auth-middleware.js
// Authentication middleware for the ORC module

const AuthService = require('./auth-service');

class AuthMiddleware {
  constructor(authService) {
    this.authService = authService;
  }

  /**
   * Middleware to require authentication
   * @returns {Function} Express middleware function
   */
  requireAuth() {
    return (req, res, next) => {
      try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ 
            error: 'Unauthorized', 
            message: 'Missing or invalid authorization header' 
          });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        
        // Validate session
        const session = this.authService.validateSession(token);
        if (!session) {
          return res.status(401).json({ 
            error: 'Unauthorized', 
            message: 'Invalid or expired session token' 
          });
        }

        // Attach user info to request
        req.user = {
          id: session.userId,
          username: session.username,
          role: session.role
        };

        next();
      } catch (error) {
        console.error('Authentication error:', error);
        return res.status(500).json({ 
          error: 'Internal Server Error', 
          message: 'Authentication failed' 
        });
      }
    };
  }

  /**
   * Middleware to require specific roles
   * @param {...string} roles - Roles that are allowed
   * @returns {Function} Express middleware function
   */
  requireRole(...roles) {
    return (req, res, next) => {
      try {
        // First check if user is authenticated
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ 
            error: 'Unauthorized', 
            message: 'Missing or invalid authorization header' 
          });
        }

        const token = authHeader.substring(7);
        
        const session = this.authService.validateSession(token);
        if (!session) {
          return res.status(401).json({ 
            error: 'Unauthorized', 
            message: 'Invalid or expired session token' 
          });
        }

        // Check if user has required role
        if (!roles.includes(session.role)) {
          return res.status(403).json({ 
            error: 'Forbidden', 
            message: 'Insufficient permissions' 
          });
        }

        // Attach user info to request
        req.user = {
          id: session.userId,
          username: session.username,
          role: session.role
        };

        next();
      } catch (error) {
        console.error('Role validation error:', error);
        return res.status(500).json({ 
          error: 'Internal Server Error', 
          message: 'Role validation failed' 
        });
      }
    };
  }

  /**
   * Middleware to optionally attach user info if authenticated
   * @returns {Function} Express middleware function
   */
  optionalAuth() {
    return (req, res, next) => {
      try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          // No token, continue without user info
          return next();
        }

        const token = authHeader.substring(7);
        
        // Validate session
        const session = this.authService.validateSession(token);
        if (session) {
          // Attach user info to request
          req.user = {
            id: session.userId,
            username: session.username,
            role: session.role
          };
        }

        next();
      } catch (error) {
        console.error('Optional authentication error:', error);
        // Continue without user info on error
        next();
      }
    };
  }
}

module.exports = AuthMiddleware;