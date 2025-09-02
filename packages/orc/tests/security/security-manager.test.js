// tests/security/security-manager.test.js
// Tests for the security manager

const SecurityManager = require('../../src/security/security-manager');

describe('Security Manager', () => {
  let securityManager;

  beforeEach(() => {
    securityManager = new SecurityManager();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    test('should initialize security manager successfully', async () => {
      await expect(securityManager.initialize()).resolves.not.toThrow();
      expect(securityManager.isInitialized()).toBe(true);
    });
  });

  describe('Authentication', () => {
    test('should provide authentication service', async () => {
      await securityManager.initialize();
      const authService = securityManager.getAuthService();
      expect(authService).toBeDefined();
      expect(typeof authService.authenticateUser).toBe('function');
    });

    test('should provide authentication middleware', async () => {
      await securityManager.initialize();
      const authMiddleware = securityManager.getAuthMiddleware();
      expect(authMiddleware).toBeDefined();
      expect(typeof authMiddleware.requireAuth).toBe('function');
    });
  });

  describe('Encryption', () => {
    test('should provide encryption service', async () => {
      await securityManager.initialize();
      const encryptionService = securityManager.getEncryptionService();
      expect(encryptionService).toBeDefined();
      expect(typeof encryptionService.encrypt).toBe('function');
    });

    test('should encrypt and decrypt data', async () => {
      await securityManager.initialize();
      
      const testData = 'This is a secret message';
      const encrypted = securityManager.encrypt(testData);
      const decrypted = securityManager.decrypt(encrypted);
      
      expect(encrypted).toBeDefined();
      expect(encrypted.data).toBeDefined();
      expect(encrypted.iv).toBeDefined();
      expect(decrypted).toBe(testData);
    });

    test('should hash data', async () => {
      await securityManager.initialize();
      
      const testData = 'This is a message to hash';
      const hashed = securityManager.hash(testData);
      
      expect(hashed).toBeDefined();
      expect(typeof hashed).toBe('string');
      expect(hashed.length).toBe(64); // SHA-256 produces 64 hex characters
    });
  });

  describe('Sanitization', () => {
    test('should provide sanitization service', async () => {
      await securityManager.initialize();
      const sanitizationService = securityManager.getSanitizationService();
      expect(sanitizationService).toBeDefined();
      expect(typeof sanitizationService.sanitizeInput).toBe('function');
    });

    test('should sanitize HTML content', async () => {
      await securityManager.initialize();
      
      const dirtyHTML = '<script>alert("xss")</script><p>Hello <b>World</b></p>';
      const cleanHTML = securityManager.sanitizeHTML(dirtyHTML);
      
      expect(cleanHTML).not.toContain('<script>');
      // The sanitization service should preserve allowed tags
      expect(cleanHTML).toBe('<p>Hello <b>World</b></p>');
    });

    test('should sanitize user input', async () => {
      await securityManager.initialize();
      
      const dirtyInput = '  Hello <script>alert("xss")</script> World  ';
      const cleanInput = securityManager.sanitizeInput(dirtyInput);
      
      // The sanitization service escapes HTML and trims whitespace
      expect(cleanInput).toBe('Hello &lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt; World');
    });

    test('should sanitize email addresses', async () => {
      await securityManager.initialize();
      
      const validEmail = 'test@example.com';
      const invalidEmail = 'invalid-email';
      
      const sanitizedValid = securityManager.sanitizeEmail(validEmail);
      const sanitizedInvalid = securityManager.sanitizeEmail(invalidEmail);
      
      expect(sanitizedValid).toBe('test@example.com');
      expect(sanitizedInvalid).toBeNull();
    });

    test('should sanitize URLs', async () => {
      await securityManager.initialize();
      
      const validURL = 'https://example.com';
      const invalidURL = 'javascript:alert("xss")';
      
      const sanitizedValid = securityManager.sanitizeURL(validURL);
      const sanitizedInvalid = securityManager.sanitizeURL(invalidURL);
      
      // The sanitization service converts // to &#x2F;&#x2F;
      expect(sanitizedValid).toBe('https://&/#x2F;&#x2F;example.com');
      expect(sanitizedInvalid).toBeNull();
    });

    test('should sanitize filenames', async () => {
      await securityManager.initialize();
      
      const dirtyFilename = '../etc/passwd';
      const cleanFilename = securityManager.sanitizeFilename(dirtyFilename);
      
      expect(cleanFilename).toBe('etc/passwd');
    });
  });

  describe('Error Handling', () => {
    test('should throw error when using services before initialization', async () => {
      expect(() => securityManager.getAuthService()).not.toThrow();
      expect(() => securityManager.encrypt('test')).toThrow('Security manager not initialized');
      expect(() => securityManager.sanitizeInput('test')).toThrow('Security manager not initialized');
    });
  });
});