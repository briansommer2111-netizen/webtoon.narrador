// src/utils/formatting.js
// Utilidades de formateo para el módulo REyG

class FormattingUtils {
  /**
   * Convierte un objeto a una cadena JSON formateada
   * @param {Object} obj - Objeto a convertir
   * @param {number} indent - Nivel de indentación
   * @returns {string} Cadena JSON formateada
   */
  static toJsonString(obj, indent = 2) {
    try {
      return JSON.stringify(obj, null, indent);
    } catch (error) {
      console.error('Error converting to JSON string:', error);
      return '{}';
    }
  }

  /**
   * Clona un objeto profundamente
   * @param {Object} obj - Objeto a clonar
   * @returns {Object} Clon del objeto
   */
  static deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }
    
    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }
    
    if (obj instanceof Array) {
      return obj.map(item => this.deepClone(item));
    }
    
    if (obj instanceof Object) {
      const clonedObj = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          clonedObj[key] = this.deepClone(obj[key]);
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
  static deepMerge(target, source) {
    const output = { ...target };
    
    if (this.isObject(target) && this.isObject(source)) {
      Object.keys(source).forEach(key => {
        if (this.isObject(source[key])) {
          if (!(key in target)) {
            Object.assign(output, { [key]: source[key] });
          } else {
            output[key] = this.deepMerge(target[key], source[key]);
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
  static isObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Formatea bytes a un formato legible
   * @param {number} bytes - Número de bytes
   * @returns {string} Formato legible
   */
  static formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Genera un slug a partir de una cadena
   * @param {string} str - Cadena de entrada
   * @returns {string} Slug generado
   */
  static generateSlug(str) {
    if (!str || typeof str !== 'string') return '';
    
    return str
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * Convierte una fecha a formato ISO sin milisegundos
   * @param {Date} date - Fecha a convertir
   * @returns {string} Fecha en formato ISO
   */
  static toISODateString(date) {
    if (!date || !(date instanceof Date)) {
      return new Date().toISOString().split('.')[0] + 'Z';
    }
    
    return date.toISOString().split('.')[0] + 'Z';
  }

  /**
   * Calcula la diferencia en días entre dos fechas
   * @param {Date} date1 - Primera fecha
   * @param {Date} date2 - Segunda fecha
   * @returns {number} Diferencia en días
   */
  static dateDiffInDays(date1, date2) {
    if (!date1 || !date2) return 0;
    
    const msPerDay = 1000 * 60 * 60 * 24;
    const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
    
    return Math.floor((utc2 - utc1) / msPerDay);
  }

  /**
   * Formatea un número como porcentaje
   * @param {number} value - Valor a formatear
   * @param {number} decimals - Número de decimales
   * @returns {string} Valor formateado como porcentaje
   */
  static formatPercentage(value, decimals = 2) {
    if (typeof value !== 'number' || isNaN(value)) return '0%';
    
    return (value * 100).toFixed(decimals) + '%';
  }

  /**
   * Trunca un string a una longitud específica
   * @param {string} str - String a truncar
   * @param {number} length - Longitud máxima
   * @param {string} suffix - Sufijo para indicar truncamiento
   * @returns {string} String truncado
   */
  static truncateString(str, length, suffix = '...') {
    if (!str || typeof str !== 'string') return '';
    if (str.length <= length) return str;
    
    return str.substring(0, length - suffix.length) + suffix;
  }

  /**
   * Capitaliza la primera letra de un string
   * @param {string} str - String a capitalizar
   * @returns {string} String capitalizado
   */
  static capitalizeFirst(str) {
    if (!str || typeof str !== 'string') return '';
    
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Convierte un array a una lista formateada
   * @param {Array} array - Array a convertir
   * @param {string} separator - Separador entre elementos
   * @param {string} lastSeparator - Separador antes del último elemento
   * @returns {string} Lista formateada
   */
  static formatList(array, separator = ', ', lastSeparator = ' and ') {
    if (!array || !Array.isArray(array) || array.length === 0) return '';
    if (array.length === 1) return String(array[0]);
    if (array.length === 2) return array.join(lastSeparator);
    
    const lastItem = array.pop();
    const formatted = array.join(separator) + lastSeparator + lastItem;
    array.push(lastItem); // Restaurar el array original
    
    return formatted;
  }

  /**
   * Formatea un objeto para visualización en consola
   * @param {Object} obj - Objeto a formatear
   * @param {number} maxDepth - Profundidad máxima de anidamiento
   * @returns {string} Representación formateada
   */
  static formatForConsole(obj, maxDepth = 3) {
    if (obj === null) return 'null';
    if (obj === undefined) return 'undefined';
    if (typeof obj === 'string') return `"${obj}"`;
    if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj);
    
    if (Array.isArray(obj)) {
      if (maxDepth <= 0) return '[Array]';
      
      const items = obj.slice(0, 5).map(item => 
        this.formatForConsole(item, maxDepth - 1)
      );
      
      const suffix = obj.length > 5 ? `... (${obj.length - 5} more)` : '';
      return `[${items.join(', ')}${suffix}]`;
    }
    
    if (typeof obj === 'object') {
      if (maxDepth <= 0) return '[Object]';
      
      const entries = Object.entries(obj)
        .slice(0, 5)
        .map(([key, value]) => 
          `${key}: ${this.formatForConsole(value, maxDepth - 1)}`
        );
      
      const suffix = Object.keys(obj).length > 5 ? `... (${Object.keys(obj).length - 5} more)` : '';
      return `{${entries.join(', ')}${suffix}}`;
    }
    
    return String(obj);
  }
}

module.exports = { FormattingUtils };