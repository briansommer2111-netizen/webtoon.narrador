// src/modules/multimedia-storage/index.js
// Submódulo de Gestión de Archivos Multimedia del SPM

const path = require('path');
const { FileManager } = require('./file-manager');
const { MetadataManager } = require('./metadata-manager');
const { StorageOrganizer } = require('./storage-organizer');
const { AssetCategorizer } = require('./asset-categorizer');
const { PathStructure } = require('./path-structure');
const { VersionManager } = require('./version-manager');

class MultimediaStorageModule {
  constructor() {
    this.dbPath = path.join(__dirname, '..', '..', 'data', 'database.sqlite');
    this.fileManager = null;
    this.metadataManager = null;
    this.storageOrganizer = null;
    this.assetCategorizer = null;
    this.pathStructure = null;
    this.versionManager = null;
  }

  /**
   * Inicializa el submódulo de gestión de archivos multimedia
   */
  async initialize() {
    try {
      // Inicializar los managers
      this.fileManager = new FileManager();
      this.metadataManager = new MetadataManager(this.dbPath);
      this.storageOrganizer = new StorageOrganizer();
      this.assetCategorizer = new AssetCategorizer();
      this.pathStructure = new PathStructure();
      this.versionManager = new VersionManager(this.dbPath);
      
      // Crear estructura de directorios
      await this.storageOrganizer.initializeStorageStructure();
      
      console.log('Multimedia Storage Module initialized successfully');
    } catch (error) {
      console.error('Error initializing Multimedia Storage Module:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del submódulo
   */
  async close() {
    console.log('Multimedia Storage Module closed');
  }

  // Delegar operaciones a los managers correspondientes
  getFileManager() {
    return this.fileManager;
  }

  getMetadataManager() {
    return this.metadataManager;
  }

  getStorageOrganizer() {
    return this.storageOrganizer;
  }

  getAssetCategorizer() {
    return this.assetCategorizer;
  }

  getPathStructure() {
    return this.pathStructure;
  }

  getVersionManager() {
    return this.versionManager;
  }

  /**
   * Guarda un archivo multimedia con organización inteligente
   * @param {Object} fileData - Datos del archivo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @param {Object} sceneContext - Contexto de la escena (opcional)
   * @param {Object} characterData - Datos del personaje (opcional)
   * @returns {Promise<Object>} Información del archivo guardado
   */
  async saveIntelligentMediaFile(fileData, fileBuffer, sceneContext = null, characterData = null) {
    try {
      // Usar el FileManager para guardar el archivo con organización inteligente
      const fileInfo = await this.fileManager.saveIntelligentFile(
        fileData, 
        fileBuffer, 
        sceneContext, 
        characterData
      );
      
      // Guardar metadatos
      const metadata = await this.metadataManager.saveMetadata({
        ...fileData,
        file_path: fileInfo.file_path,
        file_id: fileInfo.file_id,
        categorization: fileInfo.categorization
      }, fileInfo.file_path);
      
      return {
        file_info: fileInfo,
        metadata: metadata
      };
    } catch (error) {
      console.error('Error saving intelligent media file:', error);
      throw error;
    }
  }

  /**
   * Guarda un archivo multimedia (método existente para compatibilidad)
   * @param {Object} fileData - Datos del archivo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @returns {Promise<Object>} Información del archivo guardado
   */
  async saveMediaFile(fileData, fileBuffer) {
    try {
      // Organizar la ubicación del archivo
      const filePath = await this.storageOrganizer.organizeFileLocation(fileData);
      
      // Guardar el archivo
      await this.fileManager.saveFile(filePath, fileBuffer);
      
      // Guardar metadatos
      const metadata = await this.metadataManager.saveMetadata(fileData, filePath);
      
      return {
        file_path: filePath,
        metadata: metadata
      };
    } catch (error) {
      console.error('Error saving media file:', error);
      throw error;
    }
  }

  /**
   * Recupera un archivo multimedia
   * @param {string} fileId - ID del archivo
   * @returns {Promise<Object>} Contenido y metadatos del archivo
   */
  async retrieveMediaFile(fileId) {
    try {
      // Obtener metadatos
      const metadata = await this.metadataManager.getMetadataById(fileId);
      
      if (!metadata) {
        throw new Error(`File with ID ${fileId} not found`);
      }
      
      // Recuperar el archivo
      const fileBuffer = await this.fileManager.readFile(metadata.file_path);
      
      return {
        content: fileBuffer,
        metadata: metadata
      };
    } catch (error) {
      console.error('Error retrieving media file:', error);
      throw error;
    }
  }

  /**
   * Elimina un archivo multimedia
   * @param {string} fileId - ID del archivo
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteMediaFile(fileId) {
    try {
      // Obtener metadatos
      const metadata = await this.metadataManager.getMetadataById(fileId);
      
      if (!metadata) {
        return false;
      }
      
      // Eliminar el archivo
      await this.fileManager.deleteFile(metadata.file_path);
      
      // Eliminar metadatos
      await this.metadataManager.deleteMetadata(fileId);
      
      return true;
    } catch (error) {
      console.error('Error deleting media file:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva versión de un archivo
   * @param {string} fileId - ID del archivo original
   * @param {Buffer} newFileBuffer - Contenido del nuevo archivo
   * @param {Object} versionInfo - Información de la versión
   * @returns {Promise<Object>} Información de la versión creada
   */
  async createFileVersion(fileId, newFileBuffer, versionInfo) {
    try {
      // Obtener metadatos del archivo original
      const metadata = await this.metadataManager.getMetadataById(fileId);
      
      if (!metadata) {
        throw new Error(`File with ID ${fileId} not found`);
      }
      
      // Crear la nueva versión
      const versionInfoResult = await this.versionManager.createVersion(
        metadata.file_path,
        newFileBuffer,
        {
          ...versionInfo,
          media_id: fileId,
          original_file_id: fileId
        }
      );
      
      return versionInfoResult;
    } catch (error) {
      console.error('Error creating file version:', error);
      throw error;
    }
  }

  /**
   * Obtiene el historial de versiones de un archivo
   * @param {string} fileId - ID del archivo
   * @returns {Promise<Array>} Historial de versiones
   */
  async getFileVersionHistory(fileId) {
    try {
      // Obtener historial de versiones
      return await this.versionManager.getVersionHistory(fileId);
    } catch (error) {
      console.error('Error getting file version history:', error);
      throw error;
    }
  }

  /**
   * Restaura una versión específica de un archivo
   * @param {string} versionId - ID de la versión a restaurar
   * @param {string} fileId - ID del archivo original
   * @returns {Promise<Object>} Información de la restauración
   */
  async restoreFileVersion(versionId, fileId) {
    try {
      // Obtener metadatos del archivo original
      const metadata = await this.metadataManager.getMetadataById(fileId);
      
      if (!metadata) {
        throw new Error(`File with ID ${fileId} not found`);
      }
      
      // Restaurar la versión
      return await this.versionManager.restoreVersion(versionId, metadata.file_path);
    } catch (error) {
      console.error('Error restoring file version:', error);
      throw error;
    }
  }

  /**
   * Elimina una versión específica de un archivo
   * @param {string} versionId - ID de la versión a eliminar
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteFileVersion(versionId) {
    try {
      // Eliminar la versión
      return await this.versionManager.deleteVersion(versionId);
    } catch (error) {
      console.error('Error deleting file version:', error);
      throw error;
    }
  }

  /**
   * Compara dos versiones de un archivo
   * @param {string} versionId1 - ID de la primera versión
   * @param {string} versionId2 - ID de la segunda versión
   * @returns {Promise<Object>} Resultados de la comparación
   */
  async compareFileVersions(versionId1, versionId2) {
    try {
      // Comparar las versiones
      return await this.versionManager.compareVersions(versionId1, versionId2);
    } catch (error) {
      console.error('Error comparing file versions:', error);
      throw error;
    }
  }
}

module.exports = { MultimediaStorageModule };