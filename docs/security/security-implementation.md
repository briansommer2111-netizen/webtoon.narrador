# Security Implementation

This document describes the security features implemented in the Webtoon Narrador system.

## Overview

The Webtoon Narrador system implements a comprehensive security framework that includes:

1. User Authentication
2. Role-Based Authorization
3. Data Encryption
4. Input Sanitization
5. Secure Session Management
6. Security Headers and CORS Configuration

## Components

### Security Manager

The central component that coordinates all security services:

- **Location**: `src/security/security-manager.js`
- **Features**:
  - Centralized access to all security services
  - Security headers implementation
  - CORS configuration
  - Integration with Express.js middleware

### Authentication Service

Handles user authentication and credential management:

- **Location**: `src/security/auth-service.js`
- **Features**:
  - User registration and authentication
  - Password hashing with PBKDF2
  - Secure token generation
  - User data persistence
  - Default admin user creation

### Authorization Middleware

Express.js middleware for protecting routes:

- **Location**: `src/security/auth-middleware.js`
- **Features**:
  - `requireAuth()`: Requires any authenticated user
  - `requireRole(...roles)`: Requires specific roles
  - `optionalAuth()`: Attaches user info if available
  - Token validation and session management

### Encryption Service

Provides encryption and hashing capabilities:

- **Location**: `src/security/encryption-service.js`
- **Features**:
  - AES-256-GCM encryption/decryption
  - SHA-256 hashing
  - Secure key generation
  - Timing-safe comparison for preventing timing attacks

### Sanitization Service

Protects against injection attacks:

- **Location**: `src/security/sanitization-service.js`
- **Features**:
  - HTML sanitization with allowed tags whitelist
  - Input escaping to prevent XSS
  - Email validation and sanitization
  - URL validation and sanitization
  - Filename sanitization to prevent path traversal

### Session Manager

Manages user sessions securely:

- **Location**: `src/security/session-manager.js`
- **Features**:
  - Secure session token generation
  - Automatic session cleanup
  - Session expiration management
  - Maximum sessions per user limits
  - Session statistics and monitoring

## Implementation Details

### Authentication Flow

1. User registers with username, email, and password
2. Password is hashed with PBKDF2 and salted
3. User authenticates with username and password
4. Server generates secure session token
5. Token is returned to client for subsequent requests
6. Client includes token in Authorization header

### Authorization Flow

1. Middleware extracts token from Authorization header
2. Token is validated against active sessions
3. User role is checked against required roles
4. Access is granted or denied based on role permissions
5. User info is attached to request object for authorized requests

### Encryption

- Uses AES-256-GCM for data encryption
- SHA-256 for hashing
- Secure random key generation
- Proper IV (Initialization Vector) handling

### Input Sanitization

- HTML sanitization removes dangerous tags while preserving safe ones
- Input escaping prevents XSS attacks
- Validation ensures data integrity
- Path traversal prevention for file operations

### Session Management

- Secure token generation with crypto.randomBytes
- Configurable session timeouts
- Automatic cleanup of expired sessions
- Limits on concurrent sessions per user
- Proper session revocation on logout and password changes

## Security Headers

The system implements the following security headers:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- Content Security Policy (CSP) for XSS prevention

## CORS Configuration

- Configurable origin restrictions
- Controlled HTTP method permissions
- Limited header access
- Credential handling options

## Testing

Security components are thoroughly tested with:

- Unit tests for each service
- Integration tests for component interaction
- Input validation tests
- Security scenario tests

## Usage

To use the security features in your application:

```javascript
const SecurityManager = require('./src/security/security-manager');

// Initialize security manager
const securityManager = new SecurityManager();
await securityManager.initialize();

// Use authentication middleware to protect routes
app.use('/api/protected', 
  securityManager.getRequireAuthMiddleware(), 
  (req, res) => {
    // Protected route logic
  }
);

// Use role-based middleware for admin routes
app.use('/api/admin', 
  securityManager.getRequireRoleMiddleware('admin'), 
  (req, res) => {
    // Admin-only route logic
  }
);

// Encrypt sensitive data
const encrypted = securityManager.encrypt('sensitive data');

// Sanitize user input
const cleanInput = securityManager.sanitizeInput(userInput);
```

## Future Enhancements

Planned security improvements:

1. Two-factor authentication (2FA)
2. OAuth integration
3. JWT token support
4. Advanced rate limiting
5. Security event logging and monitoring
6. Automated security scanning