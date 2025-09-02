// src/utils/api-validation-utils.js
// Utilidades de validación para solicitudes API en el módulo ORC

const ValidationUtils = require('./validation-utils');

class APIValidationUtils {
  /**
   * Valida los headers de autenticación de una solicitud
   * @param {Object} headers - Headers de la solicitud
   * @returns {Object} Resultado de validación
   */
  static validateAuthHeaders(headers) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!headers || typeof headers !== 'object') {
      result.errors.push('Headers inválidos: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    // Verificar presencia de token de autenticación
    if (!headers.authorization && !headers['x-api-key']) {
      result.errors.push('Se requiere token de autenticación (Authorization header o X-API-Key)');
      result.isValid = false;
    }
    
    // Validar formato del token de autenticación
    if (headers.authorization) {
      if (typeof headers.authorization !== 'string') {
        result.errors.push('Token de autenticación inválido: debe ser una cadena');
        result.isValid = false;
      } else if (!headers.authorization.startsWith('Bearer ')) {
        result.errors.push('Token de autenticación inválido: debe comenzar con "Bearer "');
        result.isValid = false;
      } else if (headers.authorization.length <= 7) {
        result.errors.push('Token de autenticación inválido: token vacío');
        result.isValid = false;
      }
    }
    
    // Validar formato de la clave API
    if (headers['x-api-key']) {
      if (typeof headers['x-api-key'] !== 'string') {
        result.errors.push('Clave API inválida: debe ser una cadena');
        result.isValid = false;
      } else if (headers['x-api-key'].length < 10) {
        result.errors.push('Clave API inválida: longitud mínima 10 caracteres');
        result.isValid = false;
      }
    }
    
    return result;
  }

  /**
   * Valida los parámetros de consulta de una solicitud
   * @param {Object} query - Parámetros de consulta
   * @param {Object} schema - Esquema de validación
   * @returns {Object} Resultado de validación
   */
  static validateQueryParams(query, schema) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!query || typeof query !== 'object') {
      result.errors.push('Parámetros de consulta inválidos: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    if (!schema || typeof schema !== 'object') {
      return result;
    }
    
    // Validar campos requeridos
    if (schema.required && Array.isArray(schema.required)) {
      for (const field of schema.required) {
        if (!query.hasOwnProperty(field) || query[field] === null || query[field] === undefined) {
          result.errors.push(`Parámetro requerido faltante: ${field}`);
          result.isValid = false;
        }
      }
    }
    
    // Validar tipos de campos
    if (schema.types && typeof schema.types === 'object') {
      for (const [field, expectedType] of Object.entries(schema.types)) {
        if (query.hasOwnProperty(field)) {
          const value = query[field];
          switch (expectedType) {
            case 'string':
              if (typeof value !== 'string') {
                result.errors.push(`Parámetro ${field} debe ser una cadena`);
                result.isValid = false;
              }
              break;
            case 'number':
              if (typeof value !== 'number' || isNaN(value)) {
                result.errors.push(`Parámetro ${field} debe ser un número`);
                result.isValid = false;
              }
              break;
            case 'boolean':
              if (typeof value !== 'boolean') {
                result.errors.push(`Parámetro ${field} debe ser un booleano`);
                result.isValid = false;
              }
              break;
            case 'array':
              if (!Array.isArray(value)) {
                result.errors.push(`Parámetro ${field} debe ser un arreglo`);
                result.isValid = false;
              }
              break;
            case 'object':
              if (value !== null && typeof value !== 'object') {
                result.errors.push(`Parámetro ${field} debe ser un objeto`);
                result.isValid = false;
              }
              break;
            default:
              // Tipo personalizado, no validar
              break;
          }
        }
      }
    }
    
    // Validar valores permitidos
    if (schema.allowedValues && typeof schema.allowedValues === 'object') {
      for (const [field, allowedValues] of Object.entries(schema.allowedValues)) {
        if (query.hasOwnProperty(field) && Array.isArray(allowedValues)) {
          if (!allowedValues.includes(query[field])) {
            result.warnings.push(`Parámetro ${field} tiene valor ${query[field]} que no está en los valores permitidos`);
          }
        }
      }
    }
    
    // Validar rangos para números
    if (schema.numberRanges && typeof schema.numberRanges === 'object') {
      for (const [field, range] of Object.entries(schema.numberRanges)) {
        if (query.hasOwnProperty(field) && typeof query[field] === 'number') {
          const value = query[field];
          if (range.min !== undefined && value < range.min) {
            result.errors.push(`Parámetro ${field} debe ser mayor o igual a ${range.min}`);
            result.isValid = false;
          }
          if (range.max !== undefined && value > range.max) {
            result.errors.push(`Parámetro ${field} debe ser menor o igual a ${range.max}`);
            result.isValid = false;
          }
        }
      }
    }
    
    // Validar longitudes para cadenas
    if (schema.stringLengths && typeof schema.stringLengths === 'object') {
      for (const [field, length] of Object.entries(schema.stringLengths)) {
        if (query.hasOwnProperty(field) && typeof query[field] === 'string') {
          const value = query[field];
          if (length.min !== undefined && value.length < length.min) {
            result.errors.push(`Parámetro ${field} debe tener al menos ${length.min} caracteres`);
            result.isValid = false;
          }
          if (length.max !== undefined && value.length > length.max) {
            result.errors.push(`Parámetro ${field} debe tener como máximo ${length.max} caracteres`);
            result.isValid = false;
          }
        }
      }
    }
    
    return result;
  }

  /**
   * Valida el cuerpo de una solicitud
   * @param {Object} body - Cuerpo de la solicitud
   * @param {Object} schema - Esquema de validación
   * @returns {Object} Resultado de validación
   */
  static validateRequestBody(body, schema) {
    return ValidationUtils.validateObjectStructure(body, schema);
  }

  /**
   * Valida los parámetros de ruta de una solicitud
   * @param {Object} params - Parámetros de ruta
   * @param {Object} schema - Esquema de validación
   * @returns {Object} Resultado de validación
   */
  static validateRouteParams(params, schema) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!params || typeof params !== 'object') {
      result.errors.push('Parámetros de ruta inválidos: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    if (!schema || typeof schema !== 'object') {
      return result;
    }
    
    // Validar campos requeridos
    if (schema.required && Array.isArray(schema.required)) {
      for (const field of schema.required) {
        if (!params.hasOwnProperty(field) || params[field] === null || params[field] === undefined) {
          result.errors.push(`Parámetro de ruta requerido faltante: ${field}`);
          result.isValid = false;
        }
      }
    }
    
    // Validar tipos de campos
    if (schema.types && typeof schema.types === 'object') {
      for (const [field, expectedType] of Object.entries(schema.types)) {
        if (params.hasOwnProperty(field)) {
          const value = params[field];
          switch (expectedType) {
            case 'string':
              if (typeof value !== 'string') {
                result.errors.push(`Parámetro de ruta ${field} debe ser una cadena`);
                result.isValid = false;
              }
              break;
            case 'number':
              if (typeof value !== 'number' || isNaN(value)) {
                result.errors.push(`Parámetro de ruta ${field} debe ser un número`);
                result.isValid = false;
              }
              break;
            case 'uuid':
              if (!ValidationUtils.isValidUUID(value)) {
                result.errors.push(`Parámetro de ruta ${field} debe ser un UUID válido`);
                result.isValid = false;
              }
              break;
            default:
              // Tipo personalizado, no validar
              break;
          }
        }
      }
    }
    
    return result;
  }

  /**
   * Valida los permisos de un usuario para una acción específica
   * @param {Object} user - Información del usuario
   * @param {string} action - Acción a validar
   * @param {Object} resource - Recurso sobre el que se realiza la acción
   * @returns {Object} Resultado de validación
   */
  static validateUserPermissions(user, action, resource) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!user || typeof user !== 'object') {
      result.errors.push('Usuario inválido: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    if (!action || typeof action !== 'string') {
      result.errors.push('Acción inválida: se requiere una cadena no vacía');
      result.isValid = false;
      return result;
    }
    
    // Validar rol del usuario
    if (!user.role || typeof user.role !== 'string') {
      result.errors.push('Rol de usuario inválido: se requiere una cadena no vacía');
      result.isValid = false;
      return result;
    }
    
    // Definir permisos por rol y acción
    const permissions = {
      admin: {
        'create-project': true,
        'read-project': true,
        'update-project': true,
        'delete-project': true,
        'execute-workflow': true,
        'read-workflow-status': true
      },
      user: {
        'create-project': true,
        'read-project': true,
        'update-project': true,
        'execute-workflow': true,
        'read-workflow-status': true
      },
      guest: {
        'read-project': true,
        'read-workflow-status': true
      }
    };
    
    // Verificar si el rol existe
    if (!permissions[user.role]) {
      result.errors.push(`Rol de usuario no reconocido: ${user.role}`);
      result.isValid = false;
      return result;
    }
    
    // Verificar si el usuario tiene permiso para la acción
    if (!permissions[user.role][action]) {
      result.errors.push(`Usuario con rol ${user.role} no tiene permiso para ${action}`);
      result.isValid = false;
      return result;
    }
    
    // Verificar permisos específicos del recurso si se proporciona
    if (resource && typeof resource === 'object') {
      // Verificar si el usuario es el propietario del recurso
      if (resource.owner_id && user.id !== resource.owner_id) {
        // Solo los administradores pueden acceder a recursos de otros usuarios
        if (user.role !== 'admin') {
          result.errors.push(`Usuario no tiene permiso para acceder a este recurso`);
          result.isValid = false;
        }
      }
    }
    
    return result;
  }

  /**
   * Valida una sesión de usuario
   * @param {Object} session - Información de la sesión
   * @returns {Object} Resultado de validación
   */
  static validateUserSession(session) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!session || typeof session !== 'object') {
      result.errors.push('Sesión inválida: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    // Validar ID de usuario
    if (!session.user_id || !ValidationUtils.isValidUUID(session.user_id)) {
      result.errors.push('ID de usuario inválido en la sesión');
      result.isValid = false;
    }
    
    // Validar timestamp de expiración
    if (!session.expires_at || typeof session.expires_at !== 'string') {
      result.errors.push('Timestamp de expiración inválido en la sesión');
      result.isValid = false;
    } else {
      const expiryDate = new Date(session.expires_at);
      const now = new Date();
      
      if (isNaN(expiryDate.getTime())) {
        result.errors.push('Timestamp de expiración inválido: formato de fecha no reconocido');
        result.isValid = false;
      } else if (expiryDate < now) {
        result.errors.push('Sesión expirada');
        result.isValid = false;
      }
    }
    
    // Validar token de sesión
    if (!session.token || typeof session.token !== 'string' || session.token.length < 32) {
      result.errors.push('Token de sesión inválido: debe ser una cadena de al menos 32 caracteres');
      result.isValid = false;
    }
    
    return result;
  }

  /**
   * Valida los límites de rate limiting
   * @param {Object} rateLimitInfo - Información de rate limiting
   * @param {Object} limits - Límites configurados
   * @returns {Object} Resultado de validación
   */
  static validateRateLimit(rateLimitInfo, limits) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!rateLimitInfo || typeof rateLimitInfo !== 'object') {
      result.errors.push('Información de rate limiting inválida: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    if (!limits || typeof limits !== 'object') {
      return result;
    }
    
    // Validar límite de solicitudes por ventana
    if (limits.requests && typeof limits.requests === 'number') {
      if (rateLimitInfo.requests_count > limits.requests) {
        result.errors.push(`Límite de solicitudes excedido: ${rateLimitInfo.requests_count}/${limits.requests}`);
        result.isValid = false;
      } else if (rateLimitInfo.requests_count > limits.requests * 0.8) {
        result.warnings.push(`Límite de solicitudes cercano al límite: ${rateLimitInfo.requests_count}/${limits.requests}`);
      }
    }
    
    // Validar límite de datos por ventana
    if (limits.data && typeof limits.data === 'number') {
      if (rateLimitInfo.data_count > limits.data) {
        result.errors.push(`Límite de datos excedido: ${rateLimitInfo.data_count}/${limits.data} bytes`);
        result.isValid = false;
      } else if (rateLimitInfo.data_count > limits.data * 0.8) {
        result.warnings.push(`Límite de datos cercano al límite: ${rateLimitInfo.data_count}/${limits.data} bytes`);
      }
    }
    
    return result;
  }

  /**
   * Valida los headers CORS de una solicitud
   * @param {Object} headers - Headers de la solicitud
   * @param {Array} allowedOrigins - Orígenes permitidos
   * @returns {Object} Resultado de validación
   */
  static validateCORSHeaders(headers, allowedOrigins) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!headers || typeof headers !== 'object') {
      result.errors.push('Headers inválidos: se requiere un objeto');
      result.isValid = false;
      return result;
    }
    
    if (!allowedOrigins || !Array.isArray(allowedOrigins)) {
      result.errors.push('Orígenes permitidos inválidos: se requiere un arreglo');
      result.isValid = false;
      return result;
    }
    
    // Validar origen
    if (headers.origin) {
      if (typeof headers.origin !== 'string') {
        result.errors.push('Origen inválido: debe ser una cadena');
        result.isValid = false;
      } else if (!allowedOrigins.includes(headers.origin) && !allowedOrigins.includes('*')) {
        result.errors.push(`Origen no permitido: ${headers.origin}`);
        result.isValid = false;
      }
    }
    
    // Validar métodos
    if (headers['access-control-request-method']) {
      const allowedMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'];
      if (typeof headers['access-control-request-method'] !== 'string') {
        result.errors.push('Método CORS inválido: debe ser una cadena');
        result.isValid = false;
      } else if (!allowedMethods.includes(headers['access-control-request-method'].toUpperCase())) {
        result.errors.push(`Método CORS no permitido: ${headers['access-control-request-method']}`);
        result.isValid = false;
      }
    }
    
    // Validar headers personalizados
    if (headers['access-control-request-headers']) {
      const allowedCustomHeaders = ['content-type', 'authorization', 'x-api-key'];
      const requestedHeaders = headers['access-control-request-headers'].split(',').map(h => h.trim().toLowerCase());
      
      for (const header of requestedHeaders) {
        if (!allowedCustomHeaders.includes(header)) {
          result.errors.push(`Header CORS no permitido: ${header}`);
          result.isValid = false;
        }
      }
    }
    
    return result;
  }
}

module.exports = APIValidationUtils;