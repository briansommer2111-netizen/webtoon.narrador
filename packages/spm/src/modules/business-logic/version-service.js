// src/modules/business-logic/version-service.js
// Servicio de versiones para el submódulo de lógica de negocio

const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const ValidationUtils = require('../../utils/validation-utils');

class VersionService {
  constructor(versionManager, relationshipManager) {
    this.versionManager = versionManager;
    this.relationshipManager = relationshipManager;
    this.dbPath = path.join(__dirname, '..', '..', 'data', 'database.sqlite');
  }

  /**
   * Crea una nueva versión de una entidad
   * @param {Object} versionData - Datos de la versión
   * @returns {Promise<Object>} La versión creada
   */
  async createEntityVersion(versionData) {
    try {
      return await this.versionManager.createEntityVersion(versionData.entity_id, versionData);
    } catch (error) {
      console.error('Error creating entity version:', error);
      throw error;
    }
  }

  /**
   * Obtiene la versión actual de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Object>} La versión actual
   */
  async getCurrentEntityVersion(entityId) {
    try {
      return await this.versionManager.getCurrentEntityVersion(entityId);
    } catch (error) {
      console.error('Error getting current entity version:', error);
      throw error;
    }
  }

  /**
   * Obtiene el historial completo de versiones de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Array>} Historial de versiones
   */
  async getEntityVersionHistory(entityId) {
    try {
      return await this.versionManager.getEntityVersionHistory(entityId);
    } catch (error) {
      console.error('Error getting entity version history:', error);
      throw error;
    }
  }

