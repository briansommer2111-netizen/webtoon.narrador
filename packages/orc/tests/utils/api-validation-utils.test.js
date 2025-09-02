// tests/utils/api-validation-utils.test.js
// Pruebas unitarias para las utilidades de validación de API

const APIValidationUtils = require('../../src/utils/api-validation-utils');

describe('APIValidationUtils', () => {
  describe('validateAuthHeaders', () => {
    test('debería validar headers de autenticación correctamente con Bearer token', () => {
      const headers = {
        authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
      };
      
      const result = APIValidationUtils.validateAuthHeaders(headers);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería validar headers de autenticación correctamente con API key', () => {
      const headers = {
        'x-api-key': 'sk-1234567890abcdef1234567890abcdef'
      };
      
      const result = APIValidationUtils.validateAuthHeaders(headers);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar headers de autenticación faltantes', () => {
      const headers = {};
      
      const result = APIValidationUtils.validateAuthHeaders(headers);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Se requiere token de autenticación (Authorization header o X-API-Key)');
    });
    
    test('debería detectar formato de Bearer token inválido', () => {
      const headers = {
        authorization: 'InvalidToken eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
      };
      
      const result = APIValidationUtils.validateAuthHeaders(headers);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Token de autenticación inválido: debe comenzar con "Bearer "');
    });
    
    test('debería detectar Bearer token vacío', () => {
      const headers = {
        authorization: 'Bearer '
      };
      
      const result = APIValidationUtils.validateAuthHeaders(headers);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Token de autenticación inválido: token vacío');
    });
    
    test('debería detectar API key demasiado corta', () => {
      const headers = {
        'x-api-key': 'short'
      };
      
      const result = APIValidationUtils.validateAuthHeaders(headers);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Clave API inválida: longitud mínima 10 caracteres');
    });
  });
  
  describe('validateQueryParams', () => {
    test('debería validar parámetros de consulta correctamente', () => {
      const query = {
        limit: 10,
        offset: 0,
        sort: 'name'
      };
      
      const schema = {
        required: ['limit'],
        types: {
          limit: 'number',
          offset: 'number',
          sort: 'string'
        },
        numberRanges: {
          limit: { min: 1, max: 100 },
          offset: { min: 0 }
        }
      };
      
      const result = APIValidationUtils.validateQueryParams(query, schema);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar parámetros requeridos faltantes', () => {
      const query = {
        offset: 0
      };
      
      const schema = {
        required: ['limit', 'offset']
      };
      
      const result = APIValidationUtils.validateQueryParams(query, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parámetro requerido faltante: limit');
    });
    
    test('debería detectar tipos de parámetros incorrectos', () => {
      const query = {
        limit: '10', // Debería ser número
        offset: 0
      };
      
      const schema = {
        types: {
          limit: 'number',
          offset: 'number'
        }
      };
      
      const result = APIValidationUtils.validateQueryParams(query, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parámetro limit debe ser un número');
    });
    
    test('debería validar rangos de números', () => {
      const query = {
        limit: 150 // Mayor que el máximo permitido
      };
      
      const schema = {
        numberRanges: {
          limit: { min: 1, max: 100 }
        }
      };
      
      const result = APIValidationUtils.validateQueryParams(query, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parámetro limit debe ser menor o igual a 100');
    });
    
    test('debería validar longitudes de strings', () => {
      const query = {
        sort: 'this_is_a_very_long_sort_parameter' // Demasiado largo
      };
      
      const schema = {
        stringLengths: {
          sort: { max: 20 }
        }
      };
      
      const result = APIValidationUtils.validateQueryParams(query, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parámetro sort debe tener como máximo 20 caracteres');
    });
  });
  
  describe('validateRequestBody', () => {
    test('debería validar el cuerpo de la solicitud correctamente', () => {
      const body = {
        name: 'Test Project',
        description: 'A test project'
      };
      
      const schema = {
        required: ['name'],
        types: {
          name: 'string',
          description: 'string'
        }
      };
      
      const result = APIValidationUtils.validateRequestBody(body, schema);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar errores en la validación del cuerpo de la solicitud', () => {
      const body = {
        description: 'A test project' // Falta el nombre requerido
      };
      
      const schema = {
        required: ['name']
      };
      
      const result = APIValidationUtils.validateRequestBody(body, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Required field missing: name');
    });
  });
  
  describe('validateRouteParams', () => {
    test('debería validar parámetros de ruta correctamente', () => {
      const params = {
        id: '123e4567-e89b-12d3-a456-426614174000'
      };
      
      const schema = {
        required: ['id'],
        types: {
          id: 'uuid'
        }
      };
      
      const result = APIValidationUtils.validateRouteParams(params, schema);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar parámetros de ruta requeridos faltantes', () => {
      const params = {};
      
      const schema = {
        required: ['id']
      };
      
      const result = APIValidationUtils.validateRouteParams(params, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parámetro de ruta requerido faltante: id');
    });
    
    test('debería validar tipos de parámetros de ruta', () => {
      const params = {
        id: 'invalid-uuid'
      };
      
      const schema = {
        types: {
          id: 'uuid'
        }
      };
      
      const result = APIValidationUtils.validateRouteParams(params, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parámetro de ruta id debe ser un UUID válido');
    });
  });
  
  describe('validateUserPermissions', () => {
    test('debería validar permisos de usuario admin correctamente', () => {
      const user = {
        id: 'user-123',
        role: 'admin',
        name: 'Admin User'
      };
      
      const result = APIValidationUtils.validateUserPermissions(user, 'create-project');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería validar permisos de usuario regular correctamente', () => {
      const user = {
        id: 'user-123',
        role: 'user',
        name: 'Regular User'
      };
      
      const result = APIValidationUtils.validateUserPermissions(user, 'read-project');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar permisos insuficientes', () => {
      const user = {
        id: 'user-123',
        role: 'guest',
        name: 'Guest User'
      };
      
      const result = APIValidationUtils.validateUserPermissions(user, 'delete-project');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Usuario con rol guest no tiene permiso para delete-project');
    });
    
    test('debería detectar rol de usuario no reconocido', () => {
      const user = {
        id: 'user-123',
        role: 'invalid-role',
        name: 'Invalid User'
      };
      
      const result = APIValidationUtils.validateUserPermissions(user, 'read-project');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Rol de usuario no reconocido: invalid-role');
    });
  });
  
  describe('validateUserSession', () => {
    test('debería validar sesión de usuario correctamente', () => {
      const futureDate = new Date(Date.now() + 3600000); // 1 hora en el futuro
      
      const session = {
        user_id: '123e4567-e89b-12d3-a456-426614174000',
        expires_at: futureDate.toISOString(),
        token: 'sk-1234567890abcdef1234567890abcdef1234567890abcdef'
      };
      
      const result = APIValidationUtils.validateUserSession(session);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar sesión expirada', () => {
      const pastDate = new Date(Date.now() - 3600000); // 1 hora en el pasado
      
      const session = {
        user_id: '123e4567-e89b-12d3-a456-426614174000',
        expires_at: pastDate.toISOString(),
        token: 'sk-1234567890abcdef1234567890abcdef1234567890abcdef'
      };
      
      const result = APIValidationUtils.validateUserSession(session);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Sesión expirada');
    });
    
    test('debería detectar token de sesión inválido', () => {
      const futureDate = new Date(Date.now() + 3600000); // 1 hora en el futuro
      
      const session = {
        user_id: '123e4567-e89b-12d3-a456-426614174000',
        expires_at: futureDate.toISOString(),
        token: 'short' // Demasiado corto
      };
      
      const result = APIValidationUtils.validateUserSession(session);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Token de sesión inválido: debe ser una cadena de al menos 32 caracteres');
    });
  });
  
  describe('validateRateLimit', () => {
    test('debería validar límites de rate limiting correctamente', () => {
      const rateLimitInfo = {
        requests_count: 50,
        data_count: 102400 // 100KB
      };
      
      const limits = {
        requests: 100,
        data: 1048576 // 1MB
      };
      
      const result = APIValidationUtils.validateRateLimit(rateLimitInfo, limits);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar límite de solicitudes excedido', () => {
      const rateLimitInfo = {
        requests_count: 150
      };
      
      const limits = {
        requests: 100
      };
      
      const result = APIValidationUtils.validateRateLimit(rateLimitInfo, limits);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Límite de solicitudes excedido: 150/100');
    });
    
    test('debería generar advertencias cuando se acerca al límite', () => {
      const rateLimitInfo = {
        requests_count: 90
      };
      
      const limits = {
        requests: 100
      };
      
      const result = APIValidationUtils.validateRateLimit(rateLimitInfo, limits);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings).toContain('Límite de solicitudes cercano al límite: 90/100');
    });
  });
  
  describe('validateCORSHeaders', () => {
    test('debería validar headers CORS correctamente', () => {
      const headers = {
        origin: 'https://example.com'
      };
      
      const allowedOrigins = ['https://example.com', 'https://test.com'];
      
      const result = APIValidationUtils.validateCORSHeaders(headers, allowedOrigins);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar origen no permitido', () => {
      const headers = {
        origin: 'https://malicious.com'
      };
      
      const allowedOrigins = ['https://example.com', 'https://test.com'];
      
      const result = APIValidationUtils.validateCORSHeaders(headers, allowedOrigins);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Origen no permitido: https://malicious.com');
    });
    
    test('debería permitir cualquier origen con comodín', () => {
      const headers = {
        origin: 'https://malicious.com'
      };
      
      const allowedOrigins = ['*'];
      
      const result = APIValidationUtils.validateCORSHeaders(headers, allowedOrigins);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });
});