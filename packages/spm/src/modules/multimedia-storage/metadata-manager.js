// src/modules/multimedia-storage/metadata-manager.js
// Gestor de metadatos para el submódulo de gestión de archivos multimedia

const { v4: uuidv4 } = require('uuid');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const ValidationUtils = require('../../utils/validation-utils');

class MetadataManager {
  constructor(dbPath) {
    this.dbPath = dbPath;
  }

  /**
   * Guarda metadatos de un archivo multimedia
   * @param {Object} fileData - Datos del archivo
   * @param {string} filePath - Ruta del archivo
   * @returns {Promise<Object>} Metadatos guardados
   */
  async saveMetadata(fileData, filePath) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!fileData || typeof fileData !== 'object') {
        throw new Error('Datos de archivo inválidos: se requiere un objeto');
      }
      
      const mediaValidation = ValidationUtils.validateMediaData(fileData);
      if (!mediaValidation.isValid) {
        throw new Error(`Datos de archivo inválidos: ${mediaValidation.errors.join(', ')}`);
      }
      
      // Validar ruta de archivo
      if (!ValidationUtils.isSafeFilePath(filePath)) {
        throw new Error('Ruta de archivo inválida: contiene caracteres no seguros');
      }
      
      // Validar ID de proyecto si está presente
      if (fileData.project_id && !ValidationUtils.isValidUUID(fileData.project_id)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      // Validar ID de entidad si está presente
      if (fileData.entity_id && !ValidationUtils.isValidUUID(fileData.entity_id)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      // Validar ID de escena si está presente
      if (fileData.scene_id && !ValidationUtils.isValidUUID(fileData.scene_id)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      // Validar tipo MIME si está presente
      if (fileData.mime_type && !ValidationUtils.isValidMimeType(fileData.mime_type)) {
        throw new Error('Tipo MIME inválido: formato no reconocido');
      }
      
      // Validar tamaño de archivo
      if (fileData.size_bytes !== undefined && !ValidationUtils.isNonNegativeNumber(fileData.size_bytes)) {
        throw new Error('Tamaño de archivo inválido: se requiere un número no negativo');
      }
      
      // Validar duración si está presente
      if (fileData.duration_seconds !== undefined && !ValidationUtils.isNonNegativeNumber(fileData.duration_seconds)) {
        throw new Error('Duración inválida: se requiere un número no negativo');
      }
      
      const metadataId = fileData.id || uuidv4();
      const now = new Date().toISOString();
      
      // Serializar metadatos a JSON
      const metadataJson = fileData.metadata ? JSON.stringify(fileData.metadata) : null;
      
      const sql = `INSERT INTO media_content 
        (id, project_id, entity_id, scene_id, media_type, file_path, file_name, 
         mime_type, size_bytes, duration_seconds, metadata, created_at, updated_at, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      
      const params = [
        metadataId,
        fileData.project_id || null,
        fileData.entity_id || null,
        fileData.scene_id || null,
        fileData.media_type || 'unknown',
        filePath,
        fileData.file_name || path.basename(filePath),
        fileData.mime_type || 'application/octet-stream',
        fileData.size_bytes || 0,
        fileData.duration_seconds || null,
        metadataJson,
        now,
        now,
        fileData.status || 'active'
      ];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this);
          }
        });
      });
      
      db.close();
      
      const metadata = {
        id: metadataId,
        file_path: filePath,
        file_name: fileData.file_name || path.basename(filePath),
        media_type: fileData.media_type || 'unknown',
        project_id: fileData.project_id || null,
        entity_id: fileData.entity_id || null,
        scene_id: fileData.scene_id || null,
        mime_type: fileData.mime_type || 'application/octet-stream',
        size_bytes: fileData.size_bytes || 0,
        duration_seconds: fileData.duration_seconds || null,
        metadata: fileData.metadata || {},
        created_at: now,
        updated_at: now,
        status: fileData.status || 'active'
      };
      
      console.log('Metadata saved successfully for file:', filePath);
      return metadata;
    } catch (error) {
      console.error('Error saving metadata:', error);
      throw new Error(`Fallo al guardar metadatos: ${error.message}`);
    }
  }

  /**
   * Guarda metadatos de una versión de archivo multimedia
   * @param {Object} versionData - Datos de la versión
   * @returns {Promise<Object>} Metadatos de la versión guardados
   */
  async saveVersionMetadata(versionData) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!versionData || typeof versionData !== 'object') {
        throw new Error('Datos de versión inválidos: se requiere un objeto');
      }
      
      // Validar ID de archivo multimedia
      if (!versionData.media_id && !versionData.original_file_id) {
        throw new Error('ID de archivo multimedia inválido: se requiere un ID válido');
      }
      
      const mediaId = versionData.media_id || versionData.original_file_id;
      if (!ValidationUtils.isValidUUID(mediaId)) {
        throw new Error('ID de archivo multimedia inválido: se requiere un UUID válido');
      }
      
      // Validar número de versión si está presente
      if (versionData.version_number !== undefined && 
          !ValidationUtils.isPositiveNumber(versionData.version_number)) {
        throw new Error('Número de versión inválido: se requiere un número positivo');
      }
      
      // Validar ruta de archivo de versión si está presente
      if (versionData.version_path && !ValidationUtils.isSafeFilePath(versionData.version_path)) {
        throw new Error('Ruta de archivo de versión inválida: contiene caracteres no seguros');
      }
      
      const versionId = versionData.version_id || uuidv4();
      const now = new Date().toISOString();
      
      // Serializar metadatos a JSON
      const metadataJson = versionData.metadata ? JSON.stringify(versionData.metadata) : null;
      
      const sql = `INSERT INTO media_versions 
        (id, media_id, version_number, file_path, file_name, metadata, valid_from, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      
      const params = [
        versionId,
        mediaId,
        versionData.version_number || 1,
        versionData.version_path || versionData.file_path,
        versionData.version_file || versionData.file_name,
        metadataJson,
        now,
        now
      ];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this);
          }
        });
      });
      
      db.close();
      
      const versionMetadata = {
        id: versionId,
        media_id: mediaId,
        version_number: versionData.version_number || 1,
        file_path: versionData.version_path || versionData.file_path,
        file_name: versionData.version_file || versionData.file_name,
        metadata: versionData.metadata || {},
        valid_from: now,
        created_at: now
      };
      
      console.log('Version metadata saved successfully for version:', versionId);
      return versionMetadata;
    } catch (error) {
      console.error('Error saving version metadata:', error);
      throw new Error(`Fallo al guardar metadatos de versión: ${error.message}`);
    }
  }

  /**
   * Obtiene metadatos por ID
   * @param {string} metadataId - ID de los metadatos
   * @returns {Promise<Object>} Metadatos encontrados
   */
  async getMetadataById(metadataId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(metadataId)) {
        throw new Error('ID de metadatos inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_content WHERE id = ? AND status != 'deleted'`;
      const params = [metadataId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const metadata = await new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!metadata) {
        throw new Error(`Metadatos con ID ${metadataId} no encontrados`);
      }
      
      // Deserializar metadatos desde JSON
      if (metadata.metadata) {
        metadata.metadata = JSON.parse(metadata.metadata);
      }
      
      console.log('Metadata retrieved successfully for ID:', metadataId);
      return metadata;
    } catch (error) {
      console.error('Error retrieving metadata:', error);
      throw new Error(`Fallo al obtener metadatos: ${error.message}`);
    }
  }

  /**
   * Actualiza metadatos existentes
   * @param {string} metadataId - ID de los metadatos
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} Metadatos actualizados
   */
  async updateMetadata(metadataId, updateData) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(metadataId)) {
        throw new Error('ID de metadatos inválido: se requiere un UUID válido');
      }
      
      if (!updateData || typeof updateData !== 'object') {
        throw new Error('Datos de actualización inválidos: se requiere un objeto');
      }
      
      // Validar campos específicos si están presentes
      if (updateData.project_id && !ValidationUtils.isValidUUID(updateData.project_id)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (updateData.entity_id && !ValidationUtils.isValidUUID(updateData.entity_id)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      if (updateData.scene_id && !ValidationUtils.isValidUUID(updateData.scene_id)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      if (updateData.mime_type && !ValidationUtils.isValidMimeType(updateData.mime_type)) {
        throw new Error('Tipo MIME inválido: formato no reconocido');
      }
      
      if (updateData.size_bytes !== undefined && !ValidationUtils.isNonNegativeNumber(updateData.size_bytes)) {
        throw new Error('Tamaño de archivo inválido: se requiere un número no negativo');
      }
      
      if (updateData.duration_seconds !== undefined && !ValidationUtils.isNonNegativeNumber(updateData.duration_seconds)) {
        throw new Error('Duración inválida: se requiere un número no negativo');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener metadatos actuales para verificar que existan
      const currentMetadata = await this.getMetadataById(metadataId);
      
      const now = new Date().toISOString();
      const fields = [];
      const params = [];
      
      // Construir dinámicamente la consulta de actualización con validación de campos permitidos
      const allowedFields = [
        'project_id', 'entity_id', 'scene_id', 'media_type', 'file_path', 'file_name',
        'mime_type', 'size_bytes', 'duration_seconds', 'metadata', 'status'
      ];
      
      for (const [key, value] of Object.entries(updateData)) {
        if (key !== 'id' && key !== 'created_at' && key !== 'updated_at' && allowedFields.includes(key)) {
          // Validar identificador de campo
          if (!ValidationUtils.isValidSQLIdentifier(key)) {
            throw new Error(`Campo inválido: ${key}`);
          }
          
          // Serializar metadatos a JSON si es necesario
          const processedValue = key === 'metadata' && typeof value === 'object' ? 
            JSON.stringify(value) : value;
          fields.push(`${key} = ?`);
          params.push(processedValue);
        }
      }
      
      fields.push('updated_at = ?');
      params.push(now);
      params.push(metadataId);
      
      // Validar todos los parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const sql = `UPDATE media_content SET ${fields.join(', ')} WHERE id = ?`;
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else if (this.changes === 0) {
            reject(new Error('No se encontraron metadatos para actualizar'));
          } else {
            resolve();
          }
        });
      });
      
      db.close();
      
      const updatedMetadata = { id: metadataId, ...currentMetadata, ...updateData, updated_at: now };
      
      // Deserializar metadatos desde JSON si es necesario
      if (updatedMetadata.metadata && typeof updatedMetadata.metadata === 'string') {
        updatedMetadata.metadata = JSON.parse(updatedMetadata.metadata);
      }
      
      console.log('Metadata updated successfully for ID:', metadataId);
      return updatedMetadata;
    } catch (error) {
      console.error('Error updating metadata:', error);
      throw new Error(`Fallo al actualizar metadatos: ${error.message}`);
    }
  }

  /**
   * Elimina metadatos (cambia su estado a 'deleted')
   * @param {string} metadataId - ID de los metadatos
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteMetadata(metadataId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(metadataId)) {
        throw new Error('ID de metadatos inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que los metadatos existan
      await this.getMetadataById(metadataId);
      
      const sql = `UPDATE media_content SET status = 'deleted', updated_at = ? WHERE id = ?`;
      const params = [new Date().toISOString(), metadataId];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const result = await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.changes > 0);
          }
        });
      });
      
      db.close();
      
      if (result) {
        console.log('Metadata deleted successfully for ID:', metadataId);
      } else {
        console.log('Metadata not found for deletion:', metadataId);
      }
      
      return result;
    } catch (error) {
      console.error('Error deleting metadata:', error);
      throw new Error(`Fallo al eliminar metadatos: ${error.message}`);
    }
  }

  /**
   * Busca metadatos por proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Array>} Lista de metadatos
   */
  async getMetadataByProject(projectId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_content WHERE project_id = ? AND status != 'deleted' ORDER BY created_at DESC`;
      const params = [projectId];
      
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
      const metadataList = rows.map(row => {
        if (row.metadata) {
          row.metadata = JSON.parse(row.metadata);
        }
        return row;
      });
      
      console.log('Metadata retrieved successfully for project:', projectId);
      return metadataList;
    } catch (error) {
      console.error('Error retrieving metadata by project:', error);
      throw new Error(`Fallo al obtener metadatos por proyecto: ${error.message}`);
    }
  }

  /**
   * Busca metadatos por entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Array>} Lista de metadatos
   */
  async getMetadataByEntity(entityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_content WHERE entity_id = ? AND status != 'deleted' ORDER BY created_at DESC`;
      const params = [entityId];
      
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
      const results = rows.map(row => {
        if (row.metadata) {
          row.metadata = JSON.parse(row.metadata);
        }
        return row;
      });
      
      console.log('Metadata retrieved successfully for entity:', entityId);
      return results;
    } catch (error) {
      console.error('Error retrieving metadata by entity:', error);
      throw new Error(`Fallo al obtener metadatos por entidad: ${error.message}`);
    }
  }

  /**
   * Busca metadatos por tipo de medio
   * @param {string} mediaType - Tipo de medio
   * @returns {Promise<Array>} Lista de metadatos
   */
  async getMetadataByMediaType(mediaType) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isNonEmptyString(mediaType)) {
        throw new Error('Tipo de medio inválido: se requiere una cadena no vacía');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_content WHERE media_type = ? AND status != 'deleted' ORDER BY created_at DESC`;
      const params = [mediaType];
      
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
      const results = rows.map(row => {
        if (row.metadata) {
          row.metadata = JSON.parse(row.metadata);
        }
        return row;
      });
      
      console.log('Metadata retrieved successfully for media type:', mediaType);
      return results;
    } catch (error) {
      console.error('Error retrieving metadata by media type:', error);
      throw new Error(`Fallo al obtener metadatos por tipo de medio: ${error.message}`);
    }
  }

  /**
   * Busca metadatos por escena
   * @param {string} sceneId - ID de la escena
   * @returns {Promise<Array>} Lista de metadatos
   */
  async getMetadataByScene(sceneId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(sceneId)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_content WHERE scene_id = ? AND status != 'deleted' ORDER BY created_at DESC`;
      const params = [sceneId];
      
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
      const results = rows.map(row => {
        if (row.metadata) {
          row.metadata = JSON.parse(row.metadata);
        }
        return row;
      });
      
      console.log('Metadata retrieved successfully for scene:', sceneId);
      return results;
    } catch (error) {
      console.error('Error retrieving metadata by scene:', error);
      throw new Error(`Fallo al obtener metadatos por escena: ${error.message}`);
    }
  }
}

module.exports = { MetadataManager };