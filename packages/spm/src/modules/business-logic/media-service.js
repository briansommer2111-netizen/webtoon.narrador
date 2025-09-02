// src/modules/business-logic/media-service.js
// Servicio de medios para el submódulo de lógica de negocio

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const ValidationUtils = require('../../utils/validation-utils');

class MediaService {
  constructor(fileManager, metadataManager, storageOrganizer) {
    this.fileManager = fileManager;
    this.metadataManager = metadataManager;
    this.storageOrganizer = storageOrganizer;
    this.dbPath = path.join(__dirname, '..', '..', 'data', 'database.sqlite');
  }

  /**
   * Guarda un archivo multimedia y sus metadatos
   * @param {Object} mediaData - Datos del archivo multimedia
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @returns {Promise<Object>} Información del archivo guardado
   */
  async saveMediaFile(mediaData, fileBuffer) {
    try {
      // Organizar la ubicación del archivo
      const filePath = await this.storageOrganizer.organizeFileLocation(mediaData);
      
      // Guardar el archivo
      await this.fileManager.saveFile(filePath, fileBuffer);
      
      // Guardar metadatos
      const metadata = await this.metadataManager.saveMetadata(mediaData, filePath);
      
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
   * Actualiza metadatos de un archivo multimedia
   * @param {string} fileId - ID del archivo
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} Metadatos actualizados
   */
  async updateMediaMetadata(fileId, updateData) {
    try {
      return await this.metadataManager.updateMetadata(fileId, updateData);
    } catch (error) {
      console.error('Error updating media metadata:', error);
      throw error;
    }
  }

  /**
   * Busca archivos multimedia por proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Array>} Lista de archivos multimedia
   */
  async getMediaByProject(projectId) {
    try {
      return await this.metadataManager.getMetadataByProject(projectId);
    } catch (error) {
      console.error('Error getting media by project:', error);
      throw error;
    }
  }

  /**
   * Busca archivos multimedia por entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Array>} Lista de archivos multimedia
   */
  async getMediaByEntity(entityId) {
    try {
      return await this.metadataManager.getMetadataByEntity(entityId);
    } catch (error) {
      console.error('Error getting media by entity:', error);
      throw error;
    }
  }

  /**
   * Busca archivos multimedia por tipo de medio
   * @param {string} mediaType - Tipo de medio
   * @returns {Promise<Array>} Lista de archivos multimedia
   */
  async getMediaByType(mediaType) {
    try {
      return await this.metadataManager.getMetadataByMediaType(mediaType);
    } catch (error) {
      console.error('Error getting media by type:', error);
      throw error;
    }
  }

  /**
   * Busca archivos multimedia por escena
   * @param {string} sceneId - ID de la escena
   * @returns {Promise<Array>} Lista de archivos multimedia
   */
  async getMediaByScene(sceneId) {
    try {
      return await this.metadataManager.getMetadataByScene(sceneId);
    } catch (error) {
      console.error('Error getting media by scene:', error);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas de archivos multimedia
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Estadísticas de archivos multimedia
   */
  async getMediaStats(projectId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener estadísticas reales de la base de datos
      const stats = await new Promise((resolve, reject) => {
        const sql = `
          SELECT 
            COUNT(*) as total_files,
            SUM(CASE WHEN media_type = 'image' THEN 1 ELSE 0 END) as images,
            SUM(CASE WHEN media_type = 'audio' THEN 1 ELSE 0 END) as audio_files,
            SUM(CASE WHEN media_type = 'video' THEN 1 ELSE 0 END) as video_files,
            SUM(size_bytes) as total_size_bytes
          FROM media_content 
          WHERE project_id = ? AND status = 'active'
        `;
        
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      // Convertir tamaño a formato legible
      const totalSize = stats.total_size_bytes || 0;
      const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
      
      return {
        project_id: projectId,
        total_files: stats.total_files || 0,
        images: stats.images || 0,
        audio_files: stats.audio_files || 0,
        video_files: stats.video_files || 0,
        total_size_bytes: totalSize,
        total_size_mb: parseFloat(sizeInMB),
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting media stats:', error);
      throw error;
    }
  }

  /**
   * Genera una miniatura para un archivo de imagen
   * @param {string} fileId - ID del archivo
   * @returns {Promise<Object>} Información de la miniatura generada
   */
  async generateThumbnail(fileId) {
    try {
      // En una implementación real, aquí se generaría una miniatura
      // Por ahora, simulamos la generación
      console.log('Generating thumbnail for file:', fileId);
      
      return {
        thumbnail_id: `thumb_${fileId}`,
        original_file_id: fileId,
        file_path: `/media/thumbnails/${fileId}.thumb.jpg`,
        width: 200,
        height: 200,
        created_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating thumbnail:', error);
      throw error;
    }
  }

  /**
   * Convierte un archivo a un formato diferente
   * @param {string} fileId - ID del archivo
   * @param {string} targetFormat - Formato objetivo
   * @returns {Promise<Object>} Información del archivo convertido
   */
  async convertMediaFile(fileId, targetFormat) {
    try {
      // En una implementación real, aquí se convertiría el archivo
      // Por ahora, simulamos la conversión
      console.log('Converting file', fileId, 'to format:', targetFormat);
      
      return {
        converted_file_id: `converted_${fileId}`,
        original_file_id: fileId,
        target_format: targetFormat,
        file_path: `/media/converted/${fileId}.${targetFormat}`,
        conversion_date: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error converting media file:', error);
      throw error;
    }
  }

  /**
   * Obtiene una lista de todos los archivos multimedia con sus metadatos
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de archivos multimedia
   */
  async listAllMedia(filters = {}) {
    try {
      // Validar filtros
      if (filters && typeof filters !== 'object') {
        throw new Error('Filtros inválidos: se requiere un objeto');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      let sql = `SELECT * FROM media_content WHERE status = 'active'`;
      const params = [];
      
      // Aplicar filtros si se proporcionan
      if (filters.project_id) {
        if (!ValidationUtils.isValidUUID(filters.project_id)) {
          throw new Error('ID de proyecto inválido: se requiere un UUID válido');
        }
        sql += ` AND project_id = ?`;
        params.push(filters.project_id);
      }
      
      if (filters.entity_id) {
        if (!ValidationUtils.isValidUUID(filters.entity_id)) {
          throw new Error('ID de entidad inválido: se requiere un UUID válido');
        }
        sql += ` AND entity_id = ?`;
        params.push(filters.entity_id);
      }
      
      if (filters.scene_id) {
        if (!ValidationUtils.isValidUUID(filters.scene_id)) {
          throw new Error('ID de escena inválido: se requiere un UUID válido');
        }
        sql += ` AND scene_id = ?`;
        params.push(filters.scene_id);
      }
      
      if (filters.media_type) {
        if (!ValidationUtils.isNonEmptyString(filters.media_type)) {
          throw new Error('Tipo de medio inválido: se requiere una cadena no vacía');
        }
        sql += ` AND media_type = ?`;
        params.push(filters.media_type);
      }
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      sql += ` ORDER BY created_at DESC`;
      
      const rows = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      // Deserializar metadatos desde JSON para cada fila
      const results = rows.map(row => {
        if (row.metadata) {
          row.metadata = JSON.parse(row.metadata);
        }
        return row;
      });
      
      return results;
    } catch (error) {
      console.error('Error listing all media:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva versión de un archivo multimedia
   * @param {string} fileId - ID del archivo
   * @param {Buffer} newFileBuffer - Contenido del nuevo archivo
   * @param {Object} versionInfo - Información de la versión
   * @returns {Promise<Object>} Información de la versión creada
   */
  async createMediaVersion(fileId, newFileBuffer, versionInfo) {
    try {
      // Validar entrada
      if (!ValidationUtils.isValidUUID(fileId)) {
        throw new Error('ID de archivo inválido: se requiere un UUID válido');
      }
      
      if (!newFileBuffer || !Buffer.isBuffer(newFileBuffer)) {
        throw new Error('Contenido de archivo inválido: se requiere un buffer válido');
      }
      
      if (!versionInfo || typeof versionInfo !== 'object') {
        throw new Error('Información de versión inválida: se requiere un objeto');
      }
      
      // Obtener metadatos del archivo original
      const metadata = await this.metadataManager.getMetadataById(fileId);
      
      if (!metadata) {
        throw new Error(`File with ID ${fileId} not found`);
      }
      
      // Crear la nueva versión usando el storage organizer para determinar la ubicación
      const versionPath = await this.storageOrganizer.organizeFileLocation({
        ...metadata,
        version_number: versionInfo.version_number
      });
      
      // Guardar la versión
      await this.fileManager.saveFile(versionPath, newFileBuffer);
      
      // Guardar metadatos de la versión
      const versionMetadata = await this.metadataManager.saveVersionMetadata({
        ...versionInfo,
        media_id: fileId,
        file_path: versionPath,
        file_size: newFileBuffer.length
      });
      
      return versionMetadata;
    } catch (error) {
      console.error('Error creating media version:', error);
      throw error;
    }
  }

  /**
   * Obtiene el historial de versiones de un archivo multimedia
   * @param {string} fileId - ID del archivo
   * @returns {Promise<Array>} Historial de versiones
   */
  async getMediaVersionHistory(fileId) {
    try {
      // Validar entrada
      if (!ValidationUtils.isValidUUID(fileId)) {
        throw new Error('ID de archivo inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_versions WHERE media_id = ? ORDER BY version_number ASC`;
      const params = [fileId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const rows = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      // Deserializar metadatos desde JSON para cada fila
      const versions = rows.map(row => {
        if (row.metadata) {
          row.metadata = JSON.parse(row.metadata);
        }
        return row;
      });
      
      return versions;
    } catch (error) {
      console.error('Error getting media version history:', error);
      throw error;
    }
  }
}

module.exports = { MediaService };