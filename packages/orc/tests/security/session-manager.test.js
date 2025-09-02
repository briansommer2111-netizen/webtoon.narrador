// tests/security/session-manager.test.js
// Tests for the session manager

const SessionManager = require('../../src/security/session-manager');

describe('Session Manager', () => {
  let sessionManager;

  beforeEach(() => {
    sessionManager = new SessionManager();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    test('should initialize session manager successfully', async () => {
      await expect(sessionManager.initialize()).resolves.not.toThrow();
      expect(sessionManager.isInitialized()).toBe(true);
    });
  });

  describe('Session Creation', () => {
    test('should create a new session', async () => {
      await sessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      const session = sessionManager.createSession(userData);
      
      expect(session).toBeDefined();
      expect(session.token).toBeDefined();
      expect(session.expiresAt).toBeDefined();
      expect(session.user).toEqual({
        id: '123',
        username: 'testuser',
        role: 'user'
      });
    });

    test('should throw error when creating session before initialization', () => {
      const userData = {
        id: '123',
        username: 'testuser'
      };
      
      expect(() => sessionManager.createSession(userData)).toThrow('Session manager not initialized');
    });

    test('should throw error when creating session with invalid user data', async () => {
      await sessionManager.initialize();
      
      expect(() => sessionManager.createSession(null)).toThrow('Invalid user data for session creation');
      expect(() => sessionManager.createSession({})).toThrow('Invalid user data for session creation');
      expect(() => sessionManager.createSession({ id: '123' })).toThrow('Invalid user data for session creation');
    });
  });

  describe('Session Validation', () => {
    test('should validate a valid session', async () => {
      await sessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      const session = sessionManager.createSession(userData);
      const validatedSession = sessionManager.validateSession(session.token);
      
      expect(validatedSession).toBeDefined();
      expect(validatedSession.userId).toBe('123');
      expect(validatedSession.username).toBe('testuser');
      expect(validatedSession.role).toBe('user');
    });

    test('should return null for invalid session token', async () => {
      await sessionManager.initialize();
      
      const validatedSession = sessionManager.validateSession('invalid-token');
      expect(validatedSession).toBeNull();
    });

    test('should return null for expired session', async () => {
      // Create a session manager with very short session timeout
      const shortTimeoutSessionManager = new SessionManager({ sessionTimeout: 1 });
      await shortTimeoutSessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      const session = shortTimeoutSessionManager.createSession(userData);
      
      // Wait for session to expire
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const validatedSession = shortTimeoutSessionManager.validateSession(session.token);
      expect(validatedSession).toBeNull();
    });
  });

  describe('Session Revocation', () => {
    test('should revoke a session', async () => {
      await sessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      const session = sessionManager.createSession(userData);
      
      // Session should be valid before revocation
      expect(sessionManager.validateSession(session.token)).not.toBeNull();
      
      // Revoke session
      const result = sessionManager.revokeSession(session.token);
      expect(result).toBe(true);
      
      // Session should be invalid after revocation
      expect(sessionManager.validateSession(session.token)).toBeNull();
    });

    test('should return false when revoking non-existent session', async () => {
      await sessionManager.initialize();
      
      const result = sessionManager.revokeSession('non-existent-token');
      expect(result).toBe(false);
    });
  });

  describe('User Session Management', () => {
    test('should revoke all sessions for a user', async () => {
      await sessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      // Create multiple sessions for the same user
      const session1 = sessionManager.createSession(userData);
      const session2 = sessionManager.createSession(userData);
      
      // Both sessions should be valid
      expect(sessionManager.validateSession(session1.token)).not.toBeNull();
      expect(sessionManager.validateSession(session2.token)).not.toBeNull();
      
      // Revoke all sessions for the user
      const revokedCount = sessionManager.revokeUserSessions('123');
      expect(revokedCount).toBe(2);
      
      // Both sessions should be invalid after revocation
      expect(sessionManager.validateSession(session1.token)).toBeNull();
      expect(sessionManager.validateSession(session2.token)).toBeNull();
    });

    test('should limit sessions per user', async () => {
      // Create a session manager with max 2 sessions per user
      const limitedSessionManager = new SessionManager({ maxSessionsPerUser: 2 });
      await limitedSessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      // Create 3 sessions for the same user
      const session1 = limitedSessionManager.createSession(userData);
      const session2 = limitedSessionManager.createSession(userData);
      const session3 = limitedSessionManager.createSession(userData);
      
      // The first session should be revoked automatically
      expect(limitedSessionManager.validateSession(session1.token)).toBeNull();
      
      // The last two sessions should still be valid
      expect(limitedSessionManager.validateSession(session2.token)).not.toBeNull();
      expect(limitedSessionManager.validateSession(session3.token)).not.toBeNull();
    });
  });

  describe('Session Statistics', () => {
    test('should provide session statistics', async () => {
      await sessionManager.initialize();
      
      const userData1 = {
        id: '123',
        username: 'testuser1',
        role: 'user'
      };
      
      const userData2 = {
        id: '456',
        username: 'testuser2',
        role: 'admin'
      };
      
      // Create sessions
      sessionManager.createSession(userData1);
      sessionManager.createSession(userData1);
      sessionManager.createSession(userData2);
      
      const stats = sessionManager.getStats();
      
      expect(stats.totalSessions).toBe(3);
      expect(stats.activeSessions).toBe(3);
      expect(stats.userSessionCounts['123']).toBe(2);
      expect(stats.userSessionCounts['456']).toBe(1);
      expect(stats.maxSessionsPerUser).toBe(5); // Default value
    });
  });

  describe('Cleanup', () => {
    test('should cleanup expired sessions', async () => {
      // Create a session manager with short cleanup interval
      const shortCleanupSessionManager = new SessionManager({ 
        sessionTimeout: 1,
        cleanupInterval: 10
      });
      await shortCleanupSessionManager.initialize();
      
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      // Create a session
      const session = shortCleanupSessionManager.createSession(userData);
      
      // Session should be valid initially
      expect(shortCleanupSessionManager.validateSession(session.token)).not.toBeNull();
      
      // Wait for session to expire and cleanup to run
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Session should be cleaned up
      expect(shortCleanupSessionManager.validateSession(session.token)).toBeNull();
    });
  });

  describe('Stop', () => {
    test('should stop the session manager', async () => {
      await sessionManager.initialize();
      
      // Create a session
      const userData = {
        id: '123',
        username: 'testuser',
        role: 'user'
      };
      
      const session = sessionManager.createSession(userData);
      
      // Session should be valid before stopping
      expect(sessionManager.validateSession(session.token)).not.toBeNull();
      
      // Stop the session manager
      await sessionManager.stop();
      
      // Session manager should be uninitialized
      expect(sessionManager.isInitialized()).toBe(false);
    });
  });
});