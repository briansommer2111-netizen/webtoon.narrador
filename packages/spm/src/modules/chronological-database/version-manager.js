// src/modules/chronological-database/version-manager.js
// Gestor de versiones para el submódulo de base de datos cronológica

const { v4: uuidv4 } = require('uuid');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const ValidationUtils = require('../../utils/validation-utils');

class VersionManager {
  constructor(dbPath) {
    this.dbPath = dbPath;
  }

  /**
   * Crea una nueva versión de una entidad
   * @param {string} entityId - ID de la entidad
   * @param {Object} versionData - Datos de la versión
   * @returns {Promise<Object>} La versión creada
   */
  async createEntityVersion(entityId, versionData) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      if (!versionData || typeof versionData !== 'object') {
        throw new Error('Datos de versión inválidos: se requiere un objeto');
      }
      
      // Validar campos específicos si están presentes
      if (versionData.description && 
          !ValidationUtils.isStringLengthValid(versionData.description, 0, 1000)) {
        throw new Error('Descripción de versión no puede exceder 1000 caracteres');
      }
      
      // Validar número de versión si está presente
      if (versionData.version_number !== undefined && 
          !ValidationUtils.isPositiveNumber(versionData.version_number)) {
        throw new Error('Número de versión inválido: se requiere un número positivo');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      const versionId = uuidv4();
      const now = new Date().toISOString();
      
      // Obtener el número de versión más alto para esta entidad
      let nextVersionNumber = 1;
      if (!versionData.version_number) {
        const latestVersion = await new Promise((resolve, reject) => {
          db.get('SELECT MAX(version_number) as max_version FROM entity_versions WHERE entity_id = ?', 
                 [entityId], (err, row) => {
            if (err) {
              reject(err);
            } else {
              resolve(row);
            }
          });
        });
        
        nextVersionNumber = latestVersion && latestVersion.max_version ? latestVersion.max_version + 1 : 1;
      } else {
        nextVersionNumber = versionData.version_number;
      }
      
      const sql = `INSERT INTO entity_versions 
        (id, entity_id, version_number, description, attributes, valid_from, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      
      // Serializar los atributos a JSON
      const attributesJson = versionData.attributes ? JSON.stringify(versionData.attributes) : null;
      
      const params = [
        versionId,
        entityId,
        nextVersionNumber,
        versionData.description || null,
        attributesJson,
        now,
        versionData.created_by || 'system',
        now
      ];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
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
      
      const version = { 
        id: versionId, 
        entity_id: entityId, 
        version_number: nextVersionNumber, 
        ...versionData, 
        valid_from: now, 
        created_at: now 
      };
      
      console.log('Entity version created successfully:', version);
      return version;
    } catch (error) {
      console.error('Error creating entity version:', error);
      throw new Error(`Fallo al crear versión de entidad: ${error.message}`);
    }
  }

  /**
   * Obtiene la versión actual de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Object>} La versión actual
   */
  async getCurrentEntityVersion(entityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM entity_versions 
        WHERE entity_id = ? 
        ORDER BY version_number DESC 
        LIMIT 1`;
      const params = [entityId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const row = await new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      // Deserializar los atributos desde JSON
      if (row && row.attributes) {
        row.attributes = JSON.parse(row.attributes);
      }
      
      console.log('Current entity version retrieved successfully:', row);
      return row;
    } catch (error) {
      console.error('Error getting current entity version:', error);
      throw new Error(`Fallo al obtener versión actual de entidad: ${error.message}`);
    }
  }

