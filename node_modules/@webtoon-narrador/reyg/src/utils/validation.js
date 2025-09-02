// src/utils/validation.js
// Utilidades de validación para el módulo REyG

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
   * Valida la estructura de una entidad
   * @param {Object} entity - Entidad a validar
   * @returns {Object} Resultado de validación
   */
  static validateEntityStructure(entity) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Validar campos requeridos
    const requiredFields = ['id', 'name', 'type'];
    if (!this.validateRequiredFields(entity, requiredFields)) {
      result.errors.push('Entity missing required fields: ' + requiredFields.join(', '));
      result.isValid = false;
    }
    
    // Validar ID
    if (entity.id && !this.isValidUUID(entity.id)) {
      result.warnings.push('Entity ID is not a valid UUID');
    }
    
    // Validar nombre
    if (entity.name && typeof entity.name !== 'string') {
      result.errors.push('Entity name must be a string');
      result.isValid = false;
    }
    
    // Validar tipo
    const validTypes = ['character', 'location', 'object', 'concept', 'scene'];
    if (entity.type && !validTypes.includes(entity.type)) {
      result.warnings.push(`Entity type "${entity.type}" is not recognized`);
    }
    
    // Validar confianza si existe
    if (entity.confidence !== undefined) {
      if (typeof entity.confidence !== 'number' || entity.confidence < 0 || entity.confidence > 1) {
        result.errors.push('Entity confidence must be a number between 0 and 1');
        result.isValid = false;
      }
    }
    
    return result;
  }

  /**
   * Valida la estructura de una escena
   * @param {Object} scene - Escena a validar
   * @returns {Object} Resultado de validación
   */
  static validateSceneStructure(scene) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Validar campos requeridos
    const requiredFields = ['id', 'number', 'content', 'start', 'end'];
    if (!this.validateRequiredFields(scene, requiredFields)) {
      result.errors.push('Scene missing required fields: ' + requiredFields.join(', '));
      result.isValid = false;
    }
    
    // Validar ID
    if (scene.id && !this.isValidUUID(scene.id)) {
      result.warnings.push('Scene ID is not a valid UUID');
    }
    
    // Validar número
    if (scene.number !== undefined && (!Number.isInteger(scene.number) || scene.number < 1)) {
      result.errors.push('Scene number must be a positive integer');
      result.isValid = false;
    }
    
    // Validar posición
    if (scene.start !== undefined && scene.end !== undefined) {
      if (typeof scene.start !== 'number' || typeof scene.end !== 'number') {
        result.errors.push('Scene start and end must be numbers');
        result.isValid = false;
      } else if (scene.start < 0 || scene.end < 0) {
        result.errors.push('Scene start and end must be non-negative');
        result.isValid = false;
      } else if (scene.start >= scene.end) {
        result.errors.push('Scene start must be less than end');
        result.isValid = false;
      }
    }
    
    // Validar contenido
    if (scene.content && typeof scene.content !== 'string') {
      result.errors.push('Scene content must be a string');
      result.isValid = false;
    }
    
    return result;
  }

  /**
   * Valida la estructura de resultados
   * @param {Object} results - Resultados a validar
   * @returns {Object} Resultado de validación
   */
  static validateResultsStructure(results) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (!results || typeof results !== 'object') {
      result.errors.push('Results must be an object');
      result.isValid = false;
      return result;
    }
    
    // Validar entidades
    if (results.entities !== undefined) {
      if (!Array.isArray(results.entities)) {
        result.errors.push('Results entities must be an array');
        result.isValid = false;
      } else {
        results.entities.forEach((entity, index) => {
          const entityValidation = this.validateEntityStructure(entity);
          if (!entityValidation.isValid) {
            result.errors.push(`Entity[${index}] validation failed: ${entityValidation.errors.join(', ')}`);
            result.isValid = false;
          }
        });
      }
    }
    
    // Validar escenas
    if (results.scenes !== undefined) {
      if (!Array.isArray(results.scenes)) {
        result.errors.push('Results scenes must be an array');
        result.isValid = false;
      } else {
        results.scenes.forEach((scene, index) => {
          const sceneValidation = this.validateSceneStructure(scene);
          if (!sceneValidation.isValid) {
            result.errors.push(`Scene[${index}] validation failed: ${sceneValidation.errors.join(', ')}`);
            result.isValid = false;
          }
        });
      }
    }
    
    return result;
  }

  /**
   * Combina múltiples resultados de validación
   * @param {Array} validations - Array de resultados de validación
   * @returns {Object} Resultado de validación combinado
   */
  static combineValidations(validations) {
    const combined = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    validations.forEach(validation => {
      if (validation && typeof validation === 'object') {
        if (!validation.isValid) {
          combined.isValid = false;
        }
        
        if (validation.errors && Array.isArray(validation.errors)) {
          combined.errors.push(...validation.errors);
        }
        
        if (validation.warnings && Array.isArray(validation.warnings)) {
          combined.warnings.push(...validation.warnings);
        }
      }
    });
    
    return combined;
  }

  /**
   * Crea un informe de validación formateado
   * @param {Object} validation - Resultado de validación
   * @returns {string} Informe formateado
   */
  static createValidationReport(validation) {
    if (!validation || typeof validation !== 'object') {
      return 'Invalid validation object';
    }
    
    let report = '=== VALIDATION REPORT ===\n';
    report += `Status: ${validation.isValid ? 'PASSED' : 'FAILED'}\n`;
    
    if (validation.errors && validation.errors.length > 0) {
      report += '\nErrors:\n';
      validation.errors.forEach((error, index) => {
        report += `  ${index + 1}. ${error}\n`;
      });
    }
    
    if (validation.warnings && validation.warnings.length > 0) {
      report += '\nWarnings:\n';
      validation.warnings.forEach((warning, index) => {
        report += `  ${index + 1}. ${warning}\n`;
      });
    }
    
    return report;
  }
}

module.exports = { ValidationUtils };