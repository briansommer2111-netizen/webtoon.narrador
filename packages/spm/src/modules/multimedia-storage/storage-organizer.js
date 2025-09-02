// src/modules/multimedia-storage/storage-organizer.js
// Organizador de almacenamiento para el submódulo de gestión de archivos multimedia

const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { AssetCategorizer } = require('./asset-categorizer');
const { PathStructure } = require('./path-structure');
const ValidationUtils = require('../../utils/validation-utils');

class StorageOrganizer {
  constructor() {
    this.baseMediaPath = path.join(__dirname, '..', '..', '..', 'media');
    this.projectsPath = path.join(this.baseMediaPath, 'projects');
    this.entitiesPath = path.join(this.baseMediaPath, 'entities');
    this.temporaryPath = path.join(this.baseMediaPath, 'temporary');
    this.assetCategorizer = new AssetCategorizer();
    this.pathStructure = new PathStructure();
  }

  /**
   * Inicializa la estructura de directorios de almacenamiento
   * @returns {Promise<void>}
   */
  async initializeStorageStructure() {
    try {
      // Crear directorios principales si no existen
      await fs.ensureDir(this.baseMediaPath);
      await fs.ensureDir(this.projectsPath);
      await fs.ensureDir(this.entitiesPath);
      await fs.ensureDir(this.temporaryPath);
      
      console.log('Storage structure initialized successfully');
    } catch (error) {
      console.error('Error initializing storage structure:', error);
      throw error;
    }
  }

