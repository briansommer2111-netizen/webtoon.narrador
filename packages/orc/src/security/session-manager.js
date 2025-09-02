// src/security/session-manager.js
// Session management service for the ORC module

const crypto = require('crypto');

class SessionManager {
  constructor(config = {}) {
    this.config = {
      sessionTimeout: config.sessionTimeout || 3600000, // 1 hour default
      cleanupInterval: config.cleanupInterval || 900000, // 15 minutes default
      maxSessionsPerUser: config.maxSessionsPerUser || 5,
      ...config
    };
    this.sessions = new Map();
    this.cleanupTimer = null;
    this.initialized = false;
  }

  /**
   * Initializes the session manager
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      // Start cleanup timer
      this.cleanupTimer = setInterval(() => {
        this._cleanupExpiredSessions();
      }, this.config.cleanupInterval);
      
      this.initialized = true;
      console.log('Session manager initialized');
    } catch (error) {
      console.error('Error initializing session manager:', error);
      throw new Error(`Failed to initialize session manager: ${error.message}`);
    }
  }

  /**
   * Creates a new session
   * @param {Object} userData - User data for the session
   * @returns {Object} Session object with token and expiration
   */
  createSession(userData) {
    if (!this.initialized) {
      throw new Error('Session manager not initialized');
    }

    if (!userData || !userData.id || !userData.username) {
      throw new Error('Invalid user data for session creation');
    }

    try {
      // Check if user has reached maximum sessions
      const userSessions = this._getUserSessions(userData.id);
      if (userSessions.length >= this.config.maxSessionsPerUser) {
        // Remove oldest session
        const oldestSession = userSessions.reduce((oldest, current) => {
          return current.createdAt < oldest.createdAt ? current : oldest;
        });
        this.revokeSession(oldestSession.token);
      }

      // Generate secure session token
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = Date.now() + this.config.sessionTimeout;
      const createdAt = Date.now();

      const session = {
        token,
        userId: userData.id,
        username: userData.username,
        role: userData.role || 'user',
        createdAt,
        expiresAt,
        lastActivity: createdAt
      };

      // Store session
      this.sessions.set(token, session);

      return {
        token,
        expiresAt,
        user: {
          id: userData.id,
          username: userData.username,
          role: userData.role || 'user'
        }
      };
    } catch (error) {
      console.error('Session creation error:', error);
      throw new Error(`Failed to create session: ${error.message}`);
    }
  }

  /**
   * Validates a session token
   * @param {string} token - Session token
   * @returns {Object|null} Session data or null if invalid
   */
  validateSession(token) {
    if (!this.initialized) {
      throw new Error('Session manager not initialized');
    }

    if (!token) {
      return null;
    }

    const session = this.sessions.get(token);
    if (!session) {
      return null;
    }

    // Check if session has expired
    if (Date.now() > session.expiresAt) {
      this.revokeSession(token);
      return null;
    }

    // Update last activity
    session.lastActivity = Date.now();
    
    // Extend session expiration if configured to do so
    if (this.config.extendSessionOnActivity) {
      session.expiresAt = Date.now() + this.config.sessionTimeout;
    }

    return {
      userId: session.userId,
      username: session.username,
      role: session.role,
      expiresAt: session.expiresAt
    };
  }

  /**
   * Revokes a session
   * @param {string} token - Session token
   * @returns {boolean} True if session was revoked
   */
  revokeSession(token) {
    if (!this.initialized) {
      throw new Error('Session manager not initialized');
    }

    return this.sessions.delete(token);
  }

  /**
   * Revokes all sessions for a user
   * @param {string} userId - User ID
   * @returns {number} Number of sessions revoked
   */
  revokeUserSessions(userId) {
    if (!this.initialized) {
      throw new Error('Session manager not initialized');
    }

    let count = 0;
    for (const [token, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(token);
        count++;
      }
    }
    return count;
  }

  /**
   * Gets all active sessions for a user
   * @param {string} userId - User ID
   * @returns {Array} Array of session objects
   */
  getUserSessions(userId) {
    if (!this.initialized) {
      throw new Error('Session manager not initialized');
    }

    return this._getUserSessions(userId).map(session => ({
      token: session.token,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      lastActivity: session.lastActivity
    }));
  }

  /**
   * Gets all active sessions for a user (internal method)
   * @private
   * @param {string} userId - User ID
   * @returns {Array} Array of session objects
   */
  _getUserSessions(userId) {
    const userSessions = [];
    for (const session of this.sessions.values()) {
      if (session.userId === userId && Date.now() <= session.expiresAt) {
        userSessions.push(session);
      }
    }
    return userSessions;
  }

  /**
   * Cleans up expired sessions
   * @private
   */
  _cleanupExpiredSessions() {
    const now = Date.now();
    let count = 0;
    
    for (const [token, session] of this.sessions.entries()) {
      if (now > session.expiresAt) {
        this.sessions.delete(token);
        count++;
      }
    }
    
    if (count > 0) {
      console.log(`Cleaned up ${count} expired sessions`);
    }
  }

  /**
   * Gets session statistics
   * @returns {Object} Session statistics
   */
  getStats() {
    if (!this.initialized) {
      throw new Error('Session manager not initialized');
    }

    const now = Date.now();
    let activeSessions = 0;
    const userSessionCounts = new Map();
    
    for (const session of this.sessions.values()) {
      if (now <= session.expiresAt) {
        activeSessions++;
        const count = userSessionCounts.get(session.userId) || 0;
        userSessionCounts.set(session.userId, count + 1);
      }
    }
    
    return {
      totalSessions: this.sessions.size,
      activeSessions,
      userSessionCounts: Object.fromEntries(userSessionCounts),
      maxSessionsPerUser: this.config.maxSessionsPerUser
    };
  }

  /**
   * Stops the session manager
   * @returns {Promise<void>}
   */
  async stop() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
    
    this.sessions.clear();
    this.initialized = false;
    console.log('Session manager stopped');
  }

  /**
   * Checks if the service is initialized
   * @returns {boolean} True if initialized
   */
  isInitialized() {
    return this.initialized;
  }
}

module.exports = SessionManager;