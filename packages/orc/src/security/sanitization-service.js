// src/security/sanitization-service.js
// Input sanitization service for the ORC module

class SanitizationService {
  constructor(config = {}) {
    this.config = {
      allowedTags: config.allowedTags || ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
      allowedAttributes: config.allowedAttributes || {},
      ...config
    };
    this.initialized = false;
  }

  /**
   * Initializes the sanitization service
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      this.initialized = true;
      console.log('Sanitization service initialized');
    } catch (error) {
      console.error('Error initializing sanitization service:', error);
      throw new Error(`Failed to initialize sanitization service: ${error.message}`);
    }
  }

  /**
   * Sanitizes HTML content
   * @param {string} html - HTML content to sanitize
   * @returns {string} Sanitized HTML content
   */
  sanitizeHTML(html) {
    if (!this.initialized) {
      throw new Error('Sanitization service not initialized');
    }

    if (typeof html !== 'string') {
      throw new Error('HTML content must be a string');
    }

    try {
      // Basic HTML sanitization without external dependencies
      // Remove script tags and their content
      let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      
      // Remove event handlers (onclick, onerror, etc.)
      sanitized = sanitized.replace(/on\w+="[^"]*"/gi, '');
      sanitized = sanitized.replace(/on\w+='[^']*'/gi, '');
      sanitized = sanitized.replace(/on\w+=[^\s>]+/gi, '');
      
      // Remove javascript: URLs
      sanitized = sanitized.replace(/href=["']javascript:[^"']*["']/gi, '');
      sanitized = sanitized.replace(/src=["']javascript:[^"']*["']/gi, '');
      
      // Allow only specified tags
      if (this.config.allowedTags && this.config.allowedTags.length > 0) {
        // Create a pattern that matches all tags except allowed ones
        const allowedTagsPattern = this.config.allowedTags.map(tag => `<${tag}(\s[^>]*)?>|<\/${tag}>`).join('|');
        const tagPattern = new RegExp(`<[^>]*>`, 'gi');
        
        // Replace all tags with empty string, then restore allowed tags
        sanitized = sanitized.replace(tagPattern, (match) => {
          // Check if this tag is allowed
          const allowedPattern = new RegExp(`^<\/?(${this.config.allowedTags.join('|')})(\s[^>]*)?>$`, 'i');
          return allowedPattern.test(match) ? match : '';
        });
      }
      
      return sanitized;
    } catch (error) {
      console.error('HTML sanitization error:', error);
      throw new Error(`Failed to sanitize HTML content: ${error.message}`);
    }
  }

  /**
   * Escapes HTML special characters
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHTML(text) {
    if (typeof text !== 'string') {
      throw new Error('Text must be a string');
    }

    try {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
    } catch (error) {
      console.error('HTML escaping error:', error);
      throw new Error(`Failed to escape HTML content: ${error.message}`);
    }
  }

  /**
   * Unescapes HTML special characters
   * @param {string} text - Text to unescape
   * @returns {string} Unescaped text
   */
  unescapeHTML(text) {
    if (typeof text !== 'string') {
      throw new Error('Text must be a string');
    }

    try {
      return text
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#x27;/g, "'")
        .replace(/&#x2F;/g, '/');
    } catch (error) {
      console.error('HTML unescaping error:', error);
      throw new Error(`Failed to unescape HTML content: ${error.message}`);
    }
  }

  /**
   * Sanitizes user input to prevent injection attacks
   * @param {string} input - User input to sanitize
   * @param {Object} options - Sanitization options
   * @returns {string} Sanitized input
   */
  sanitizeInput(input, options = {}) {
    if (!this.initialized) {
      throw new Error('Sanitization service not initialized');
    }

    if (typeof input !== 'string') {
      throw new Error('Input must be a string');
    }

    try {
      let sanitized = input;
      
      // Trim whitespace
      if (options.trim !== false) {
        sanitized = sanitized.trim();
      }
      
      // Remove null bytes
      sanitized = sanitized.replace(/\0/g, '');
      
      // Remove control characters except tab, newline, and carriage return
      sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      
      // Escape HTML if requested
      if (options.escapeHTML !== false) {
        sanitized = this.escapeHTML(sanitized);
      }
      
      // Limit length if specified
      if (options.maxLength && sanitized.length > options.maxLength) {
        sanitized = sanitized.substring(0, options.maxLength);
      }
      
      return sanitized;
    } catch (error) {
      console.error('Input sanitization error:', error);
      throw new Error(`Failed to sanitize input: ${error.message}`);
    }
  }

  /**
   * Validates and sanitizes email addresses
   * @param {string} email - Email address to validate and sanitize
   * @returns {string|null} Sanitized email address or null if invalid
   */
  sanitizeEmail(email) {
    if (!this.initialized) {
      throw new Error('Sanitization service not initialized');
    }

    if (typeof email !== 'string') {
      throw new Error('Email must be a string');
    }

    try {
      // Basic email validation and sanitization
      const sanitized = this.sanitizeInput(email, { maxLength: 254 });
      
      // Email regex pattern (simplified)
      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      
      if (emailPattern.test(sanitized)) {
        return sanitized.toLowerCase();
      }
      
      return null;
    } catch (error) {
      console.error('Email sanitization error:', error);
      throw new Error(`Failed to sanitize email: ${error.message}`);
    }
  }

  /**
   * Validates and sanitizes URLs
   * @param {string} url - URL to validate and sanitize
   * @returns {string|null} Sanitized URL or null if invalid
   */
  sanitizeURL(url) {
    if (!this.initialized) {
      throw new Error('Sanitization service not initialized');
    }

    if (typeof url !== 'string') {
      throw new Error('URL must be a string');
    }

    try {
      // Basic URL validation and sanitization
      const sanitized = this.sanitizeInput(url, { maxLength: 2048 });
      
      try {
        const parsedURL = new URL(sanitized);
        
        // Allow only http and https protocols
        if (parsedURL.protocol === 'http:' || parsedURL.protocol === 'https:') {
          return parsedURL.toString();
        }
      } catch (e) {
        // Invalid URL
        return null;
      }
      
      return null;
    } catch (error) {
      console.error('URL sanitization error:', error);
      throw new Error(`Failed to sanitize URL: ${error.message}`);
    }
  }

  /**
   * Sanitizes file names to prevent path traversal attacks
   * @param {string} filename - File name to sanitize
   * @returns {string} Sanitized file name
   */
  sanitizeFilename(filename) {
    if (!this.initialized) {
      throw new Error('Sanitization service not initialized');
    }

    if (typeof filename !== 'string') {
      throw new Error('Filename must be a string');
    }

    try {
      // Remove path traversal sequences
      let sanitized = filename.replace(/\.\.[\/\\]/g, '');
      
      // Remove leading/trailing slashes and backslashes
      sanitized = sanitized.replace(/^[\/\\]+|[\/\\]+$/g, '');
      
      // Remove control characters
      sanitized = sanitized.replace(/[\x00-\x1f\x7f]/g, '');
      
      // Limit length
      if (sanitized.length > 255) {
        sanitized = sanitized.substring(0, 255);
      }
      
      // Ensure filename is not empty
      if (sanitized.length === 0) {
        throw new Error('Filename cannot be empty after sanitization');
      }
      
      return sanitized;
    } catch (error) {
      console.error('Filename sanitization error:', error);
      throw new Error(`Failed to sanitize filename: ${error.message}`);
    }
  }

  /**
   * Checks if the service is initialized
   * @returns {boolean} True if initialized
   */
  isInitialized() {
    return this.initialized;
  }
}

module.exports = SanitizationService;