  /**
   * Obtiene el historial completo de versiones de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Array>} Historial de versiones
   */
  async getEntityVersionHistory(entityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM entity_versions 
        WHERE entity_id = ? 
        ORDER BY version_number ASC`;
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
      
      // Deserializar los atributos desde JSON para cada versión
      const versions = rows.map(row => {
        if (row.attributes) {
          row.attributes = JSON.parse(row.attributes);
        }
        return row;
      });
      
      console.log('Entity version history retrieved successfully:', versions.length);
      return versions;
    } catch (error) {
      console.error('Error getting entity version history:', error);
      throw new Error(`Fallo al obtener historial de versiones de entidad: ${error.message}`);
    }
  }

  /**
   * Invalida la versión actual de una entidad (establece valid_to)
   * @param {string} versionId - ID de la versión a invalidar
   * @returns {Promise<boolean>} Indica si la invalidación fue exitosa
   */
  async invalidateVersion(versionId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(versionId)) {
        throw new Error('ID de versión inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que la versión exista
      const version = await new Promise((resolve, reject) => {
        db.get('SELECT * FROM entity_versions WHERE id = ?', [versionId], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      if (!version) {
        throw new Error(`Versión con ID ${versionId} no encontrada`);
      }
      
      const sql = `UPDATE entity_versions SET valid_to = ? WHERE id = ?`;
      const params = [new Date().toISOString(), versionId];
      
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
      
      console.log('Version invalidated successfully:', versionId);
      return result;
    } catch (error) {
      console.error('Error invalidating version:', error);
      throw new Error(`Fallo al invalidar versión: ${error.message}`);
    }
  }

  /**
   * Crea una nueva versión de una relación
   * @param {string} relationId - ID de la relación
   * @param {Object} versionData - Datos de la versión
   * @returns {Promise<Object>} La versión creada
   */
  async createRelationVersion(relationId, versionData) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(relationId)) {
        throw new Error('ID de relación inválido: se requiere un UUID válido');
      }
      
      if (!versionData || typeof versionData !== 'object') {
        throw new Error('Datos de versión inválidos: se requiere un objeto');
      }
      
      // Validar campos específicos si están presentes
      if (versionData.description && 
          !ValidationUtils.isStringLengthValid(versionData.description, 0, 1000)) {
        throw new Error('Descripción de versión no puede exceder 1000 caracteres');
      }
      
      // Validar fuerza de relación si está presente
      if (versionData.strength !== undefined && 
          !ValidationUtils.isNonNegativeNumber(versionData.strength)) {
        throw new Error('Fuerza de relación inválida: se requiere un número no negativo');
      }
      
      // Validar número de versión si está presente
      if (versionData.version_number !== undefined && 
          !ValidationUtils.isPositiveNumber(versionData.version_number)) {
        throw new Error('Número de versión inválido: se requiere un número positivo');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      const versionId = uuidv4();
      const now = new Date().toISOString();
      
      // Obtener el número de versión más alto para esta relación
      let nextVersionNumber = 1;
      if (!versionData.version_number) {
        const latestVersion = await new Promise((resolve, reject) => {
          db.get('SELECT MAX(version_number) as max_version FROM relation_versions WHERE relation_id = ?', 
                 [relationId], (err, row) => {
            if (err) {
              reject(err);
            } else {
              resolve(row);
            }
          });
        });
        
        nextVersionNumber = latestVersion && latestVersion.max_version ? latestVersion.max_version + 1 : 1;
      } else {
        nextVersionNumber = versionData.version_number;
      }
      
      const sql = `INSERT INTO relation_versions 
        (id, relation_id, version_number, description, strength, valid_from, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`;
      
      const params = [
        versionId,
        relationId,
        nextVersionNumber,
        versionData.description || null,
        versionData.strength || null,
        now,
        now
      ];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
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
      
      const version = { 
        id: versionId, 
        relation_id: relationId, 
        version_number: nextVersionNumber, 
        ...versionData, 
        valid_from: now, 
        created_at: now 
      };
      
      console.log('Relation version created successfully:', version);
      return version;
    } catch (error) {
      console.error('Error creating relation version:', error);
      throw new Error(`Fallo al crear versión de relación: ${error.message}`);
    }
  }

  /**
   * Obtiene el historial completo de versiones de una relación
   * @param {string} relationId - ID de la relación
   * @returns {Promise<Array>} Historial de versiones
   */
  async getRelationVersionHistory(relationId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(relationId)) {
        throw new Error('ID de relación inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM relation_versions 
        WHERE relation_id = ? 
        ORDER BY version_number ASC`;
      const params = [relationId];
      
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
      
      console.log('Relation version history retrieved successfully:', rows.length);
      return rows;
    } catch (error) {
      console.error('Error getting relation version history:', error);
      throw new Error(`Fallo al obtener historial de versiones de relación: ${error.message}`);
    }
  }
}

module.exports = { VersionManager };