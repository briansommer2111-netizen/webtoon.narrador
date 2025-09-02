// src/utils/validation-utils.js
// Utilidades de validación para el módulo TSPM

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
    const schema = {
      required: ['project_id', 'media_type', 'file_path'],
      types: {
        project_id: 'string',
        entity_id: 'string',
        scene_id: 'string',
        media_type: 'string',
        file_path: 'string',
        file_name: 'string',
        mime_type: 'string',
        size_bytes: 'number',
        duration_seconds: 'number',
        metadata: 'object'
      }
    };
    
    return this.validateObjectStructure(mediaData, schema);
  }
}

module.exports = ValidationUtils;