// src/modules/multimedia-storage/version-manager.js
// Gestor de versiones para assets multimedia

const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const sqlite3 = require('sqlite3').verbose();
const ValidationUtils = require('../../utils/validation-utils');

class VersionManager {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.versionsPath = path.join(__dirname, '..', '..', '..', 'media', 'versions');
  }

  /**
   * Crea una nueva versión de un asset
   * @param {string} originalFilePath - Ruta del archivo original
   * @param {Buffer} newFileBuffer - Contenido del nuevo archivo
   * @param {Object} versionInfo - Información de la versión
   * @returns {Promise<Object>} Información de la versión creada
   */
  async createVersion(originalFilePath, newFileBuffer, versionInfo) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!ValidationUtils.isSafeFilePath(originalFilePath)) {
        throw new Error('Ruta de archivo original inválida: contiene caracteres no seguros');
      }
      
      if (!newFileBuffer || !Buffer.isBuffer(newFileBuffer)) {
        throw new Error('Contenido de archivo nuevo inválido: se requiere un buffer válido');
      }
      
      if (!versionInfo || typeof versionInfo !== 'object') {
        throw new Error('Información de versión inválida: se requiere un objeto');
      }
      
      // Validar ID de archivo multimedia
      if (!versionInfo.media_id && !versionInfo.original_file_id) {
        throw new Error('ID de archivo multimedia inválido: se requiere un ID válido');
      }
      
      const mediaId = versionInfo.media_id || versionInfo.original_file_id;
      if (!ValidationUtils.isValidUUID(mediaId)) {
        throw new Error('ID de archivo multimedia inválido: se requiere un UUID válido');
      }
      
      // Validar número de versión si está presente
      if (versionInfo.version_number !== undefined && 
          !ValidationUtils.isPositiveNumber(versionInfo.version_number)) {
        throw new Error('Número de versión inválido: se requiere un número positivo');
      }
      
      // Validar tamaño de archivo
      if (versionInfo.size_bytes !== undefined && !ValidationUtils.isNonNegativeNumber(versionInfo.size_bytes)) {
        throw new Error('Tamaño de archivo inválido: se requiere un número no negativo');
      }
      
      // Generar ID de versión
      const versionId = uuidv4();
      
      // Obtener información del archivo original
      const fileName = path.basename(originalFilePath);
      const fileExtension = path.extname(fileName);
      const fileNameWithoutExt = path.basename(fileName, fileExtension);
      
      // Crear nombre de archivo de versión
      const versionFileName = `${fileNameWithoutExt}_v${versionInfo.version_number || '1'}${fileExtension}`;
      
      // Generar ruta de versión
      const versionPath = path.join(
        this.versionsPath,
        path.basename(path.dirname(originalFilePath)),
        fileNameWithoutExt,
        versionFileName
      );
      
      // Asegurar que el directorio exista
      await fs.ensureDir(path.dirname(versionPath));
      
      // Guardar la versión
      await fs.writeFile(versionPath, newFileBuffer);
      
      // Guardar metadatos de la versión en la base de datos
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `INSERT INTO media_versions 
        (id, media_id, version_number, file_path, file_name, metadata, valid_from, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      
      const metadataJson = versionInfo.metadata ? JSON.stringify(versionInfo.metadata) : null;
      
      const params = [
        versionId,
        mediaId,
        versionInfo.version_number || 1,
        versionPath,
        versionFileName,
        metadataJson,
        new Date().toISOString(),
        new Date().toISOString()
      ];
      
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
      
      // Retornar información de la versión
      return {
        version_id: versionId,
        version_path: versionPath,
        original_file_path: originalFilePath,
        version_number: versionInfo.version_number || 1,
        created_at: new Date().toISOString(),
        created_by: versionInfo.created_by || 'system',
        change_description: versionInfo.change_description || 'Version created',
        file_size: newFileBuffer.length
      };
    } catch (error) {
      console.error('Error creating version:', error);
      throw new Error(`Fallo al crear versión: ${error.message}`);
    }
  }

  /**
   * Obtiene el historial de versiones de un archivo
   * @param {string} mediaId - ID del archivo multimedia
   * @returns {Promise<Array>} Historial de versiones
   */
  async getVersionHistory(mediaId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(mediaId)) {
        throw new Error('ID de archivo multimedia inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_versions 
        WHERE media_id = ? 
        ORDER BY version_number ASC`;
      const params = [mediaId];
      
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
      
      console.log('Version history retrieved successfully for media ID:', mediaId);
      return versions;
    } catch (error) {
      console.error('Error getting version history:', error);
      throw new Error(`Fallo al obtener historial de versiones: ${error.message}`);
    }
  }

  /**
   * Restaura una versión específica de un archivo
   * @param {string} versionId - ID de la versión a restaurar
   * @param {string} originalFilePath - Ruta donde se restaurará el archivo
   * @returns {Promise<Object>} Información de la restauración
   */
  async restoreVersion(versionId, originalFilePath) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(versionId)) {
        throw new Error('ID de versión inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isSafeFilePath(originalFilePath)) {
        throw new Error('Ruta de archivo original inválida: contiene caracteres no seguros');
      }
      
      // Obtener información de la versión desde la base de datos
      const db = new sqlite3.Database(this.dbPath);
      
      const versionSql = `SELECT * FROM media_versions WHERE id = ?`;
      const versionRow = await new Promise((resolve, reject) => {
        db.get(versionSql, [versionId], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!versionRow) {
        throw new Error(`Version with ID ${versionId} not found`);
      }
      
      const versionPath = versionRow.file_path;
      
      // Verificar que la versión exista
      if (!(await fs.pathExists(versionPath))) {
        throw new Error(`Version file not found: ${versionPath}`);
      }
      
      // Verificar que el archivo original exista
      if (!(await fs.pathExists(originalFilePath))) {
        throw new Error(`Original file not found: ${originalFilePath}`);
      }
      
      // Crear backup de la versión actual
      const backupPath = `${originalFilePath}.backup_${Date.now()}`;
      await fs.copy(originalFilePath, backupPath);
      
      // Copiar la versión restaurada al archivo original
      await fs.copy(versionPath, originalFilePath);
      
      return {
        restored_version_id: versionId,
        restored_version_path: versionPath,
        original_file_path: originalFilePath,
        backup_path: backupPath,
        restored_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error restoring version:', error);
      throw new Error(`Fallo al restaurar versión: ${error.message}`);
    }
  }

  /**
   * Elimina una versión específica
   * @param {string} versionId - ID de la versión a eliminar
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteVersion(versionId) {
    try {
      // Validar entrada
      if (!versionId || typeof versionId !== 'string') {
        throw new Error('ID de versión inválido: se requiere una cadena no vacía');
      }
      
      // Obtener información de la versión desde la base de datos
      const db = new sqlite3.Database(this.dbPath);
      
      const versionSql = `SELECT * FROM media_versions WHERE id = ?`;
      const versionRow = await new Promise((resolve, reject) => {
        db.get(versionSql, [versionId], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!versionRow) {
        console.log('Version not found for deletion:', versionId);
        return false;
      }
      
      const versionPath = versionRow.file_path;
      
      // Eliminar el archivo de versión si existe
      let fileDeleted = false;
      if (await fs.pathExists(versionPath)) {
        await fs.remove(versionPath);
        fileDeleted = true;
      }
      
      // Eliminar los metadatos de la versión de la base de datos
      const db2 = new sqlite3.Database(this.dbPath);
      
      const deleteSql = `DELETE FROM media_versions WHERE id = ?`;
      const result = await new Promise((resolve, reject) => {
        db2.run(deleteSql, [versionId], function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.changes > 0);
          }
        });
      });
      
      db2.close();
      
      console.log('Version deleted successfully:', versionId);
      return result || fileDeleted;
    } catch (error) {
      console.error('Error deleting version:', error);
      throw new Error(`Fallo al eliminar versión: ${error.message}`);
    }
  }

  /**
   * Compara dos versiones de un archivo
   * @param {string} versionId1 - ID de la primera versión
   * @param {string} versionId2 - ID de la segunda versión
   * @returns {Promise<Object>} Resultados de la comparación
   */
  async compareVersions(versionId1, versionId2) {
    try {
      // Validar entrada
      if (!versionId1 || typeof versionId1 !== 'string') {
        throw new Error('ID de primera versión inválido: se requiere una cadena no vacía');
      }
      
      if (!versionId2 || typeof versionId2 !== 'string') {
        throw new Error('ID de segunda versión inválido: se requiere una cadena no vacía');
      }
      
      // Obtener información de ambas versiones desde la base de datos
      const db = new sqlite3.Database(this.dbPath);
      
      const versionSql = `SELECT * FROM media_versions WHERE id = ?`;
      
      const version1Row = await new Promise((resolve, reject) => {
        db.get(versionSql, [versionId1], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      const version2Row = await new Promise((resolve, reject) => {
        db.get(versionSql, [versionId2], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!version1Row || !version2Row) {
        throw new Error('One or both versions not found');
      }
      
      // Verificar que ambos archivos de versión existan
      const exists1 = await fs.pathExists(version1Row.file_path);
      const exists2 = await fs.pathExists(version2Row.file_path);
      
      if (!exists1 || !exists2) {
        throw new Error('One or both version files not found');
      }
      
      // Obtener estadísticas de ambos archivos
      const stats1 = await fs.stat(version1Row.file_path);
      const stats2 = await fs.stat(version2Row.file_path);
      
      return {
        version1: {
          id: versionId1,
          path: version1Row.file_path,
          size: stats1.size,
          modified_at: stats1.mtime,
          version_number: version1Row.version_number
        },
        version2: {
          id: versionId2,
          path: version2Row.file_path,
          size: stats2.size,
          modified_at: stats2.mtime,
          version_number: version2Row.version_number
        },
        size_difference: Math.abs(stats1.size - stats2.size),
        time_difference: Math.abs(stats1.mtime - stats2.mtime)
      };
    } catch (error) {
      console.error('Error comparing versions:', error);
      throw new Error(`Fallo al comparar versiones: ${error.message}`);
    }
  }

  /**
   * Limpia versiones antiguas
   * @param {number} daysOld - Número de días para considerar una versión como antigua
   * @returns {Promise<Object>} Resultados de la limpieza
   */
  async cleanupOldVersions(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      
      // Obtener versiones antiguas desde la base de datos
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM media_versions WHERE created_at < ?`;
      const rows = await new Promise((resolve, reject) => {
        db.all(sql, [cutoffDate.toISOString()], (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      let deletedCount = 0;
      
      // Eliminar cada versión antigua
      for (const row of rows) {
        try {
          // Eliminar el archivo de versión si existe
          if (await fs.pathExists(row.file_path)) {
            await fs.remove(row.file_path);
          }
          
          // Eliminar los metadatos de la base de datos
          const db2 = new sqlite3.Database(this.dbPath);
          
          const deleteSql = `DELETE FROM media_versions WHERE id = ?`;
          await new Promise((resolve, reject) => {
            db2.run(deleteSql, [row.id], function(err) {
              if (err) {
                reject(err);
              } else {
                resolve();
              }
            });
          });
          
          db2.close();
          
          deletedCount++;
        } catch (error) {
          console.error('Error deleting old version:', row.id, error);
        }
      }
      
      return {
        cleaned_before: cutoffDate.toISOString(),
        deleted_count: deletedCount
      };
    } catch (error) {
      console.error('Error cleaning up old versions:', error);
      throw new Error(`Fallo al limpiar versiones antiguas: ${error.message}`);
    }
  }
}

module.exports = { VersionManager };