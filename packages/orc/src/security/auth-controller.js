// src/security/auth-controller.js
// Authentication controller for the ORC module

class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  /**
   * Handle user login
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async login(req, res) {
    try {
      const { username, password } = req.body;

      // Validate input
      if (!username || !password) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Username and password are required'
        });
      }

      // Authenticate user
      const authResult = await this.authService.authenticateUser(username, password);

      // Return success response
      res.status(200).json({
        message: 'Login successful',
        token: authResult.token,
        user: authResult.user,
        expiresAt: authResult.expiresAt
      });
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.message === 'Invalid credentials') {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid username or password'
        });
      }
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Login failed'
      });
    }
  }

  /**
   * Handle user logout
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {void}
   */
  logout(req, res) {
    try {
      // Get token from Authorization header
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        this.authService.revokeSession(token);
      }

      res.status(200).json({
        message: 'Logout successful'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Logout failed'
      });
    }
  }

  /**
   * Handle user registration
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async register(req, res) {
    try {
      const { username, email, password, role } = req.body;

      // Validate input
      if (!username || !email || !password) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Username, email, and password are required'
        });
      }

      // Check if requester has admin role to create users with specific roles
      let userRole = 'user'; // Default role
      if (req.user && req.user.role === 'admin' && role) {
        userRole = role;
      }

      // Register user
      const userData = {
        username,
        email,
        password,
        role: userRole
      };

      const user = await this.authService.registerUser(userData);

      // Return success response
      res.status(201).json({
        message: 'User registered successfully',
        user: user
      });
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.message === 'User already exists') {
        return res.status(409).json({
          error: 'Conflict',
          message: 'User already exists'
        });
      }
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Registration failed'
      });
    }
  }

  /**
   * Get current user info
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {void}
   */
  getCurrentUser(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Not authenticated'
        });
      }

      const user = this.authService.getUser(req.user.username);
      if (!user) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found'
        });
      }

      res.status(200).json({
        user: user
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get user info'
      });
    }
  }

  /**
   * Change user password
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;

      if (!req.user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Not authenticated'
        });
      }

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Current password and new password are required'
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'New password must be at least 8 characters long'
        });
      }

      await this.authService.changePassword(req.user.username, currentPassword, newPassword);

      res.status(200).json({
        message: 'Password changed successfully'
      });
    } catch (error) {
      console.error('Change password error:', error);
      
      if (error.message === 'Current password is incorrect') {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Current password is incorrect'
        });
      }
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to change password'
      });
    }
  }

  /**
   * Get all users (admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {void}
   */
  getAllUsers(req, res) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Insufficient permissions'
        });
      }

      const users = this.authService.getAllUsers();

      res.status(200).json({
        users: users
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get users'
      });
    }
  }

  /**
   * Update user role (admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async updateUserRole(req, res) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Insufficient permissions'
        });
      }

      const { username, role } = req.body;

      if (!username || !role) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Username and role are required'
        });
      }

      // Prevent changing the role of the last admin
      if (username === req.user.username && role !== 'admin') {
        const users = this.authService.getAllUsers();
        const adminCount = users.filter(u => u.role === 'admin').length;
        if (adminCount <= 1) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Cannot remove admin role from the last admin user'
          });
        }
      }

      await this.authService.updateUserRole(username, role);

      res.status(200).json({
        message: 'User role updated successfully'
      });
    } catch (error) {
      console.error('Update user role error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found'
        });
      }
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to update user role'
      });
    }
  }

  /**
   * Delete user (admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async deleteUser(req, res) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Insufficient permissions'
        });
      }

      const { username } = req.body;

      if (!username) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Username is required'
        });
      }

      // Prevent deleting the current user
      if (username === req.user.username) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Cannot delete your own account'
        });
      }

      await this.authService.deleteUser(username);

      res.status(200).json({
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Delete user error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found'
        });
      }
      
      if (error.message === 'Cannot delete the last admin user') {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Cannot delete the last admin user'
        });
      }
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to delete user'
      });
    }
  }
}

module.exports = AuthController;