  /**
   * Organiza la ubicación de un archivo según su tipo y contexto
   * @param {Object} fileData - Datos del archivo
   * @param {Object} sceneContext - Contexto de la escena (opcional)
   * @param {Object} characterData - Datos del personaje (opcional)
   * @returns {Promise<string>} Ruta organizada para el archivo
   */
  async organizeFileLocation(fileData, sceneContext = null, characterData = null) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!fileData || typeof fileData !== 'object') {
        throw new Error('Datos de archivo inválidos: se requiere un objeto');
      }
      
      const mediaValidation = ValidationUtils.validateMediaData(fileData);
      if (!mediaValidation.isValid) {
        throw new Error(`Datos de archivo inválidos: ${mediaValidation.errors.join(', ')}`);
      }
      
      // Validar ID de proyecto si está presente
      if (fileData.project_id && !ValidationUtils.isValidUUID(fileData.project_id)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      // Validar ID de escena si está presente
      if (fileData.scene_id && !ValidationUtils.isValidUUID(fileData.scene_id)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      // Validar ID de entidad si está presente
      if (fileData.entity_id && !ValidationUtils.isValidUUID(fileData.entity_id)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      // Validar tipo MIME si está presente
      if (fileData.mime_type && !ValidationUtils.isValidMimeType(fileData.mime_type)) {
        throw new Error('Tipo MIME inválido: formato no reconocido');
      }
      
      // Validar tamaño de archivo
      if (fileData.size_bytes !== undefined && !ValidationUtils.isNonNegativeNumber(fileData.size_bytes)) {
        throw new Error('Tamaño de archivo inválido: se requiere un número no negativo');
      }
      
      // Si tenemos contexto adicional, usar el sistema inteligente
      if (sceneContext || characterData) {
        // Categorizar el asset
        const categorization = this.assetCategorizer.categorizeAsset(fileData, sceneContext, characterData);
        
        // Generar la ruta estructurada
        return this.pathStructure.generateIntelligentPath(fileData, categorization, sceneContext, characterData);
      }
      
      // Sistema de organización original para compatibilidad
      let filePath;
      
      // Determinar la ubicación basada en el contexto
      if (fileData.project_id && fileData.scene_id) {
        // Archivo relacionado con una escena específica de un proyecto
        filePath = await this._getSceneFilePath(fileData);
      } else if (fileData.project_id && fileData.entity_id) {
        // Archivo relacionado con una entidad específica de un proyecto
        filePath = await this._getEntityFilePath(fileData);
      } else if (fileData.project_id) {
        // Archivo relacionado con un proyecto general
        filePath = await this._getProjectFilePath(fileData);
      } else if (fileData.entity_id) {
        // Archivo relacionado con una entidad general
        filePath = await this._getGeneralEntityFilePath(fileData);
      } else {
        // Archivo temporal o sin contexto específico
        filePath = await this._getTemporaryFilePath(fileData);
      }
      
      return filePath;
    } catch (error) {
      console.error('Error organizing file location:', error);
      throw error;
    }
  }

  /**
   * Genera la ruta para un archivo de escena
   * @param {Object} fileData - Datos del archivo
   * @returns {Promise<string>} Ruta del archivo
   */
  async _getSceneFilePath(fileData) {
    // Validar datos de entrada usando utilidades de validación
    if (!fileData.project_id || !ValidationUtils.isValidUUID(fileData.project_id)) {
      throw new Error('ID de proyecto inválido: se requiere un UUID válido');
    }
    
    if (!fileData.scene_id || !ValidationUtils.isValidUUID(fileData.scene_id)) {
      throw new Error('ID de escena inválido: se requiere un UUID válido');
    }
    
    // Crear estructura: media/projects/{project_id}/chapters/{chapter_id}/scenes/{scene_id}/{media_type}/{filename}
    const chapterId = fileData.chapter_id || 'unknown';
    const sceneId = fileData.scene_id;
    const mediaType = fileData.media_type || 'unknown';
    const fileName = fileData.file_name || `${uuidv4()}.${this._getExtensionFromMimeType(fileData.mime_type)}`;
    
    const filePath = path.join(
      this.projectsPath,
      fileData.project_id,
      'chapters',
      chapterId,
      'scenes',
      sceneId,
      mediaType,
      fileName
    );
    
    return filePath;
  }

  /**
   * Genera la ruta para un archivo de entidad
   * @param {Object} fileData - Datos del archivo
   * @returns {Promise<string>} Ruta del archivo
   */
  async _getEntityFilePath(fileData) {
    // Validar datos de entrada usando utilidades de validación
    if (!fileData.project_id || !ValidationUtils.isValidUUID(fileData.project_id)) {
      throw new Error('ID de proyecto inválido: se requiere un UUID válido');
    }
    
    if (!fileData.entity_id || !ValidationUtils.isValidUUID(fileData.entity_id)) {
      throw new Error('ID de entidad inválido: se requiere un UUID válido');
    }
    
    // Crear estructura: media/projects/{project_id}/entities/{entity_id}/{media_type}/{filename}
    const entityId = fileData.entity_id;
    const mediaType = fileData.media_type || 'unknown';
    const fileName = fileData.file_name || `${uuidv4()}.${this._getExtensionFromMimeType(fileData.mime_type)}`;
    
    const filePath = path.join(
      this.projectsPath,
      fileData.project_id,
      'entities',
      entityId,
      mediaType,
      fileName
    );
    
    return filePath;
  }

  /**
   * Genera la ruta para un archivo de proyecto
   * @param {Object} fileData - Datos del archivo
   * @returns {Promise<string>} Ruta del archivo
   */
  async _getProjectFilePath(fileData) {
    // Validar datos de entrada usando utilidades de validación
    if (!fileData.project_id || !ValidationUtils.isValidUUID(fileData.project_id)) {
      throw new Error('ID de proyecto inválido: se requiere un UUID válido');
    }
    
    // Crear estructura: media/projects/{project_id}/{media_type}/{filename}
    const mediaType = fileData.media_type || 'unknown';
    const fileName = fileData.file_name || `${uuidv4()}.${this._getExtensionFromMimeType(fileData.mime_type)}`;
    
    const filePath = path.join(
      this.projectsPath,
      fileData.project_id,
      mediaType,
      fileName
    );
    
    return filePath;
  }

  /**
   * Genera la ruta para un archivo de entidad general
   * @param {Object} fileData - Datos del archivo
   * @returns {Promise<string>} Ruta del archivo
   */
  async _getGeneralEntityFilePath(fileData) {
    // Validar datos de entrada usando utilidades de validación
    if (!fileData.entity_id || !ValidationUtils.isValidUUID(fileData.entity_id)) {
      throw new Error('ID de entidad inválido: se requiere un UUID válido');
    }
    
    // Crear estructura: media/entities/{entity_id}/{media_type}/{filename}
    const entityId = fileData.entity_id;
    const mediaType = fileData.media_type || 'unknown';
    const fileName = fileData.file_name || `${uuidv4()}.${this._getExtensionFromMimeType(fileData.mime_type)}`;
    
    const filePath = path.join(
      this.entitiesPath,
      entityId,
      mediaType,
      fileName
    );
    
    return filePath;
  }

  /**
   * Genera la ruta para un archivo temporal
   * @param {Object} fileData - Datos del archivo
   * @returns {Promise<string>} Ruta del archivo
   */
  async _getTemporaryFilePath(fileData) {
    // Validar datos de entrada usando utilidades de validación
    if (fileData.project_id && !ValidationUtils.isValidUUID(fileData.project_id)) {
      throw new Error('ID de proyecto inválido: se requiere un UUID válido');
    }
    
    if (fileData.entity_id && !ValidationUtils.isValidUUID(fileData.entity_id)) {
      throw new Error('ID de entidad inválido: se requiere un UUID válido');
    }
    
    if (fileData.scene_id && !ValidationUtils.isValidUUID(fileData.scene_id)) {
      throw new Error('ID de escena inválido: se requiere un UUID válido');
    }
    
    // Crear estructura: media/temporary/{media_type}/{filename}
    const mediaType = fileData.media_type || 'unknown';
    const fileName = fileData.file_name || `${uuidv4()}.${this._getExtensionFromMimeType(fileData.mime_type)}`;
    
    const filePath = path.join(
      this.temporaryPath,
      mediaType,
      fileName
    );
    
    return filePath;
  }

  /**
   * Obtiene la extensión de archivo basada en el tipo MIME
   * @param {string} mimeType - Tipo MIME
   * @returns {string} Extensión de archivo
   */
  _getExtensionFromMimeType(mimeType) {
    const mimeToExtension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'audio/mpeg': 'mp3',
      'audio/wav': 'wav',
      'audio/ogg': 'ogg',
      'video/mp4': 'mp4',
      'video/quicktime': 'mov',
      'video/webm': 'webm',
      'text/plain': 'txt',
      'application/pdf': 'pdf'
    };
    
    return mimeToExtension[mimeType] || 'bin';
  }

  /**
   * Limpia archivos temporales antiguos
   * @param {number} daysOld - Número de días para considerar un archivo como antiguo
   * @returns {Promise<Object>} Resultados de la limpieza
   */
  async cleanupTemporaryFiles(daysOld = 7) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isPositiveNumber(daysOld)) {
        throw new Error('Número de días inválido: se requiere un número positivo');
      }
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      
      // Verificar que el directorio temporal exista
      if (!(await fs.pathExists(this.temporaryPath))) {
        return {
          cleaned_before: cutoffDate.toISOString(),
          deleted_count: 0,
          deleted_size: 0
        };
      }
      
      // Recorrer los archivos temporales y eliminar los que son más antiguos que la fecha límite
      let deletedCount = 0;
      let deletedSize = 0;
      
      const walk = async (dir) => {
        const files = await fs.readdir(dir);
        for (const file of files) {
          const filePath = path.join(dir, file);
          const stats = await fs.stat(filePath);
          
          if (stats.isDirectory()) {
            await walk(filePath);
          } else if (stats.isFile() && stats.birthtime < cutoffDate) {
            deletedSize += stats.size;
            await fs.remove(filePath);
            deletedCount++;
          }
        }
      };
      
      await walk(this.temporaryPath);
      
      return {
        cleaned_before: cutoffDate.toISOString(),
        deleted_count: deletedCount,
        deleted_size: deletedSize
      };
    } catch (error) {
      console.error('Error cleaning up temporary files:', error);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas de uso del almacenamiento
   * @returns {Promise<Object>} Estadísticas de almacenamiento
   */
  async getStorageStats() {
    try {
      // Verificar que el directorio base exista
      if (!(await fs.pathExists(this.baseMediaPath))) {
        return {
          total_size: 0,
          projects_count: 0,
          entities_count: 0,
          files_count: 0,
          last_updated: new Date().toISOString()
        };
      }
      
      // Calcular estadísticas del almacenamiento
      let totalSize = 0;
      let projectsCount = 0;
      let entitiesCount = 0;
      let filesCount = 0;
      
      const walk = async (dir) => {
        const files = await fs.readdir(dir);
        for (const file of files) {
          const filePath = path.join(dir, file);
          const stats = await fs.stat(filePath);
          
          if (stats.isDirectory()) {
            // Contar proyectos y entidades
            if (dir === this.projectsPath && file !== 'entities') {
              projectsCount++;
            } else if (dir === this.entitiesPath || (dir.includes('entities') && !dir.includes('projects'))) {
              entitiesCount++;
            }
            
            await walk(filePath);
          } else if (stats.isFile()) {
            totalSize += stats.size;
            filesCount++;
          }
        }
      };
      
      await walk(this.baseMediaPath);
      
      return {
        total_size: totalSize,
        projects_count: projectsCount,
        entities_count: entitiesCount,
        files_count: filesCount,
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      throw error;
    }
  }

  /**
   * Verifica la integridad de los archivos almacenados
   * @returns {Promise<Object>} Resultados de la verificación
   */
  async verifyStorageIntegrity() {
    try {
      // Verificar que el directorio base exista
      if (!(await fs.pathExists(this.baseMediaPath))) {
        return {
          verified: false,
          issues: ['Base media directory does not exist'],
          last_verified: new Date().toISOString()
        };
      }
      
      // Verificar la integridad de los archivos almacenados
      const issues = [];
      
      // Verificar que los directorios principales existan
      const requiredDirs = [this.projectsPath, this.entitiesPath, this.temporaryPath];
      for (const dir of requiredDirs) {
        if (!(await fs.pathExists(dir))) {
          issues.push(`Required directory does not exist: ${dir}`);
        }
      }
      
      // Verificar permisos de escritura en los directorios principales
      for (const dir of requiredDirs) {
        try {
          await fs.access(dir, fs.constants.W_OK);
        } catch (error) {
          issues.push(`No write permission for directory: ${dir}`);
        }
      }
      
      return {
        verified: issues.length === 0,
        issues: issues,
        last_verified: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error verifying storage integrity:', error);
      throw error;
    }
  }
}

module.exports = { StorageOrganizer };