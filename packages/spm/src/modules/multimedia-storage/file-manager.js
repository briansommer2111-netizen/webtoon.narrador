// src/modules/multimedia-storage/file-manager.js
// Gestor de archivos para el submódulo de gestión de archivos multimedia

const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { AssetCategorizer } = require('./asset-categorizer');
const { PathStructure } = require('./path-structure');
const ValidationUtils = require('../../utils/validation-utils');

class FileManager {
  constructor() {
    this.assetCategorizer = new AssetCategorizer();
    this.pathStructure = new PathStructure();
  }

  /**
   * Guarda un archivo multimedia con organización inteligente
   * @param {Object} fileData - Datos del archivo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @param {Object} sceneContext - Contexto de la escena (opcional)
   * @param {Object} characterData - Datos del personaje (opcional)
   * @returns {Promise<Object>} Información del archivo guardado
   */
  async saveIntelligentFile(fileData, fileBuffer, sceneContext = null, characterData = null) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!fileData || typeof fileData !== 'object') {
        throw new Error('Datos de archivo inválidos: se requiere un objeto');
      }
      
      const mediaValidation = ValidationUtils.validateMediaData(fileData);
      if (!mediaValidation.isValid) {
        throw new Error(`Datos de archivo inválidos: ${mediaValidation.errors.join(', ')}`);
      }
      
      // Validar buffer de archivo
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('Contenido de archivo inválido: se requiere un buffer válido');
      }
      
      // Validar ID de proyecto si está presente
      if (fileData.project_id && !ValidationUtils.isValidUUID(fileData.project_id)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      // Validar tipo MIME si está presente
      if (fileData.mime_type && !ValidationUtils.isValidMimeType(fileData.mime_type)) {
        throw new Error('Tipo MIME inválido: formato no reconocido');
      }
      
      // Validar tamaño de archivo
      if (fileData.size_bytes !== undefined && !ValidationUtils.isNonNegativeNumber(fileData.size_bytes)) {
        throw new Error('Tamaño de archivo inválido: se requiere un número no negativo');
      }
      
      // Validar ruta de archivo si está presente
      if (fileData.file_path && !ValidationUtils.isSafeFilePath(fileData.file_path)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      // 1. Categorizar el asset usando el AssetCategorizer
      const categorization = this.assetCategorizer.categorizeAsset(fileData, sceneContext, characterData);
      
      // 2. Generar la ruta estructurada usando PathStructure
      const filePath = this.pathStructure.generateIntelligentPath(
        fileData, 
        categorization, 
        sceneContext, 
        characterData
      );
      
      // 3. Validar la seguridad de la ruta
      if (!this.pathStructure.validatePathSafety(filePath)) {
        throw new Error('Generated file path contains unsafe patterns');
      }
      
      // 4. Normalizar la ruta
      const normalizedPath = this.pathStructure.normalizePath(filePath);
      
      // 5. Asegurar que el directorio exista
      await fs.ensureDir(path.dirname(normalizedPath));
      
      // 6. Guardar el archivo
      await fs.writeFile(normalizedPath, fileBuffer);
      
      // 7. Retornar información del archivo guardado
      return {
        file_id: fileData.file_id || uuidv4(),
        file_path: normalizedPath,
        file_name: path.basename(normalizedPath),
        file_size: fileBuffer.length,
        categorization: categorization,
        saved_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error saving intelligent file:', error);
      throw error;
    }
  }

  /**
   * Guarda un archivo simple (método existente para compatibilidad)
   * @param {string} filePath - Ruta del archivo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @returns {Promise<void>}
   */
  async saveFile(filePath, fileBuffer) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(filePath)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('Contenido de archivo inválido: se requiere un buffer válido');
      }
      
      await fs.ensureDir(path.dirname(filePath));
      await fs.writeFile(filePath, fileBuffer);
    } catch (error) {
      console.error('Error saving file:', error);
      throw error;
    }
  }

  /**
   * Lee un archivo
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<Buffer>} Contenido del archivo
   */
  async readFile(filePath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(filePath)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      return await fs.readFile(filePath);
    } catch (error) {
      console.error('Error reading file:', error);
      throw error;
    }
  }

  /**
   * Elimina un archivo
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<void>}
   */
  async deleteFile(filePath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(filePath)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      await fs.remove(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  /**
   * Mueve un archivo de una ubicación a otra
   * @param {string} sourcePath - Ruta de origen
   * @param {string} destinationPath - Ruta de destino
   * @returns {Promise<void>}
   */
  async moveFile(sourcePath, destinationPath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(sourcePath)) {
        throw new Error('Ruta de origen inválida: contiene caracteres no seguros');
      }
      
      if (!ValidationUtils.isSafeFilePath(destinationPath)) {
        throw new Error('Ruta de destino inválida: contiene caracteres no seguros');
      }
      
      await fs.ensureDir(path.dirname(destinationPath));
      await fs.move(sourcePath, destinationPath, { overwrite: true });
    } catch (error) {
      console.error('Error moving file:', error);
      throw error;
    }
  }

  /**
   * Copia un archivo de una ubicación a otra
   * @param {string} sourcePath - Ruta de origen
   * @param {string} destinationPath - Ruta de destino
   * @returns {Promise<void>}
   */
  async copyFile(sourcePath, destinationPath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(sourcePath)) {
        throw new Error('Ruta de origen inválida: contiene caracteres no seguros');
      }
      
      if (!ValidationUtils.isSafeFilePath(destinationPath)) {
        throw new Error('Ruta de destino inválida: contiene caracteres no seguros');
      }
      
      await fs.ensureDir(path.dirname(destinationPath));
      await fs.copy(sourcePath, destinationPath);
    } catch (error) {
      console.error('Error copying file:', error);
      throw error;
    }
  }

  /**
   * Verifica si un archivo existe
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<boolean>} Indica si el archivo existe
   */
  async fileExists(filePath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(filePath)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      return await fs.pathExists(filePath);
    } catch (error) {
      console.error('Error checking file existence:', error);
      return false;
    }
  }

  /**
   * Obtiene información estadística de un archivo
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<Object>} Información estadística del archivo
   */
  async getFileStats(filePath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(filePath)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        created_at: stats.birthtime,
        modified_at: stats.mtime,
        accessed_at: stats.atime,
        is_file: stats.isFile(),
        is_directory: stats.isDirectory()
      };
    } catch (error) {
      console.error('Error getting file stats:', error);
      throw error;
    }
  }
}

module.exports = { FileManager };