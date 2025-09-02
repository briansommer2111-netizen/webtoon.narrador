// src/utils/validation-utils.js
// Utilidades de validación para el módulo EMV

class ValidationUtils {
  /**
   * Valida si un string es un UUID válido
   * @param {string} str - String a validar
   * @returns {boolean} Indica si es un UUID válido
   */
  static isValidUUID(str) {
    if (!str || typeof str !== 'string') return false;
    
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(str);
  }

  /**
   * Valida si un valor es un número positivo
   * @param {*} value - Valor a validar
   * @returns {boolean} Indica si es un número positivo
   */
  static isPositiveNumber(value) {
    return typeof value === 'number' && !isNaN(value) && value > 0;
  }

  /**
   * Valida si un valor es un número no negativo
   * @param {*} value - Valor a validar
   * @returns {boolean} Indica si es un número no negativo
   */
  static isNonNegativeNumber(value) {
    return typeof value === 'number' && !isNaN(value) && value >= 0;
  }

  /**
   * Valida si un string no está vacío
   * @param {*} value - Valor a validar
   * @returns {boolean} Indica si es un string no vacío
   */
  static isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  /**
   * Valida si un objeto tiene todas las propiedades requeridas
   * @param {Object} obj - Objeto a validar
   * @param {Array} requiredFields - Campos requeridos
   * @returns {boolean} Indica si el objeto es válido
   */
  static validateRequiredFields(obj, requiredFields) {
    if (!obj || typeof obj !== 'object') return false;
    if (!requiredFields || !Array.isArray(requiredFields)) return true;
    
    for (const field of requiredFields) {
      if (!obj.hasOwnProperty(field) || obj[field] === null || obj[field] === undefined) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Valida si un objeto tiene una estructura válida
   * @param {Object} obj - Objeto a validar
   * @param {Object} schema - Esquema de validación
   * @returns {Object} Resultado de validación
   */
  static validateObjectStructure(obj, schema) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!obj || typeof obj !== 'object') {
      result.errors.push('Object is not valid');
      result.isValid = false;
      return result;
    }
    
    if (!schema || typeof schema !== 'object') {
      return result;
    }
    
    // Validar campos requeridos
    if (schema.required && Array.isArray(schema.required)) {
      for (const field of schema.required) {
        if (!obj.hasOwnProperty(field) || obj[field] === null || obj[field] === undefined) {
          result.errors.push(`Required field missing: ${field}`);
          result.isValid = false;
        }
      }
    }
    
    // Validar tipos de campos
    if (schema.types && typeof schema.types === 'object') {
      for (const [field, expectedType] of Object.entries(schema.types)) {
        if (obj.hasOwnProperty(field)) {
          const value = obj[field];
          switch (expectedType) {
            case 'string':
              if (typeof value !== 'string') {
                result.errors.push(`Field ${field} should be a string`);
                result.isValid = false;
              }
              break;
            case 'number':
              if (typeof value !== 'number' || isNaN(value)) {
                result.errors.push(`Field ${field} should be a number`);
                result.isValid = false;
              }
              break;
            case 'boolean':
              if (typeof value !== 'boolean') {
                result.errors.push(`Field ${field} should be a boolean`);
                result.isValid = false;
              }
              break;
            case 'array':
              if (!Array.isArray(value)) {
                result.errors.push(`Field ${field} should be an array`);
                result.isValid = false;
              }
              break;
            case 'object':
              if (value !== null && typeof value !== 'object') {
                result.errors.push(`Field ${field} should be an object`);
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
   * Valida datos de escena
   * @param {Object} sceneData - Datos de la escena
   * @returns {Object} Resultado de validación
   */
  static validateSceneData(sceneData) {
    const schema = {
      required: ['id', 'project_id'],
      types: {
        id: 'string',
        project_id: 'string',
        title: 'string',
        content: 'string',
        metadata: 'object'
      }
    };
    
    return this.validateObjectStructure(sceneData, schema);
  }

  /**
   * Valida coordenadas para recorte
   * @param {Object} coordinates - Coordenadas {x, y, width, height}
   * @returns {Object} Resultado de validación
   */
  static validateCropCoordinates(coordinates) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!coordinates || typeof coordinates !== 'object') {
      result.errors.push('Coordinates must be an object');
      result.isValid = false;
      return result;
    }
    
    // Validar campos requeridos
    const requiredFields = ['x', 'y', 'width', 'height'];
    for (const field of requiredFields) {
      if (!coordinates.hasOwnProperty(field) || coordinates[field] === null || coordinates[field] === undefined) {
        result.errors.push(`Required field missing: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar que sean números no negativos
    const numericFields = ['x', 'y', 'width', 'height'];
    for (const field of numericFields) {
      if (coordinates.hasOwnProperty(field)) {
        if (typeof coordinates[field] !== 'number' || isNaN(coordinates[field])) {
          result.errors.push(`Field ${field} should be a number`);
          result.isValid = false;
        } else if (coordinates[field] < 0) {
          result.errors.push(`Field ${field} should be non-negative`);
          result.isValid = false;
        }
      }
    }
    
    return result;
  }

  /**
   * Valida opciones de redimensionamiento
   * @param {Object} options - Opciones de redimensionamiento
   * @returns {Object} Resultado de validación
   */
  static validateResizeOptions(options) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!options || typeof options !== 'object') {
      result.errors.push('Resize options must be an object');
      result.isValid = false;
      return result;
    }
    
    // Validar ancho y alto
    if (options.width !== undefined) {
      if (typeof options.width !== 'number' || isNaN(options.width) || options.width <= 0) {
        result.errors.push('Width must be a positive number');
        result.isValid = false;
      }
    }
    
    if (options.height !== undefined) {
      if (typeof options.height !== 'number' || isNaN(options.height) || options.height <= 0) {
        result.errors.push('Height must be a positive number');
        result.isValid = false;
      }
    }
    
    // Validar que al menos uno de los dos esté presente
    if (options.width === undefined && options.height === undefined) {
      result.errors.push('Either width or height must be specified');
      result.isValid = false;
    }
    
    return result;
  }

  /**
   * Valida datos de video
   * @param {Object} videoData - Datos del video
   * @returns {Object} Resultado de validación
   */
  static validateVideoData(videoData) {
    const schema = {
      required: ['scene_id', 'project_id'],
      types: {
        scene_id: 'string',
        project_id: 'string',
        duration: 'number',
        resolution: 'string'
      }
    };
    
    return this.validateObjectStructure(videoData, schema);
  }

  /**
   * Valida una lista de IDs de escenas
   * @param {Array} sceneIds - Lista de IDs de escenas
   * @returns {Object} Resultado de validación
   */
  static validateSceneIds(sceneIds) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!Array.isArray(sceneIds)) {
      result.errors.push('Scene IDs must be an array');
      result.isValid = false;
      return result;
    }
    
    if (sceneIds.length === 0) {
      result.errors.push('Scene IDs array cannot be empty');
      result.isValid = false;
      return result;
    }
    
    // Validar que cada ID sea un UUID válido
    for (let i = 0; i < sceneIds.length; i++) {
      const sceneId = sceneIds[i];
      if (!this.isValidUUID(sceneId)) {
        result.errors.push(`Invalid scene ID at index ${i}: ${sceneId}`);
        result.isValid = false;
      }
    }
    
    return result;
  }
}

module.exports = ValidationUtils;