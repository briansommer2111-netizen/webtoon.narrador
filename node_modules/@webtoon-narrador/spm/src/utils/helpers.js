// src/utils/helpers.js
// Utilidades auxiliares para el módulo SPM

const crypto = require('crypto');
const path = require('path');

/**
 * Genera un ID único
 * @returns {string} ID único generado
 */
function generateUniqueId() {
  return crypto.randomUUID();
}

/**
 * Valida si un objeto tiene todas las propiedades requeridas
 * @param {Object} obj - Objeto a validar
 * @param {Array} requiredFields - Campos requeridos
 * @returns {boolean} Indica si el objeto es válido
 */
function validateRequiredFields(obj, requiredFields) {
  for (const field of requiredFields) {
    if (!obj.hasOwnProperty(field) || obj[field] === null || obj[field] === undefined) {
      return false;
    }
  }
  return true;
}

/**
 * Convierte un objeto a una cadena JSON formateada
 * @param {Object} obj - Objeto a convertir
 * @returns {string} Cadena JSON formateada
 */
function toJsonString(obj) {
  return JSON.stringify(obj, null, 2);
}

/**
 * Clona un objeto profundamente
 * @param {Object} obj - Objeto a clonar
 * @returns {Object} Clon del objeto
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item));
  }
  
  if (obj instanceof Object) {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  
  return obj;
}

/**
 * Combina dos objetos recursivamente
 * @param {Object} target - Objeto objetivo
 * @param {Object} source - Objeto fuente
 * @returns {Object} Objeto combinado
 */
function deepMerge(target, source) {
  const output = { ...target };
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[key] });
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        Object.assign(output, { [key]: source[key] });
      }
    });
  }
  
  return output;
}

/**
 * Verifica si un valor es un objeto
 * @param {*} value - Valor a verificar
 * @returns {boolean} Indica si el valor es un objeto
 */
function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Convierte bytes a un formato legible
 * @param {number} bytes - Número de bytes
 * @returns {string} Formato legible
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Obtiene la extensión de un archivo
 * @param {string} filename - Nombre del archivo
 * @returns {string} Extensión del archivo
 */
function getFileExtension(filename) {
  return path.extname(filename).toLowerCase().substring(1);
}

/**
 * Genera un slug a partir de una cadena
 * @param {string} str - Cadena de entrada
 * @returns {string} Slug generado
 */
function generateSlug(str) {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Verifica si una cadena es un UUID válido
 * @param {string} str - Cadena a verificar
 * @returns {boolean} Indica si es un UUID válido
 */
function isValidUUID(str) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

/**
 * Convierte una fecha a formato ISO sin milisegundos
 * @param {Date} date - Fecha a convertir
 * @returns {string} Fecha en formato ISO
 */
function toISODateString(date) {
  return date.toISOString().split('.')[0] + 'Z';
}

/**
 * Calcula la diferencia en días entre dos fechas
 * @param {Date} date1 - Primera fecha
 * @param {Date} date2 - Segunda fecha
 * @returns {number} Diferencia en días
 */
function dateDiffInDays(date1, date2) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
  
  return Math.floor((utc2 - utc1) / msPerDay);
}

module.exports = {
  generateUniqueId,
  validateRequiredFields,
  toJsonString,
  deepClone,
  deepMerge,
  isObject,
  formatBytes,
  getFileExtension,
  generateSlug,
  isValidUUID,
  toISODateString,
  dateDiffInDays
};