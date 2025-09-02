// src/core/file-manager.js
// Gestor de archivos para el módulo GCM

const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class FileManager {
  constructor() {
    this.tempDir = path.join(__dirname, '..', '..', 'temp');
  }

  /**
   * Inicializa el gestor de archivos
   */
  async initialize() {
    try {
      // Crear directorio temporal si no existe
      await fs.ensureDir(this.tempDir);
      console.log('Gestor de archivos inicializado');
    } catch (error) {
      console.error('Error inicializando gestor de archivos:', error);
      throw error;
    }
  }

  /**
   * Renombra un archivo según la estructura SPM
   * @param {string} originalName - Nombre original del archivo
   * @param {Object} categorization - Categorización del archivo
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {string} Nuevo nombre del archivo
   */
  renameFileForSPM(originalName, categorization, sceneContext = null, characterData = null) {
    try {
      // Obtener extensión del archivo original
      const ext = path.extname(originalName) || '.bin';
      const baseName = path.basename(originalName, ext);
      
      // Generar prefijo basado en prioridad
      const priorityPrefix = categorization.priority > 0 ? 
        `${categorization.priority.toString().padStart(2, '0')}_` : '';
      
      // Generar nombre basado en categoría y subcategoría
      const category = categorization.category || 'unknown';
      const subcategory = categorization.subcategory || 'unknown';
      
      // Generar sufijo con tags
      const tagSuffix = categorization.tags && categorization.tags.length > 0 ? 
        `_${categorization.tags.slice(0, 2).join('_')}` : '';
      
      // Generar nombre final
      let newName = `${priorityPrefix}${category}_${subcategory}`;
      
      // Agregar contexto si está disponible
      if (characterData && characterData.name) {
        // Limpiar el nombre del personaje para usarlo en el nombre del archivo
        const cleanCharacterName = characterData.name
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .replace(/_+/g, '_');
        newName += `_${cleanCharacterName}`;
      }
      
      if (sceneContext && sceneContext.id) {
        // Limpiar el ID de la escena
        const cleanSceneId = sceneContext.id
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_');
        newName += `_${cleanSceneId}`;
      }
      
      newName += `${tagSuffix}${ext}`;
      
      console.log(`Archivo renombrado de "${originalName}" a "${newName}"`);
      return newName;
    } catch (error) {
      console.error('Error renombrando archivo para SPM:', error);
      // Retornar nombre original si falla
      return originalName;
    }
  }

  /**
   * Guarda un archivo temporalmente
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @param {string} fileName - Nombre del archivo
   * @returns {Promise<string>} Ruta del archivo guardado
   */
  async saveTempFile(fileBuffer, fileName) {
    try {
      const filePath = path.join(this.tempDir, fileName);
      await fs.writeFile(filePath, fileBuffer);
      console.log(`Archivo temporal guardado en: ${filePath}`);
      return filePath;
    } catch (error) {
      console.error('Error guardando archivo temporal:', error);
      throw error;
    }
  }

  /**
   * Lee un archivo temporal
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<Buffer>} Contenido del archivo
   */
  async readTempFile(filePath) {
    try {
      const fileBuffer = await fs.readFile(filePath);
      return fileBuffer;
    } catch (error) {
      console.error(`Error leyendo archivo temporal ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * Elimina un archivo temporal
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteTempFile(filePath) {
    try {
      await fs.remove(filePath);
      console.log(`Archivo temporal eliminado: ${filePath}`);
      return true;
    } catch (error) {
      console.error(`Error eliminando archivo temporal ${filePath}:`, error);
      return false;
    }
  }

  /**
   * Limpia todos los archivos temporales
   * @returns {Promise<void>}
   */
  async cleanupTempFiles() {
    try {
      await fs.emptyDir(this.tempDir);
      console.log('Archivos temporales limpiados');
    } catch (error) {
      console.error('Error limpiando archivos temporales:', error);
      throw error;
    }
  }

  /**
   * Valida un archivo según criterios específicos
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @param {string} mimeType - Tipo MIME del archivo
   * @param {Object} validationRules - Reglas de validación
   * @returns {Object} Resultado de la validación
   */
  validateFile(fileBuffer, mimeType, validationRules = {}) {
    try {
      const validationResult = {
        isValid: true,
        errors: [],
        warnings: []
      };
      
      // Validar que el buffer sea válido
      if (!Buffer.isBuffer(fileBuffer)) {
        validationResult.isValid = false;
        validationResult.errors.push('El contenido del archivo no es válido');
        return validationResult;
      }
      
      // Validar tamaño máximo
      if (validationRules.maxSize && fileBuffer.length > validationRules.maxSize) {
        validationResult.isValid = false;
        validationResult.errors.push(`Archivo excede el tamaño máximo de ${validationRules.maxSize} bytes`);
      }
      
      // Validar tamaño mínimo
      if (validationRules.minSize !== undefined && fileBuffer.length < validationRules.minSize) {
        validationResult.isValid = false;
        validationResult.errors.push(`Archivo debe tener al menos ${validationRules.minSize} bytes`);
      }
      
      // Validar tipo MIME permitido
      if (validationRules.allowedMimeTypes && !validationRules.allowedMimeTypes.includes(mimeType)) {
        validationResult.isValid = false;
        validationResult.errors.push(`Tipo de archivo ${mimeType} no permitido`);
      }
      
      // Validar extensión permitida
      if (validationRules.allowedExtensions) {
        const fileExt = mimeType.split('/')[1] || '';
        if (!validationRules.allowedExtensions.includes(fileExt)) {
          validationResult.warnings.push(`Extensión de archivo ${fileExt} no recomendada`);
        }
      }
      
      // Validar contenido del archivo para tipos específicos
      if (validationRules.contentTypeValidation) {
        const contentValidation = this._validateFileContent(fileBuffer, mimeType, validationRules.contentTypeValidation);
        if (!contentValidation.isValid) {
          validationResult.isValid = false;
          validationResult.errors.push(...contentValidation.errors);
        }
        if (contentValidation.warnings.length > 0) {
          validationResult.warnings.push(...contentValidation.warnings);
        }
      }
      
      return validationResult;
    } catch (error) {
      console.error('Error validando archivo:', error);
      return {
        isValid: false,
        errors: ['Error en validación de archivo'],
        warnings: []
      };
    }
  }

  /**
   * Valida el contenido del archivo según su tipo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @param {string} mimeType - Tipo MIME del archivo
   * @param {string} contentType - Tipo de contenido a validar
   * @returns {Object} Resultado de la validación
   */
  _validateFileContent(fileBuffer, mimeType, contentType) {
    const result = {
      isValid: true,
      errors: [],
      warnings: []
    };
    
    try {
      // Validaciones específicas por tipo de contenido
      switch (contentType) {
        case 'image':
          // Para imágenes, verificar que sea un formato válido
          if (!this._isValidImageBuffer(fileBuffer, mimeType)) {
            result.isValid = false;
            result.errors.push('El archivo no es una imagen válida');
          }
          break;
          
        case 'audio':
          // Para audio, verificar que sea un formato válido
          if (!this._isValidAudioBuffer(fileBuffer, mimeType)) {
            result.isValid = false;
            result.errors.push('El archivo no es un audio válido');
          }
          break;
          
        case 'video':
          // Para video, verificar que sea un formato válido
          if (!this._isValidVideoBuffer(fileBuffer, mimeType)) {
            result.isValid = false;
            result.errors.push('El archivo no es un video válido');
          }
          break;
          
        case 'text':
          // Para texto, verificar que sea UTF-8 válido
          if (!this._isValidTextBuffer(fileBuffer)) {
            result.warnings.push('El archivo de texto puede contener caracteres no válidos');
          }
          break;
          
        default:
          // No hay validación específica para este tipo
          break;
      }
    } catch (error) {
      console.error(`Error validando contenido de archivo ${contentType}:`, error);
      result.errors.push(`Error validando contenido del archivo: ${error.message}`);
      result.isValid = false;
    }
    
    return result;
  }

  /**
   * Verifica si un buffer contiene una imagen válida
   * @param {Buffer} buffer - Buffer del archivo
   * @param {string} mimeType - Tipo MIME
   * @returns {boolean} Indica si es una imagen válida
   */
  _isValidImageBuffer(buffer, mimeType) {
    // Verificaciones básicas de firmas mágicas para formatos comunes
    if (buffer.length < 4) return false;
    
    const signatures = {
      'image/jpeg': [0xFF, 0xD8, 0xFF],
      'image/png': [0x89, 0x50, 0x4E, 0x47],
      'image/gif': [0x47, 0x49, 0x46],
      'image/bmp': [0x42, 0x4D]
    };
    
    const expectedSignature = signatures[mimeType];
    if (!expectedSignature) return true; // No tenemos firma para este tipo, asumir válido
    
    // Verificar firma
    for (let i = 0; i < expectedSignature.length; i++) {
      if (buffer[i] !== expectedSignature[i]) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Verifica si un buffer contiene un audio válido
   * @param {Buffer} buffer - Buffer del archivo
   * @param {string} mimeType - Tipo MIME
   * @returns {boolean} Indica si es un audio válido
   */
  _isValidAudioBuffer(buffer, mimeType) {
    // Verificaciones básicas de firmas mágicas para formatos comunes
    if (buffer.length < 4) return false;
    
    const signatures = {
      'audio/mpeg': [0x49, 0x44, 0x33], // MP3
      'audio/wav': [0x52, 0x49, 0x46, 0x46], // WAV
      'audio/ogg': [0x4F, 0x67, 0x67, 0x53], // OGG
      'audio/aac': [0xFF, 0xF1], // AAC
      'audio/mp4': [0x00, 0x00, 0x00] // MP4
    };
    
    const expectedSignature = signatures[mimeType];
    if (!expectedSignature) return true; // No tenemos firma para este tipo, asumir válido
    
    // Verificar firma
    for (let i = 0; i < expectedSignature.length; i++) {
      if (buffer[i] !== expectedSignature[i]) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Verifica si un buffer contiene un video válido
   * @param {Buffer} buffer - Buffer del archivo
   * @param {string} mimeType - Tipo MIME
   * @returns {boolean} Indica si es un video válido
   */
  _isValidVideoBuffer(buffer, mimeType) {
    // Verificaciones básicas de firmas mágicas para formatos comunes
    if (buffer.length < 4) return false;
    
    const signatures = {
      'video/mp4': [0x00, 0x00, 0x00, 0x18], // MP4
      'video/quicktime': [0x00, 0x00, 0x00, 0x14], // MOV
      'video/x-msvideo': [0x52, 0x49, 0x46, 0x46], // AVI
      'video/x-matroska': [0x1A, 0x45, 0xDF, 0xA3] // MKV
    };
    
    const expectedSignature = signatures[mimeType];
    if (!expectedSignature) return true; // No tenemos firma para este tipo, asumir válido
    
    // Verificar firma
    for (let i = 0; i < expectedSignature.length; i++) {
      if (buffer[i] !== expectedSignature[i]) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Verifica si un buffer contiene texto UTF-8 válido
   * @param {Buffer} buffer - Buffer del archivo
   * @returns {boolean} Indica si es texto válido
   */
  _isValidTextBuffer(buffer) {
    try {
      // Intentar decodificar como UTF-8
      const text = buffer.toString('utf8');
      
      // Verificar si hay caracteres de reemplazo (indicativo de caracteres no válidos)
      return !text.includes('\uFFFD');
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtiene información estadística de un archivo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @returns {Object} Información estadística
   */
  getFileStats(fileBuffer) {
    try {
      return {
        size: fileBuffer.length,
        sizeKB: Math.round(fileBuffer.length / 1024 * 100) / 100,
        sizeMB: Math.round(fileBuffer.length / (1024 * 1024) * 100) / 100
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas de archivo:', error);
      return {
        size: 0,
        sizeKB: 0,
        sizeMB: 0
      };
    }
  }
}

module.exports = { FileManager };