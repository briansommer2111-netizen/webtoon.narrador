// src/security/auth-service.js
// Authentication service for the ORC module

const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');
const SessionManager = require('./session-manager');

class AuthService {
  constructor(config = {}) {
    this.config = {
      secretKey: config.secretKey || this._generateSecretKey(),
      tokenExpiration: config.tokenExpiration || 3600000, // 1 hour default
      usersFile: config.usersFile || path.join(__dirname, '..', '..', 'data', 'users.json'),
      ...config
    };
    this.users = new Map();
    this.sessionManager = new SessionManager(config.session);
    this.initialized = false;
  }

  /**
   * Generates a secure secret key
   * @private
   * @returns {string} Generated secret key
   */
  _generateSecretKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Hashes a password with a salt
   * @private
   * @param {string} password - Password to hash
   * @param {string} salt - Salt to use
   * @returns {string} Hashed password
   */
  _hashPassword(password, salt) {
    const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512');
    return hash.toString('hex');
  }

  /**
   * Generates a random salt
   * @private
   * @returns {string} Generated salt
   */
  _generateSalt() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Initializes the authentication service
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      // Ensure data directory exists
      const dataDir = path.join(__dirname, '..', '..', 'data');
      try {
        await fs.access(dataDir);
      } catch (error) {
        await fs.mkdir(dataDir, { recursive: true });
      }

      // Load users from file
      try {
        const usersData = await fs.readFile(this.config.usersFile, 'utf8');
        const users = JSON.parse(usersData);
        users.forEach(user => {
          this.users.set(user.username, user);
        });
      } catch (error) {
        // If file doesn't exist, create it with default admin user
        if (error.code === 'ENOENT') {
          await this._createDefaultUser();
        } else {
          console.warn('Error loading users file:', error.message);
        }
      }

      // Initialize session manager
      await this.sessionManager.initialize();

