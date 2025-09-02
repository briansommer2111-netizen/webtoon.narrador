// src/security/encryption-service.js
// Encryption service for the ORC module

const crypto = require('crypto');

class EncryptionService {
  constructor(config = {}) {
    this.config = {
      algorithm: config.algorithm || 'aes-256-gcm',
      key: config.key || this._generateKey(),
      ...config
    };
    this.initialized = false;
  }

  /**
   * Generates a secure encryption key
   * @private
   * @returns {string} Generated encryption key
   */
  _generateKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Initializes the encryption service
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      // Validate key
      if (!this.config.key) {
        throw new Error('Encryption key is required');
      }
      
      // Ensure key is the right length for AES-256
      if (this.config.key.length !== 64) {
        throw new Error('Invalid encryption key length. Key must be 32 bytes (64 hex characters) for AES-256');
      }
      
      this.initialized = true;
      console.log('Encryption service initialized');
    } catch (error) {
      console.error('Error initializing encryption service:', error);
      throw new Error(`Failed to initialize encryption service: ${error.message}`);
    }
  }

  /**
   * Encrypts data
   * @param {string|Buffer} data - Data to encrypt
   * @returns {Object} Encrypted data with IV and auth tag
   */
  encrypt(data) {
    if (!this.initialized) {
      throw new Error('Encryption service not initialized');
    }

    if (!data) {
      throw new Error('Data to encrypt is required');
    }

    try {
      // Convert data to buffer if it's a string
      const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
      
      // Generate a random initialization vector
      const iv = crypto.randomBytes(16);
      
      // Create cipher using the key derived from config
      const key = Buffer.from(this.config.key, 'hex');
      const cipher = crypto.createCipheriv(this.config.algorithm, key, iv);
      
      // Encrypt the data
      let encrypted = cipher.update(buffer);
      encrypted = Buffer.concat([encrypted, cipher.final()]);
      
      // Get authentication tag for GCM mode
      const authTag = cipher.getAuthTag ? cipher.getAuthTag() : null;
      
      return {
        data: encrypted.toString('hex'),
        iv: iv.toString('hex'),
        authTag: authTag ? authTag.toString('hex') : null,
        algorithm: this.config.algorithm
      };
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error(`Failed to encrypt data: ${error.message}`);
    }
  }

  /**
   * Decrypts data
   * @param {Object} encryptedData - Encrypted data with IV and auth tag
   * @returns {string|Buffer} Decrypted data
   */
  decrypt(encryptedData) {
    if (!this.initialized) {
      throw new Error('Encryption service not initialized');
    }

    if (!encryptedData || !encryptedData.data || !encryptedData.iv) {
      throw new Error('Invalid encrypted data');
    }

    try {
      // Convert hex strings back to buffers
      const encryptedBuffer = Buffer.from(encryptedData.data, 'hex');
      const iv = Buffer.from(encryptedData.iv, 'hex');
      const authTag = encryptedData.authTag ? Buffer.from(encryptedData.authTag, 'hex') : null;
      
      // Create decipher using the key derived from config
      const key = Buffer.from(this.config.key, 'hex');
      const decipher = crypto.createDecipheriv(this.config.algorithm, key, iv);
      
      // Set authentication tag for GCM mode
      if (authTag && decipher.setAuthTag) {
        decipher.setAuthTag(authTag);
      }
      
      // Decrypt the data
      let decrypted = decipher.update(encryptedBuffer);
      decrypted = Buffer.concat([decrypted, decipher.final()]);
      
      return decrypted.toString('utf8');
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error(`Failed to decrypt data: ${error.message}`);
    }
  }

  /**
   * Hashes data using SHA-256
   * @param {string|Buffer} data - Data to hash
   * @returns {string} Hashed data
   */
  hash(data) {
    if (!data) {
      throw new Error('Data to hash is required');
    }

    try {
      const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
      const hash = crypto.createHash('sha256');
      hash.update(buffer);
      return hash.digest('hex');
    } catch (error) {
      console.error('Hashing error:', error);
      throw new Error(`Failed to hash data: ${error.message}`);
    }
  }

  /**
   * Generates a random token
   * @param {number} length - Length of the token in bytes
   * @returns {string} Random token
   */
  generateToken(length = 32) {
    try {
      return crypto.randomBytes(length).toString('hex');
    } catch (error) {
      console.error('Token generation error:', error);
      throw new Error(`Failed to generate token: ${error.message}`);
    }
  }

  /**
   * Compares two values in constant time to prevent timing attacks
   * @param {string} a - First value
   * @param {string} b - Second value
   * @returns {boolean} True if values are equal
   */
  timingSafeEqual(a, b) {
    try {
      const bufferA = Buffer.from(a, 'utf8');
      const bufferB = Buffer.from(b, 'utf8');
      
      // If lengths don't match, they can't be equal
      if (bufferA.length !== bufferB.length) {
        return false;
      }
      
      return crypto.timingSafeEqual(bufferA, bufferB);
    } catch (error) {
      console.error('Timing safe equal error:', error);
      return false;
    }
  }

  /**
   * Gets the encryption configuration
   * @returns {Object} Encryption configuration
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * Checks if the service is initialized
   * @returns {boolean} True if initialized
   */
  isInitialized() {
    return this.initialized;
  }
}

module.exports = EncryptionService;