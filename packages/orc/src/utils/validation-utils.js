// src/utils/validation-utils.js
// Utilidades de validación compartidas para el módulo ORC y todos los módulos conectados

class ValidationUtils {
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
   * Valida si un valor es un array no vacío
   * @param {*} value - Valor a validar
   * @returns {boolean} Indica si es un array no vacío
   */
  static isNonEmptyArray(value) {
    return Array.isArray(value) && value.length > 0;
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
   * Valida si un string tiene una longitud dentro de un rango
   * @param {string} str - String a validar
   * @param {number} minLength - Longitud mínima
   * @param {number} maxLength - Longitud máxima
   * @returns {boolean} Indica si el string está dentro del rango
   */
  static isStringLengthValid(str, minLength, maxLength) {
    if (typeof str !== 'string') return false;
    const length = str.length;
    return length >= minLength && length <= maxLength;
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
    
    // Validar valores permitidos
    if (schema.allowedValues && typeof schema.allowedValues === 'object') {
      for (const [field, allowedValues] of Object.entries(schema.allowedValues)) {
        if (obj.hasOwnProperty(field) && Array.isArray(allowedValues)) {
          if (!allowedValues.includes(obj[field])) {
            result.warnings.push(`Field ${field} has value ${obj[field]} which is not in allowed values`);
          }
        }
      }
    }
    
    return result;
  }

  /**
   * Valida una ruta de archivo para seguridad
   * @param {string} filePath - Ruta a validar
   * @returns {boolean} Indica si la ruta es segura
   */
  static isSafeFilePath(filePath) {
    if (!filePath || typeof filePath !== 'string') return false;
    
    // Verificar que la ruta no contenga secuencias peligrosas
    const dangerousPatterns = ['..', '~', '*', '?', '[', ']'];
    return !dangerousPatterns.some(pattern => filePath.includes(pattern));
  }

  /**
   * Valida un tipo MIME
   * @param {string} mimeType - Tipo MIME a validar
   * @returns {boolean} Indica si el tipo MIME es válido
   */
  static isValidMimeType(mimeType) {
    if (!mimeType || typeof mimeType !== 'string') return false;
    
    // Expresión regular para tipos MIME
    const mimeRegex = /^[a-z]+\/[a-z0-9._+-]+$/i;
    return mimeRegex.test(mimeType);
  }

  /**
   * Valida datos de edición multimedia
   * @param {Object} editData - Datos de edición
   * @param {string} type - Tipo de edición
   * @returns {Object} Resultado de validación
   */
  static validateEditData(editData, type) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!editData || typeof editData !== 'object') {
      result.errors.push('Edit data is not valid');
      result.isValid = false;
      return result;
    }
    
    if (!type || typeof type !== 'string') {
      result.errors.push('Edit type is not valid');
      result.isValid = false;
      return result;
    }
    
    switch (type.toLowerCase()) {
      case 'video':
        if (!editData.videoId || !this.isValidUUID(editData.videoId)) {
          result.errors.push('Invalid video ID');
          result.isValid = false;
        }
        if (editData.startTime === undefined || !this.isNonNegativeNumber(editData.startTime)) {
          result.errors.push('Invalid start time');
          result.isValid = false;
        }
        if (editData.endTime === undefined || !this.isNonNegativeNumber(editData.endTime)) {
          result.errors.push('Invalid end time');
          result.isValid = false;
        }
        if (editData.startTime >= editData.endTime) {
          result.errors.push('Start time must be less than end time');
          result.isValid = false;
        }
        break;
        
      case 'audio':
        if (!editData.audioId || !this.isValidUUID(editData.audioId)) {
          result.errors.push('Invalid audio ID');
          result.isValid = false;
        }
        if (editData.startTime === undefined || !this.isNonNegativeNumber(editData.startTime)) {
          result.errors.push('Invalid start time');
          result.isValid = false;
        }
        if (editData.endTime === undefined || !this.isNonNegativeNumber(editData.endTime)) {
          result.errors.push('Invalid end time');
          result.isValid = false;
        }
        if (editData.startTime >= editData.endTime) {
          result.errors.push('Start time must be less than end time');
          result.isValid = false;
        }
        break;
        
      case 'image':
        if (!editData.imageId || !this.isValidUUID(editData.imageId)) {
          result.errors.push('Invalid image ID');
          result.isValid = false;
        }
        if (!editData.width || !this.isPositiveNumber(editData.width)) {
          result.errors.push('Invalid width');
          result.isValid = false;
        }
        if (!editData.height || !this.isPositiveNumber(editData.height)) {
          result.errors.push('Invalid height');
          result.isValid = false;
        }
        break;
        
      case 'metadata':
        if (!editData.metadata || typeof editData.metadata !== 'object') {
          result.errors.push('Invalid metadata');
          result.isValid = false;
        }
        break;
        
      default:
        result.errors.push(`Unsupported edit type: ${type}`);
        result.isValid = false;
        break;
    }
    
    return result;
  }

  /**
   * Valida datos de proyecto
   * @param {Object} projectData - Datos del proyecto
   * @returns {Object} Resultado de validación
   */
  static validateProjectData(projectData) {
    const schema = {
      required: ['name'],
      types: {
        name: 'string',
        description: 'string',
        author: 'string'
      }
    };
    
    return this.validateObjectStructure(projectData, schema);
  }

  /**
   * Valida datos de contenido textual
   * @param {Object} contentData - Datos del contenido
   * @returns {Object} Resultado de validación
   */
  static validateTextContentData(contentData) {
    const schema = {
      required: ['projectId', 'content'],
      types: {
        projectId: 'string',
        content: 'string',
        title: 'string',
        tags: 'array'
      }
    };
    
    return this.validateObjectStructure(contentData, schema);
  }

  /**
   * Valida datos de archivo multimedia
   * @param {Object} fileData - Datos del archivo
   * @returns {Object} Resultado de validación
   */
  static validateFileData(fileData) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!fileData || typeof fileData !== 'object') {
      result.errors.push('File data is not valid');
      result.isValid = false;
      return result;
    }
    
    // Validar nombre de archivo
    if (!fileData.file_name || !this.isNonEmptyString(fileData.file_name)) {
      result.errors.push('Invalid file name');
      result.isValid = false;
    }
    
    // Validar tipo MIME si está presente
    if (fileData.mime_type && !this.isValidMimeType(fileData.mime_type)) {
      result.errors.push('Invalid MIME type');
      result.isValid = false;
    }
    
    // Validar tamaño si está presente
    if (fileData.size_bytes !== undefined && !this.isNonNegativeNumber(fileData.size_bytes)) {
      result.errors.push('Invalid file size');
      result.isValid = false;
    }
    
    // Validar ruta si está presente
    if (fileData.file_path && !this.isSafeFilePath(fileData.file_path)) {
      result.errors.push('Unsafe file path');
      result.isValid = false;
    }
    
    return result;
  }
}

module.exports = ValidationUtils;