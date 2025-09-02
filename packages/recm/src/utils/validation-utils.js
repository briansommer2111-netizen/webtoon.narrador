// src/utils/validation-utils.js
// Utilidades de validación para el módulo RECM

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
   * Valida coordenadas para recorte de imagen
   * @param {Object} coordinates - Coordenadas {x, y, width, height}
   * @returns {Object} Resultado de validación
   */
  static validateImageCropCoordinates(coordinates) {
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
   * Valida parámetros para redimensionamiento de imagen
   * @param {number} width - Ancho
   * @param {number} height - Alto
   * @param {Object} options - Opciones adicionales
   * @returns {Object} Resultado de validación
   */
  static validateImageResizeParams(width, height, options = {}) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Validar ancho
    if (width !== undefined) {
      if (typeof width !== 'number' || isNaN(width) || width <= 0) {
        result.errors.push('Width must be a positive number');
        result.isValid = false;
      }
    }
    
    // Validar alto
    if (height !== undefined) {
      if (typeof height !== 'number' || isNaN(height) || height <= 0) {
        result.errors.push('Height must be a positive number');
        result.isValid = false;
      }
    }
    
    // Validar que al menos uno de los dos esté presente
    if (width === undefined && height === undefined) {
      result.errors.push('Either width or height must be specified');
      result.isValid = false;
    }
    
    // Validar opciones si están presentes
    if (options && typeof options === 'object') {
      // Validar fit si está presente
      if (options.fit !== undefined) {
        const validFitValues = ['cover', 'contain', 'fill', 'inside', 'outside'];
        if (typeof options.fit !== 'string' || !validFitValues.includes(options.fit)) {
          result.errors.push(`Fit must be one of: ${validFitValues.join(', ')}`);
          result.isValid = false;
        }
      }
    }
    
    return result;
  }

  /**
   * Valida parámetros para edición de audio
   * @param {Object} editParams - Parámetros de edición
   * @returns {Object} Resultado de validación
   */
  static validateAudioEditParams(editParams) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!editParams || typeof editParams !== 'object') {
      result.errors.push('Edit parameters must be an object');
      result.isValid = false;
      return result;
    }
    
    // Validar campos requeridos
    const requiredFields = ['startTime', 'endTime'];
    for (const field of requiredFields) {
      if (!editParams.hasOwnProperty(field) || editParams[field] === null || editParams[field] === undefined) {
        result.errors.push(`Required field missing: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar que startTime y endTime sean números no negativos
    if (editParams.startTime !== undefined) {
      if (typeof editParams.startTime !== 'number' || isNaN(editParams.startTime) || editParams.startTime < 0) {
        result.errors.push('Start time must be a non-negative number');
        result.isValid = false;
      }
    }
    
    if (editParams.endTime !== undefined) {
      if (typeof editParams.endTime !== 'number' || isNaN(editParams.endTime) || editParams.endTime < 0) {
        result.errors.push('End time must be a non-negative number');
        result.isValid = false;
      }
    }
    
    // Validar que startTime sea menor que endTime
    if (editParams.startTime !== undefined && editParams.endTime !== undefined) {
      if (editParams.startTime >= editParams.endTime) {
        result.errors.push('Start time must be less than end time');
        result.isValid = false;
      }
    }
    
    return result;
  }

  /**
   * Valida parámetros para edición de video
   * @param {Object} editParams - Parámetros de edición
   * @returns {Object} Resultado de validación
   */
  static validateVideoEditParams(editParams) {
    return this.validateAudioEditParams(editParams); // Mismo formato que audio
  }

  /**
   * Valida metadatos para actualización
   * @param {Object} metadata - Metadatos
   * @returns {Object} Resultado de validación
   */
  static validateMetadata(metadata) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!metadata || typeof metadata !== 'object') {
      result.errors.push('Metadata must be an object');
      result.isValid = false;
      return result;
    }
    
    // Validar que no esté vacío
    if (Object.keys(metadata).length === 0) {
      result.errors.push('Metadata cannot be empty');
      result.isValid = false;
    }
    
    return result;
  }

  /**
   * Valida parámetros para reorganización de escenas
   * @param {Array} sceneOrder - Nuevo orden de escenas
   * @returns {Object} Resultado de validación
   */
  static validateSceneReorder(sceneOrder) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!Array.isArray(sceneOrder)) {
      result.errors.push('Scene order must be an array');
      result.isValid = false;
      return result;
    }
    
    // Validar que cada elemento sea un UUID válido
    for (let i = 0; i < sceneOrder.length; i++) {
      const sceneId = sceneOrder[i];
      if (!this.isValidUUID(sceneId)) {
        result.errors.push(`Invalid scene ID at index ${i}: ${sceneId}`);
        result.isValid = false;
      }
    }
    
    return result;
  }

  /**
   * Valida parámetros para actualización de duración
   * @param {number} duration - Duración en segundos
   * @returns {Object} Resultado de validación
   */
  static validateDuration(duration) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (typeof duration !== 'number' || isNaN(duration) || duration < 0) {
      result.errors.push('Duration must be a non-negative number');
      result.isValid = false;
    }
    
    return result;
  }
}

module.exports = ValidationUtils;