      this.initialized = true;
      console.log('Authentication service initialized');
    } catch (error) {
      console.error('Error initializing authentication service:', error);
      throw new Error(`Failed to initialize authentication service: ${error.message}`);
    }
  }

  /**
   * Creates a default admin user
   * @private
   * @returns {Promise<void>}
   */
  async _createDefaultUser() {
    const salt = this._generateSalt();
    const hashedPassword = this._hashPassword('admin', salt);
    
    const defaultUser = {
      id: '1',
      username: 'admin',
      email: 'admin@webtoon-narrador.local',
      password: hashedPassword,
      salt: salt,
      role: 'admin',
      createdAt: new Date().toISOString(),
      lastLogin: null
    };

    this.users.set(defaultUser.username, defaultUser);
    await this._saveUsers();
    
    console.log('Default admin user created with username: admin and password: admin');
    console.log('IMPORTANT: Change the default password after first login!');
  }

  /**
   * Saves users to file
   * @private
   * @returns {Promise<void>}
   */
  async _saveUsers() {
    try {
      const usersArray = Array.from(this.users.values());
      await fs.writeFile(this.config.usersFile, JSON.stringify(usersArray, null, 2));
    } catch (error) {
      console.error('Error saving users file:', error);
      throw new Error(`Failed to save users: ${error.message}`);
    }
  }

  /**
   * Registers a new user
   * @param {Object} userData - User registration data
   * @param {string} userData.username - Username
   * @param {string} userData.email - Email
   * @param {string} userData.password - Password
   * @param {string} userData.role - User role (default: 'user')
   * @returns {Promise<Object>} Registered user object
   */
  async registerUser(userData) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    // Validate input
    if (!userData.username || !userData.email || !userData.password) {
      throw new Error('Username, email, and password are required');
    }

    // Check if user already exists
    if (this.users.has(userData.username)) {
      throw new Error('User already exists');
    }

    // Create new user
    const salt = this._generateSalt();
    const hashedPassword = this._hashPassword(userData.password, salt);
    
    const newUser = {
      id: `${Date.now()}`,
      username: userData.username,
      email: userData.email,
      password: hashedPassword,
      salt: salt,
      role: userData.role || 'user',
      createdAt: new Date().toISOString(),
      lastLogin: null
    };

    this.users.set(newUser.username, newUser);
    await this._saveUsers();

    // Return user object without sensitive data
    const { password, salt: userSalt, ...userWithoutSensitiveData } = newUser;
    return userWithoutSensitiveData;
  }

  /**
   * Authenticates a user
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Promise<Object>} Authentication result with token
   */
  async authenticateUser(username, password) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    // Validate input
    if (!username || !password) {
      throw new Error('Username and password are required');
    }

    // Check if user exists
    const user = this.users.get(username);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const hashedPassword = this._hashPassword(password, user.salt);
    if (hashedPassword !== user.password) {
      throw new Error('Invalid credentials');
    }

    // Create session using session manager
    const session = this.sessionManager.createSession({
      id: user.id,
      username: user.username,
      role: user.role
    });
    
    const token = session.token;
    const expiresAt = session.expiresAt;

    // Update last login
    user.lastLogin = new Date().toISOString();
    await this._saveUsers();

    // Return authentication result
    return {
      token: token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin
      },
      expiresAt: expiresAt
    };
  }

  /**
   * Validates a session token
   * @param {string} token - Session token
   * @returns {Object|null} Session data or null if invalid
   */
  validateSession(token) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    return this.sessionManager.validateSession(token);
  }

  /**
   * Revokes a session
   * @param {string} token - Session token
   * @returns {boolean} True if session was revoked
   */
  revokeSession(token) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    return this.sessionManager.revokeSession(token);
  }

  /**
   * Changes a user's password
   * @param {string} username - Username
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>} True if password was changed
   */
  async changePassword(username, currentPassword, newPassword) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    // Validate input
    if (!username || !currentPassword || !newPassword) {
      throw new Error('Username, current password, and new password are required');
    }

    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long');
    }

    // Check if user exists
    const user = this.users.get(username);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const currentHashedPassword = this._hashPassword(currentPassword, user.salt);
    if (currentHashedPassword !== user.password) {
      throw new Error('Current password is incorrect');
    }

    // Update password
    const newSalt = this._generateSalt();
    const newHashedPassword = this._hashPassword(newPassword, newSalt);
    
    user.password = newHashedPassword;
    user.salt = newSalt;
    user.updatedAt = new Date().toISOString();

    await this._saveUsers();

    // Revoke all sessions for this user
    this.sessionManager.revokeUserSessions(user.id);

    return true;
  }

  /**
   * Gets user by username
   * @param {string} username - Username
   * @returns {Object|null} User object or null if not found
   */
  getUser(username) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    const user = this.users.get(username);
    if (!user) {
      return null;
    }

    // Return user object without sensitive data
    const { password, salt, ...userWithoutSensitiveData } = user;
    return userWithoutSensitiveData;
  }

  /**
   * Gets all users
   * @returns {Array} Array of user objects
   */
  getAllUsers() {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    const users = [];
    for (const user of this.users.values()) {
      const { password, salt, ...userWithoutSensitiveData } = user;
      users.push(userWithoutSensitiveData);
    }
    return users;
  }

  /**
   * Updates user role
   * @param {string} username - Username
   * @param {string} newRole - New role
   * @returns {Promise<boolean>} True if role was updated
   */
  async updateUserRole(username, newRole) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    // Validate input
    if (!username || !newRole) {
      throw new Error('Username and new role are required');
    }

    // Check if user exists
    const user = this.users.get(username);
    if (!user) {
      throw new Error('User not found');
    }

    // Update role
    user.role = newRole;
    user.updatedAt = new Date().toISOString();

    await this._saveUsers();

    // Note: Session manager doesn't currently update roles in existing sessions
    // This is acceptable as role changes are rare and sessions will expire

    return true;
  }

  /**
   * Deletes a user
   * @param {string} username - Username
   * @returns {Promise<boolean>} True if user was deleted
   */
  async deleteUser(username) {
    if (!this.initialized) {
      throw new Error('Authentication service not initialized');
    }

    // Check if user exists
    if (!this.users.has(username)) {
      throw new Error('User not found');
    }

    // Prevent deletion of the last admin user
    const user = this.users.get(username);
    if (user.role === 'admin') {
      const adminCount = Array.from(this.users.values()).filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        throw new Error('Cannot delete the last admin user');
      }
    }

    // Delete user
    this.users.delete(username);

    // Revoke all sessions for this user
    this.sessionManager.revokeUserSessions(user.id);

    await this._saveUsers();

    return true;
  }
}

module.exports = AuthService;