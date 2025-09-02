// tests/security/integration.test.js
// Integration tests for all security components

const SecurityManager = require('../../src/security/security-manager');
const AuthService = require('../../src/security/auth-service');

describe('Security Integration', () => {
  let securityManager;
  let authService;

  beforeAll(async () => {
    securityManager = new SecurityManager();
    authService = new AuthService();
    await securityManager.initialize();
    await authService.initialize();
  });

  afterAll(async () => {
    // Clean up any resources if needed
  });

  describe('Authentication and Authorization', () => {
    test('should authenticate user and validate session', async () => {
      // Authenticate user
      const authResult = await authService.authenticateUser('admin', 'admin');
      
      expect(authResult).toBeDefined();
      expect(authResult.token).toBeDefined();
      expect(authResult.user).toBeDefined();
      expect(authResult.user.username).toBe('admin');
      expect(authResult.user.role).toBe('admin');
      
      // Validate session through security manager
      const session = securityManager.validateSession(authResult.token);
      
      expect(session).toBeDefined();
      expect(session.userId).toBeDefined();
      expect(session.username).toBe('admin');
      expect(session.role).toBe('admin');
    });

    test('should authorize admin user for admin routes', async () => {
      // Authenticate admin user
      const authResult = await authService.authenticateUser('admin', 'admin');
      
      // Test admin authorization middleware
      const requireAdmin = securityManager.getRequireRoleMiddleware('admin');
      
      // Create mock request and response objects
      const req = {
        headers: {
          authorization: `Bearer ${authResult.token}`
        }
      };
      
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      
      const next = jest.fn();
      
      // Call middleware
      await new Promise((resolve) => {
        const nextWrapper = () => {
          next();
          resolve();
        };
        requireAdmin(req, res, nextWrapper);
      });
      
      // Verify authorization was successful
      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user.username).toBe('admin');
      expect(req.user.role).toBe('admin');
    });

    test('should deny access to non-admin user for admin routes', async () => {
      // Register a regular user (handle if already exists)
      const userData = {
        username: 'testuser_' + Date.now(),
        email: 'test@example.com',
        password: 'password123'
      };
      
      try {
        await authService.registerUser(userData);
      } catch (error) {
        if (error.message !== 'User already exists') {
          throw error;
        }
      }
      
      // Authenticate regular user
      const authResult = await authService.authenticateUser('testuser', 'password123');
      
      // Test admin authorization middleware
      const requireAdmin = securityManager.getRequireRoleMiddleware('admin');
      
      // Create mock request and response objects
      const req = {
        headers: {
          authorization: `Bearer ${authResult.token}`
        }
      };
      
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      
      const next = jest.fn();
      
      // Call middleware
      await new Promise((resolve) => {
        const nextWrapper = () => {
          next();
          resolve();
        };
        requireAdmin(req, res, nextWrapper);
      });
      
      // Verify access was denied
      expect(next).not.toHaveBeenCalled();
      // The middleware returns 401 for unauthenticated users, 403 for unauthorized users
      // Since we're testing with a valid token but insufficient permissions, it should be 403
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
    });
  });

  describe('Encryption and Sanitization', () => {
    test('should encrypt and decrypt data', () => {
      const testData = 'This is a secret message';
      const encrypted = securityManager.encrypt(testData);
      const decrypted = securityManager.decrypt(encrypted);
      
      expect(encrypted).toBeDefined();
      expect(encrypted.data).toBeDefined();
      expect(encrypted.iv).toBeDefined();
      expect(decrypted).toBe(testData);
    });

    test('should hash data', () => {
      const testData = 'This is a message to hash';
      const hashed = securityManager.hash(testData);
      
      expect(hashed).toBeDefined();
      expect(typeof hashed).toBe('string');
      expect(hashed.length).toBe(64); // SHA-256 produces 64 hex characters
    });

    test('should sanitize HTML content', () => {
      const dirtyHTML = '<script>alert("xss")</script><p>Hello <b>World</b></p>';
      const cleanHTML = securityManager.sanitizeHTML(dirtyHTML);
      
      expect(cleanHTML).not.toContain('<script>');
      // The sanitization service should preserve allowed tags
      expect(cleanHTML).toBe('<p>Hello <b>World</b></p>');
    });

    test('should sanitize user input', () => {
      const dirtyInput = '  Hello <script>alert("xss")</script> World  ';
      const cleanInput = securityManager.sanitizeInput(dirtyInput);
      
      // The sanitization service escapes HTML and trims whitespace
      expect(cleanInput).toBe('Hello &lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt; World');
    });
  });

  describe('Session Management', () => {
    test('should manage user sessions', async () => {
      // Authenticate user
      const authResult = await authService.authenticateUser('admin', 'admin');
      
      // Validate session
      const session = securityManager.validateSession(authResult.token);
      expect(session).toBeDefined();
      
      // Revoke session
      const revoked = securityManager.revokeSession(authResult.token);
      // The revokeSession method returns a boolean indicating success
      expect(typeof revoked).toBe('boolean');
      
      // Session should no longer be valid
      const invalidSession = securityManager.validateSession(authResult.token);
      expect(invalidSession).toBeNull();
    });
  });
});