// src/utils/validation-utils.js
// Utilidades de validación para el módulo SPM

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
   * Valida datos de proyecto
   * @param {Object} projectData - Datos del proyecto
   * @returns {Object} Resultado de validación
   */
  static validateProjectData(projectData) {
    const schema = {
      required: ['title'],
      types: {
        title: 'string',
        author: 'string',
        description: 'string'
      }
    };
    
    return this.validateObjectStructure(projectData, schema);
  }

  /**
   * Valida datos de entidad
   * @param {Object} entityData - Datos de la entidad
   * @returns {Object} Resultado de validación
   */
  static validateEntityData(entityData) {
    const schema = {
      required: ['project_id', 'name', 'entity_type'],
      types: {
        project_id: 'string',
        name: 'string',
        entity_type: 'string',
        description: 'string'
      }
    };
    
    return this.validateObjectStructure(entityData, schema);
  }

  /**
   * Valida datos de relación
   * @param {Object} relationshipData - Datos de la relación
   * @returns {Object} Resultado de validación
   */
  static validateRelationshipData(relationshipData) {
    const schema = {
      required: ['from_entity_id', 'to_entity_id', 'relation_type'],
      types: {
        from_entity_id: 'string',
        to_entity_id: 'string',
        relation_type: 'string',
        strength: 'number',
        description: 'string'
      }
    };
    
    return this.validateObjectStructure(relationshipData, schema);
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
    const requiredFields = ['project_id', 'media_type', 'file_path'];
    for (const field of requiredFields) {
      if (!mediaData.hasOwnProperty(field) || mediaData[field] === null || mediaData[field] === undefined) {
        result.errors.push(`Required field missing: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar ID de proyecto
    if (mediaData.project_id && !this.isValidUUID(mediaData.project_id)) {
      result.errors.push('Invalid project ID');
      result.isValid = false;
    }
    
    // Validar tipo de media
    if (mediaData.media_type && typeof mediaData.media_type === 'string') {
      const validMediaTypes = ['image', 'audio', 'video', 'document'];
      if (!validMediaTypes.includes(mediaData.media_type)) {
        result.warnings.push(`Media type "${mediaData.media_type}" is not recognized`);
      }
    }
    
    // Validar ruta de archivo
    if (mediaData.file_path && !this.isSafeFilePath(mediaData.file_path)) {
      result.errors.push('Unsafe file path');
      result.isValid = false;
    }
    
    // Validar tipo MIME si está presente
    if (mediaData.mime_type && !this.isValidMimeType(mediaData.mime_type)) {
      result.errors.push('Invalid MIME type');
      result.isValid = false;
    }
    
    // Validar tamaño si está presente
    if (mediaData.size_bytes !== undefined && !this.isNonNegativeNumber(mediaData.size_bytes)) {
      result.errors.push('Invalid file size');
      result.isValid = false;
    }
    
    return result;
  }

  /**
   * Valida parámetros de consultas de base de datos para prevenir inyección SQL
   * @param {*} value - Valor a validar
   * @returns {boolean} Indica si el valor es seguro para usar en consultas SQL
   */
  static isValidSQLParameter(value) {
    // Para valores primitivos, aceptamos números, strings, booleanos y null
    if (value === null || value === undefined) return true;
    if (typeof value === 'number') return !isNaN(value);
    if (typeof value === 'boolean') return true;
    if (typeof value === 'string') {
      // Prevenir caracteres peligrosos comunes en inyecciones SQL
      const dangerousPatterns = [
        ';', '--', '/*', '*/', 'xp_', 'sp_', 'exec', 'execute', 
        'drop', 'delete', 'update', 'insert', 'create', 'alter',
        'union', 'select', 'from', 'where', 'having', 'group by',
        'order by', 'limit', 'offset'
      ];
      
      const lowerValue = value.toLowerCase();
      return !dangerousPatterns.some(pattern => lowerValue.includes(pattern));
    }
    
    // Para objetos, solo aceptamos objetos planos simples
    if (typeof value === 'object' && !Array.isArray(value)) {
      return Object.values(value).every(v => this.isValidSQLParameter(v));
    }
    
    // Para arrays, validamos cada elemento
    if (Array.isArray(value)) {
      return value.every(v => this.isValidSQLParameter(v));
    }
    
    // Otros tipos no son seguros
    return false;
  }

  /**
   * Valida un nombre de tabla o columna para prevenir inyección SQL
   * @param {string} identifier - Nombre de tabla o columna
   * @returns {boolean} Indica si el identificador es seguro
   */
  static isValidSQLIdentifier(identifier) {
    if (!identifier || typeof identifier !== 'string') return false;
    
    // Solo permitir caracteres alfanuméricos y guiones bajos
    const identifierRegex = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
    return identifierRegex.test(identifier);
  }

  /**
   * Valida una cláusula ORDER BY para prevenir inyección SQL
   * @param {string} orderBy - Cláusula ORDER BY
   * @param {Array} allowedColumns - Columnas permitidas para ordenamiento
   * @returns {boolean} Indica si la cláusula ORDER BY es segura
   */
  static isValidSQLOrderBy(orderBy, allowedColumns = []) {
    if (!orderBy || typeof orderBy !== 'string') return false;
    
    // Dividir por comas para manejar múltiples columnas
    const columns = orderBy.split(',').map(col => col.trim());
    
    for (const column of columns) {
      // Separar nombre de columna y dirección (ASC/DESC)
      const parts = column.split(/\s+/);
      const columnName = parts[0];
      
      // Validar nombre de columna
      if (!this.isValidSQLIdentifier(columnName)) {
        return false;
      }
      
      // Si se proporcionan columnas permitidas, verificar que la columna esté en la lista
      if (allowedColumns.length > 0 && !allowedColumns.includes(columnName)) {
        return false;
      }
      
      // Validar dirección (si se especifica)
      if (parts.length > 1) {
        const direction = parts[1].toUpperCase();
        if (direction !== 'ASC' && direction !== 'DESC') {
          return false;
        }
      }
    }
    
    return true;
  }

  /**
   * Valida un valor de límite para consultas SQL
   * @param {*} limit - Valor de límite
   * @returns {boolean} Indica si el límite es válido
   */
  static isValidSQLLimit(limit) {
    // Aceptar números positivos o strings que representen números positivos
    if (typeof limit === 'number') {
      return Number.isInteger(limit) && limit > 0 && limit <= 1000; // Límite máximo razonable
    }
    
    if (typeof limit === 'string') {
      const num = parseInt(limit, 10);
      return !isNaN(num) && Number.isInteger(num) && num > 0 && num <= 1000;
    }
    
    return false;
  }

  /**
   * Valida un valor de offset para consultas SQL
   * @param {*} offset - Valor de offset
   * @returns {boolean} Indica si el offset es válido
   */
  static isValidSQLOffset(offset) {
    // Aceptar números no negativos o strings que representen números no negativos
    if (typeof offset === 'number') {
      return Number.isInteger(offset) && offset >= 0;
    }
    
    if (typeof offset === 'string') {
      const num = parseInt(offset, 10);
      return !isNaN(num) && Number.isInteger(num) && num >= 0;
    }
    
    return false;
  }
}

module.exports = ValidationUtils;