  /**
   * Invalida la versión actual de una entidad (establece valid_to)
   * @param {string} versionId - ID de la versión a invalidar
   * @returns {Promise<boolean>} Indica si la invalidación fue exitosa
   */
  async invalidateVersion(versionId) {
    try {
      return await this.versionManager.invalidateVersion(versionId);
    } catch (error) {
      console.error('Error invalidating version:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva versión de una relación
   * @param {Object} versionData - Datos de la versión
   * @returns {Promise<Object>} La versión creada
   */
  async createRelationVersion(versionData) {
    try {
      return await this.versionManager.createRelationVersion(versionData.relation_id, versionData);
    } catch (error) {
      console.error('Error creating relation version:', error);
      throw error;
    }
  }

  /**
   * Obtiene el historial completo de versiones de una relación
   * @param {string} relationId - ID de la relación
   * @returns {Promise<Array>} Historial de versiones
   */
  async getRelationVersionHistory(relationId) {
    try {
      return await this.versionManager.getRelationVersionHistory(relationId);
    } catch (error) {
      console.error('Error getting relation version history:', error);
      throw error;
    }
  }

  /**
   * Compara dos versiones de una entidad
   * @param {string} entityId - ID de la entidad
   * @param {number} version1 - Número de la primera versión
   * @param {number} version2 - Número de la segunda versión
   * @returns {Promise<Object>} Diferencias entre las versiones
   */
  async compareEntityVersions(entityId, version1, version2) {
    try {
      // En una implementación real, aquí se compararían las versiones
      // Por ahora, simulamos la comparación
      console.log('Comparing versions', version1, 'and', version2, 'of entity', entityId);
      
      return {
        entity_id: entityId,
        version_1: version1,
        version_2: version2,
        differences: [
          {
            field: 'description',
            version_1_value: 'Old description',
            version_2_value: 'New description'
          }
        ],
        compared_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error comparing entity versions:', error);
      throw error;
    }
  }

  /**
   * Restaura una entidad a una versión específica
   * @param {string} entityId - ID de la entidad
   * @param {number} versionNumber - Número de la versión a restaurar
   * @returns {Promise<Object>} La entidad restaurada
   */
  async restoreEntityToVersion(entityId, versionNumber) {
    try {
      // En una implementación real, aquí se restauraría la entidad
      // Por ahora, simulamos la restauración
      console.log('Restoring entity', entityId, 'to version', versionNumber);
      
      return {
        entity_id: entityId,
        restored_version: versionNumber,
        restored_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error restoring entity to version:', error);
      throw error;
    }
  }

  /**
   * Obtiene una lista de todas las versiones de todas las entidades de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Array>} Lista de todas las versiones
   */
  async getAllProjectVersions(projectId) {
    try {
      // En una implementación real, aquí se obtendrían todas las versiones
      // Por ahora, simulamos la obtención
      console.log('Getting all versions for project:', projectId);
      
      return [
        {
          id: 'version-1',
          entity_id: 'entity-1',
          version_number: 1,
          description: 'Initial version',
          valid_from: new Date().toISOString(),
          created_at: new Date().toISOString()
        }
      ];
    } catch (error) {
      console.error('Error getting all project versions:', error);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas de versiones de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Estadísticas de versiones
   */
  async getVersionStats(projectId) {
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
            COUNT(*) as total_versions,
            SUM(CASE WHEN entity_id IS NOT NULL THEN 1 ELSE 0 END) as entity_versions,
            SUM(CASE WHEN relation_id IS NOT NULL THEN 1 ELSE 0 END) as relation_versions
          FROM (
            SELECT entity_id, NULL as relation_id FROM entity_versions WHERE entity_id IN (
              SELECT id FROM entities WHERE project_id = ?
            )
            UNION ALL
            SELECT NULL as entity_id, relation_id FROM relation_versions WHERE relation_id IN (
              SELECT id FROM entity_relations WHERE from_entity_id IN (
                SELECT id FROM entities WHERE project_id = ?
              )
            )
          )
        `;
        
        db.get(sql, [projectId, projectId], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      return {
        project_id: projectId,
        total_versions: stats.total_versions || 0,
        entity_versions: stats.entity_versions || 0,
        relation_versions: stats.relation_versions || 0,
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting version stats:', error);
      throw error;
    }
  }

  /**
   * Limpia versiones antiguas manteniendo solo las N más recientes
   * @param {string} entityId - ID de la entidad
   * @param {number} keepVersions - Número de versiones a mantener
   * @returns {Promise<Object>} Resultados de la limpieza
   */
  async cleanupOldVersions(entityId, keepVersions) {
    try {
      // Validar entrada
      if (!entityId || typeof entityId !== 'string') {
        throw new Error('ID de entidad inválido: se requiere una cadena no vacía');
      }
      
      if (!keepVersions || typeof keepVersions !== 'number' || keepVersions < 0) {
        throw new Error('Número de versiones a mantener inválido: se requiere un número positivo');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener las versiones más recientes que queremos mantener
      const versionsToKeep = await new Promise((resolve, reject) => {
        const sql = `
          SELECT id FROM entity_versions 
          WHERE entity_id = ? 
          ORDER BY version_number DESC 
          LIMIT ?
        `;
        
        db.all(sql, [entityId, keepVersions], (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows.map(row => row.id));
          }
        });
      });
      
      // Eliminar las versiones antiguas
      let deletedCount = 0;
      if (versionsToKeep.length > 0) {
        const placeholders = versionsToKeep.map(() => '?').join(',');
        const sql = `
          DELETE FROM entity_versions 
          WHERE entity_id = ? 
          AND id NOT IN (${placeholders})
        `;
        
        const params = [entityId, ...versionsToKeep];
        
        deletedCount = await new Promise((resolve, reject) => {
          db.run(sql, params, function(err) {
            if (err) {
              reject(err);
            } else {
              resolve(this.changes);
            }
          });
        });
      }
      
      db.close();
      
      return {
        entity_id: entityId,
        kept_versions: versionsToKeep.length,
        deleted_versions: deletedCount,
        cleanup_date: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error cleaning up old versions:', error);
      throw new Error(`Fallo al limpiar versiones antiguas: ${error.message}`);
    }
  }

  /**
   * Exporta el historial de versiones de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Object>} Historial de versiones exportado
   */
  async exportEntityVersionHistory(entityId) {
    try {
      // Obtener el historial de versiones
      const versionHistory = await this.getEntityVersionHistory(entityId);
      
      // En una implementación real, aquí se exportaría el historial
      // Por ahora, simulamos la exportación
      console.log('Exporting version history for entity:', entityId);
      
      return {
        entity_id: entityId,
        version_history: versionHistory,
        export_date: new Date().toISOString(),
        format: 'json'
      };
    } catch (error) {
      console.error('Error exporting entity version history:', error);
      throw error;
    }
  }
}

module.exports = { VersionService };