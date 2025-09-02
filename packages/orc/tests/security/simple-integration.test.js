// tests/security/simple-integration.test.js
// Simple integration tests for security components

const SecurityManager = require('../../src/security/security-manager');

describe('Simple Security Integration', () => {
  let securityManager;

  beforeAll(async () => {
    securityManager = new SecurityManager();
    await securityManager.initialize();
  });

  describe('Core Security Features', () => {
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
});