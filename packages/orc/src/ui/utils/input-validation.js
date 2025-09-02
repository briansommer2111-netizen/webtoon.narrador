// src/ui/utils/input-validation.js
// Utilidades de validación de entrada para componentes UI

/**
 * Escapa caracteres HTML peligrosos para prevenir XSS
 * @param {string} str - String a escapar
 * @returns {string} String escapado
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Valida y sanitiza entrada de texto
 * @param {string} input - Texto de entrada
 * @param {Object} options - Opciones de validación
 * @returns {Object} Resultado de validación
 */
function validateTextInput(input, options = {}) {
  const result = {
    isValid: true,
    sanitized: input,
    errors: []
  };
  
  // Verificar tipo
  if (typeof input !== 'string') {
    result.isValid = false;
    result.errors.push('Input must be a string');
    return result;
  }
  
  // Escapar HTML para prevenir XSS
  result.sanitized = escapeHtml(input);
  
  // Verificar longitud
  const maxLength = options.maxLength || 10000;
  const minLength = options.minLength || 0;
  
  if (input.length > maxLength) {
    result.isValid = false;
    result.errors.push(`Input exceeds maximum length of ${maxLength} characters`);
  }
  
  if (input.length < minLength) {
    result.isValid = false;
    result.errors.push(`Input must be at least ${minLength} characters`);
  }
  
  // Verificar caracteres peligrosos si se especifica
  if (options.allowSpecialChars === false) {
    const dangerousChars = /[^a-zA-Z0-9\s\u00C0-\u017F.,!?;:()\-]/;
    if (dangerousChars.test(input)) {
      result.isValid = false;
      result.errors.push('Input contains invalid characters');
    }
  }
  
  return result;
}

/**
 * Valida nombre de proyecto
 * @param {string} name - Nombre del proyecto
 * @returns {Object} Resultado de validación
 */
function validateProjectName(name) {
  return validateTextInput(name, {
    minLength: 1,
    maxLength: 100,
    allowSpecialChars: false
  });
}

/**
 * Valida descripción de proyecto
 * @param {string} description - Descripción del proyecto
 * @returns {Object} Resultado de validación
 */
function validateProjectDescription(description) {
  return validateTextInput(description, {
    maxLength: 1000,
    allowSpecialChars: true
  });
}

/**
 * Valida mensajes de chat
 * @param {string} message - Mensaje de chat
 * @returns {Object} Resultado de validación
 */
function validateChatMessage(message) {
  return validateTextInput(message, {
    minLength: 1,
    maxLength: 2000,
    allowSpecialChars: true
  });
}

/**
 * Valida entrada de texto largo (para editor de texto)
 * @param {string} text - Texto largo
 * @returns {Object} Resultado de validación
 */
function validateLongText(text) {
  return validateTextInput(text, {
    maxLength: 1000000, // 1MB de texto
    allowSpecialChars: true
  });
}

/**
 * Valida ID de proyecto
 * @param {string} id - ID del proyecto
 * @returns {Object} Resultado de validación
 */
function validateProjectId(id) {
  const result = {
    isValid: true,
    sanitized: id,
    errors: []
  };
  
  if (typeof id !== 'string') {
    result.isValid = false;
    result.errors.push('Project ID must be a string');
    return result;
  }
  
  // Validar formato UUID
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    result.isValid = false;
    result.errors.push('Invalid project ID format');
  }
  
  return result;
}

export {
  escapeHtml,
  validateTextInput,
  validateProjectName,
  validateProjectDescription,
  validateChatMessage,
  validateLongText,
  validateProjectId
};