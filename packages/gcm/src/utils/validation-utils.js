// src/utils/validation-utils.js
// Utilidades de validación para el módulo GCM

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
            case 'buffer':
              if (!Buffer.isBuffer(value)) {
                result.errors.push(`Field ${field} should be a Buffer`);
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
        characters: 'array'
      }
    };
    
    return this.validateObjectStructure(sceneData, schema);
  }

  /**
   * Valida datos de personaje
   * @param {Object} characterData - Datos del personaje
   * @returns {Object} Resultado de validación
   */
  static validateCharacterData(characterData) {
    const schema = {
      required: ['id', 'name'],
      types: {
        id: 'string',
        name: 'string',
        description: 'string',
        attributes: 'object'
      }
    };
    
    return this.validateObjectStructure(characterData, schema);
  }

  /**
   * Valida datos de contenido multimedia
   * @param {Object} mediaData - Datos del contenido multimedia
   * @returns {Object} Resultado de validación
   */
  static validateMediaData(mediaData) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!mediaData || typeof mediaData !== 'object') {
      result.errors.push('Media data is not valid');
      result.isValid = false;
      return result;
    }
    
    // Validar campos requeridos
    const requiredFields = ['project_id', 'scene_id', 'file_name'];
    for (const field of requiredFields) {
      if (!mediaData.hasOwnProperty(field) || mediaData[field] === null || mediaData[field] === undefined) {
        result.errors.push(`Required field missing: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar IDs
    if (mediaData.project_id && !this.isValidUUID(mediaData.project_id)) {
      result.errors.push('Invalid project ID');
      result.isValid = false;
    }
    
    if (mediaData.scene_id && !this.isValidUUID(mediaData.scene_id)) {
      result.errors.push('Invalid scene ID');
      result.isValid = false;
    }
    
    // Validar nombre de archivo
    if (mediaData.file_name && !this.isSafeFilePath(mediaData.file_name)) {
      result.errors.push('Unsafe file name');
      result.isValid = false;
    }
    
    // Validar tipo MIME si está presente
    if (mediaData.mime_type && !this.isValidMimeType(mediaData.mime_type)) {
      result.errors.push('Invalid MIME type');
      result.isValid = false;
    }
    
    // Validar tamaño de archivo si está presente
    if (mediaData.size_bytes !== undefined) {
      if (typeof mediaData.size_bytes !== 'number' || mediaData.size_bytes < 0) {
        result.errors.push('Invalid file size');
        result.isValid = false;
      } else if (mediaData.size_bytes > 100 * 1024 * 1024) { // 100MB máximo
        result.errors.push('File size exceeds maximum allowed size of 100MB');
        result.isValid = false;
      }
    }
    
    return result;
  }

  /**
   * Valida datos de carga de archivo
   * @param {Object} uploadData - Datos de la carga
   * @returns {Object} Resultado de validación
   */
  static validateFileUpload(uploadData) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!uploadData || typeof uploadData !== 'object') {
      result.errors.push('Upload data is not valid');
      result.isValid = false;
      return result;
    }
    
    // Validar campos requeridos
    const requiredFields = ['fileBuffer', 'sceneId', 'contentType'];
    for (const field of requiredFields) {
      if (!uploadData.hasOwnProperty(field) || uploadData[field] === null || uploadData[field] === undefined) {
        result.errors.push(`Required field missing: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar buffer de archivo
    if (uploadData.fileBuffer && !Buffer.isBuffer(uploadData.fileBuffer)) {
      result.errors.push('File buffer is not valid');
      result.isValid = false;
    }
    
    // Validar ID de escena
    if (uploadData.sceneId && !this.isValidUUID(uploadData.sceneId)) {
      result.errors.push('Invalid scene ID');
      result.isValid = false;
    }
    
    // Validar tipo de contenido
    if (uploadData.contentType && typeof uploadData.contentType !== 'string') {
      result.errors.push('Content type must be a string');
      result.isValid = false;
    }
    
    // Validar tamaño de archivo
    if (uploadData.fileBuffer && Buffer.isBuffer(uploadData.fileBuffer)) {
      const fileSize = uploadData.fileBuffer.length;
      if (fileSize > 100 * 1024 * 1024) { // 100MB máximo
        result.errors.push('File size exceeds maximum allowed size of 100MB');
        result.isValid = false;
      }
    }
    
    return result;
  }

  /**
   * Valida datos de solicitud automática
   * @param {Object} requestData - Datos de la solicitud
   * @returns {Object} Resultado de validación
   */
  static validateAutomaticRequest(requestData) {
    const schema = {
      required: ['scene_id', 'type'],
      types: {
        scene_id: 'string',
        type: 'string',
        priority: 'number'
      },
      allowedValues: {
        type: ['tts', 'image', 'video', 'audio']
      }
    };
    
    return this.validateObjectStructure(requestData, schema);
  }
}

module.exports = ValidationUtils;