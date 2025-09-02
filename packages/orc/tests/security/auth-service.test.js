// tests/security/auth-service.test.js
// Tests for the authentication service

const AuthService = require('../../src/security/auth-service');
const fs = require('fs').promises;
const path = require('path');

describe('AuthService', () => {
  let authService;
  const testUsersFile = path.join(__dirname, '..', '..', 'temp', 'test-users.json');

  beforeEach(async () => {
    // Create temp directory if it doesn't exist
    const tempDir = path.join(__dirname, '..', '..', 'temp');
    try {
      await fs.access(tempDir);
    } catch (error) {
      await fs.mkdir(tempDir, { recursive: true });
    }

    // Initialize auth service with test config
    authService = new AuthService({
      usersFile: testUsersFile,
      tokenExpiration: 1000 // 1 second for testing
    });
    
    await authService.initialize();
  });

  afterEach(async () => {
    // Clean up test users file
    try {
      await fs.unlink(testUsersFile);
    } catch (error) {
      // File might not exist, that's okay
    }
  });

  describe('User Registration', () => {
    test('should register a new user', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      const user = await authService.registerUser(userData);
      
      expect(user).toBeDefined();
      expect(user.username).toBe('testuser');
      expect(user.email).toBe('test@example.com');
      expect(user.role).toBe('user');
      expect(user.password).toBeUndefined(); // Password should not be returned
      expect(user.salt).toBeUndefined(); // Salt should not be returned
    });

    test('should not register a user with existing username', async () => {
      const userData1 = {
        username: 'testuser',
        email: 'test1@example.com',
        password: 'password123'
      };

      const userData2 = {
        username: 'testuser',
        email: 'test2@example.com',
        password: 'password456'
      };

      // Register first user
      await authService.registerUser(userData1);

      // Try to register second user with same username
      await expect(authService.registerUser(userData2))
        .rejects.toThrow('User already exists');
    });

    test('should require username, email, and password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      await expect(authService.registerUser(userData))
        .rejects.toThrow('Username, email, and password are required');
    });
  });

  describe('User Authentication', () => {
    beforeEach(async () => {
      // Register a test user
      await authService.registerUser({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
    });

    test('should authenticate a valid user', async () => {
      const authResult = await authService.authenticateUser('testuser', 'password123');
      
      expect(authResult).toBeDefined();
      expect(authResult.token).toBeDefined();
      expect(authResult.user).toBeDefined();
      expect(authResult.user.username).toBe('testuser');
      expect(authResult.expiresAt).toBeDefined();
    });

    test('should not authenticate with invalid password', async () => {
      await expect(authService.authenticateUser('testuser', 'wrongpassword'))
        .rejects.toThrow('Invalid credentials');
    });

    test('should not authenticate with non-existent user', async () => {
      await expect(authService.authenticateUser('nonexistent', 'password123'))
        .rejects.toThrow('Invalid credentials');
    });

    test('should require username and password', async () => {
      await expect(authService.authenticateUser('', 'password123'))
        .rejects.toThrow('Username and password are required');
        
      await expect(authService.authenticateUser('testuser', ''))
        .rejects.toThrow('Username and password are required');
    });
  });

  describe('Session Management', () => {
    let token;

    beforeEach(async () => {
      // Register and authenticate a test user
      await authService.registerUser({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
      
      const authResult = await authService.authenticateUser('testuser', 'password123');
      token = authResult.token;
    });

    test('should validate a valid session', () => {
      const session = authService.validateSession(token);
      
      expect(session).toBeDefined();
      expect(session.username).toBe('testuser');
      expect(session.role).toBe('user');
    });

    test('should not validate an invalid session', () => {
      const session = authService.validateSession('invalid-token');
      expect(session).toBeNull();
    });

    test('should not validate an expired session', async () => {
      // Wait for token to expire
      await new Promise(resolve => setTimeout(resolve, 1100));
      
      const session = authService.validateSession(token);
      expect(session).toBeNull();
    });

    test('should revoke a session', () => {
      const result = authService.revokeSession(token);
      expect(result).toBe(true);
      
      const session = authService.validateSession(token);
      expect(session).toBeNull();
    });
  });

  describe('Password Management', () => {
    beforeEach(async () => {
      // Register a test user
      await authService.registerUser({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
    });

    test('should change password successfully', async () => {
      const result = await authService.changePassword('testuser', 'password123', 'newpassword456');
      expect(result).toBe(true);
      
      // Verify new password works
      const authResult = await authService.authenticateUser('testuser', 'newpassword456');
      expect(authResult).toBeDefined();
    });

    test('should not change password with incorrect current password', async () => {
      await expect(authService.changePassword('testuser', 'wrongpassword', 'newpassword456'))
        .rejects.toThrow('Current password is incorrect');
    });

    test('should require new password to be at least 8 characters', async () => {
      await expect(authService.changePassword('testuser', 'password123', 'short'))
        .rejects.toThrow('New password must be at least 8 characters long');
    });
  });

  describe('User Management', () => {
    beforeEach(async () => {
      // Register test users
      await authService.registerUser({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
      
      await authService.registerUser({
        username: 'adminuser',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });
    });

    test('should get user by username', () => {
      const user = authService.getUser('testuser');
      
      expect(user).toBeDefined();
      expect(user.username).toBe('testuser');
      expect(user.email).toBe('test@example.com');
      expect(user.password).toBeUndefined(); // Password should not be returned
      expect(user.salt).toBeUndefined(); // Salt should not be returned
    });

    test('should return null for non-existent user', () => {
      const user = authService.getUser('nonexistent');
      expect(user).toBeNull();
    });

    test('should get all users', () => {
      const users = authService.getAllUsers();
      
      expect(users).toBeDefined();
      expect(users.length).toBe(3); // Includes default admin user
      
      const usernames = users.map(user => user.username);
      expect(usernames).toContain('testuser');
      expect(usernames).toContain('adminuser');
      expect(usernames).toContain('admin'); // Default admin user
    });

    test('should update user role', async () => {
      const result = await authService.updateUserRole('testuser', 'admin');
      expect(result).toBe(true);
      
      const user = authService.getUser('testuser');
      expect(user.role).toBe('admin');
    });

    test('should delete a user', async () => {
      // Register another user to avoid deleting the last admin
      await authService.registerUser({
        username: 'anotheruser',
        email: 'another@example.com',
        password: 'password123'
      });
      
      const result = await authService.deleteUser('testuser');
      expect(result).toBe(true);
      
      const user = authService.getUser('testuser');
      expect(user).toBeNull();
    });

    test('should not delete the last admin user', async () => {
      // Delete the default admin user first
      await authService.deleteUser('admin');
      
      // Try to delete the last admin user
      await expect(authService.deleteUser('adminuser'))
        .rejects.toThrow('Cannot delete the last admin user');
    });
  });
});