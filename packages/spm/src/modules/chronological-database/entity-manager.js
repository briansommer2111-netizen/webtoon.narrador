// src/modules/chronological-database/entity-manager.js
// Gestor de entidades para el submódulo de base de datos cronológica

const { v4: uuidv4 } = require('uuid');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const ValidationUtils = require('../../utils/validation-utils');

class EntityManager {
  constructor(dbPath) {
    this.dbPath = dbPath;
  }

  /**
   * Crea una nueva entidad
   * @param {Object} entityData - Datos de la entidad a crear
   * @returns {Promise<Object>} La entidad creada
   */
  async createEntity(entityData) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!entityData || typeof entityData !== 'object') {
        throw new Error('Datos de entidad inválidos: se requiere un objeto');
      }
      
      const entityValidation = ValidationUtils.validateEntityData(entityData);
      if (!entityValidation.isValid) {
        throw new Error(`Datos de entidad inválidos: ${entityValidation.errors.join(', ')}`);
      }
      
      // Validaciones adicionales específicas
      if (!ValidationUtils.isValidUUID(entityData.project_id)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isNonEmptyString(entityData.name)) {
        throw new Error('Nombre de entidad inválido: se requiere una cadena no vacía');
      }
      
      if (!ValidationUtils.isNonEmptyString(entityData.entity_type)) {
        throw new Error('Tipo de entidad inválido: se requiere una cadena no vacía');
      }
      
      // Validar longitud de campos
      if (entityData.name && !ValidationUtils.isStringLengthValid(entityData.name, 1, 255)) {
        throw new Error('Nombre de entidad debe tener entre 1 y 255 caracteres');
      }
      
      if (entityData.description && !ValidationUtils.isStringLengthValid(entityData.description, 0, 1000)) {
        throw new Error('Descripción de entidad no puede exceder 1000 caracteres');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      const entityId = uuidv4();
      const now = new Date().toISOString();
      
      const sql = `INSERT INTO entities 
        (id, project_id, name, entity_type, description, created_at, updated_at, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      
      const params = [
        entityId,
        entityData.project_id,
        entityData.name,
        entityData.entity_type,
        entityData.description || null,
        now,
        now,
        entityData.status || 'active'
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
      
      const entity = { id: entityId, ...entityData, created_at: now, updated_at: now };
      console.log('Entity created successfully:', entity);
      return entity;
    } catch (error) {
      console.error('Error creating entity:', error);
      throw new Error(`Fallo al crear entidad: ${error.message}`);
    }
  }

  /**
   * Obtiene una entidad por su ID
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Object>} La entidad encontrada
   */
  async getEntityById(entityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM entities WHERE id = ? AND status != 'deleted'`;
      const params = [entityId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const entity = await new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!entity) {
        throw new Error(`Entidad con ID ${entityId} no encontrada`);
      }
      
      console.log('Entity retrieved successfully:', entity);
      return entity;
    } catch (error) {
      console.error('Error getting entity:', error);
      throw new Error(`Fallo al obtener entidad: ${error.message}`);
    }
  }

  /**
   * Actualiza una entidad existente
   * @param {string} entityId - ID de la entidad a actualizar
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} La entidad actualizada
   */
  async updateEntity(entityId, updateData) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      if (!updateData || typeof updateData !== 'object') {
        throw new Error('Datos de actualización inválidos: se requiere un objeto');
      }
      
      // Validar campos específicos si están presentes
      if (updateData.name !== undefined && !ValidationUtils.isNonEmptyString(updateData.name)) {
        throw new Error('Nombre de entidad inválido: se requiere una cadena no vacía');
      }
      
      if (updateData.name && !ValidationUtils.isStringLengthValid(updateData.name, 1, 255)) {
        throw new Error('Nombre de entidad debe tener entre 1 y 255 caracteres');
      }
      
      if (updateData.description && !ValidationUtils.isStringLengthValid(updateData.description, 0, 1000)) {
        throw new Error('Descripción de entidad no puede exceder 1000 caracteres');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener entidad actual para verificar que exista
      const currentEntity = await this.getEntityById(entityId);
      
      const now = new Date().toISOString();
      const fields = [];
      const params = [];
      
      // Construir dinámicamente la consulta de actualización con validación de campos permitidos
      const allowedFields = ['name', 'entity_type', 'description', 'status'];
      for (const [key, value] of Object.entries(updateData)) {
        if (key !== 'id' && key !== 'created_at' && key !== 'updated_at' && allowedFields.includes(key)) {
          // Validar identificador de campo
          if (!ValidationUtils.isValidSQLIdentifier(key)) {
            throw new Error(`Campo inválido: ${key}`);
          }
          
          fields.push(`${key} = ?`);
          params.push(value);
        }
      }
      
      fields.push('updated_at = ?');
      params.push(now);
      params.push(entityId);
      
      // Validar todos los parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const sql = `UPDATE entities SET ${fields.join(', ')} WHERE id = ?`;
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else if (this.changes === 0) {
            reject(new Error('No se encontró la entidad para actualizar'));
          } else {
            resolve();
          }
        });
      });
      
      db.close();
      
      const updatedEntity = { id: entityId, ...currentEntity, ...updateData, updated_at: now };
      console.log('Entity updated successfully:', updatedEntity);
      return updatedEntity;
    } catch (error) {
      console.error('Error updating entity:', error);
      throw new Error(`Fallo al actualizar entidad: ${error.message}`);
    }
  }

  /**
   * Elimina una entidad (cambia su estado a 'deleted')
   * @param {string} entityId - ID de la entidad a eliminar
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteEntity(entityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que la entidad exista
      await this.getEntityById(entityId);
      
      const sql = `UPDATE entities SET status = 'deleted', updated_at = ? WHERE id = ?`;
      const params = [new Date().toISOString(), entityId];
      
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
      
      console.log('Entity deleted successfully:', entityId);
      return result;
    } catch (error) {
      console.error('Error deleting entity:', error);
      throw new Error(`Fallo al eliminar entidad: ${error.message}`);
    }
  }

  /**
   * Lista entidades de un proyecto
   * @param {string} projectId - ID del proyecto
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de entidades
   */
  async listEntities(projectId, filters = {}) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (filters && typeof filters !== 'object') {
        throw new Error('Filtros inválidos: se requiere un objeto');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      let sql = `SELECT * FROM entities WHERE project_id = ? AND status != 'deleted'`;
      const params = [projectId];
      
      // Aplicar filtros si se proporcionan con validación
      if (filters.entity_type) {
        if (!ValidationUtils.isNonEmptyString(filters.entity_type)) {
          throw new Error('Tipo de entidad inválido: se requiere una cadena no vacía');
        }
        sql += ` AND entity_type = ?`;
        params.push(filters.entity_type);
      }
      
      if (filters.status) {
        if (!ValidationUtils.isNonEmptyString(filters.status)) {
          throw new Error('Estado inválido: se requiere una cadena no vacía');
        }
        sql += ` AND status = ?`;
        params.push(filters.status);
      }
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      // Validar cláusula ORDER BY si se proporciona
      if (filters.orderBy) {
        const allowedColumns = ['created_at', 'updated_at', 'name', 'entity_type', 'status'];
        if (!ValidationUtils.isValidSQLOrderBy(filters.orderBy, allowedColumns)) {
          throw new Error('Cláusula ORDER BY inválida');
        }
        sql += ` ORDER BY ${filters.orderBy}`;
      } else {
        sql += ` ORDER BY created_at DESC`;
      }
      
      // Validar límite si se proporciona
      if (filters.limit !== undefined) {
        if (!ValidationUtils.isValidSQLLimit(filters.limit)) {
          throw new Error('Valor de límite inválido');
        }
        sql += ` LIMIT ?`;
        params.push(filters.limit);
      }
      
      // Validar offset si se proporciona
      if (filters.offset !== undefined) {
        if (!ValidationUtils.isValidSQLOffset(filters.offset)) {
          throw new Error('Valor de offset inválido');
        }
        sql += ` OFFSET ?`;
        params.push(filters.offset);
      }
      
      const entities = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      console.log('Entities listed successfully:', entities.length);
      return entities;
    } catch (error) {
      console.error('Error listing entities:', error);
      throw new Error(`Fallo al listar entidades: ${error.message}`);
    }
  }
}

module.exports = { EntityManager };