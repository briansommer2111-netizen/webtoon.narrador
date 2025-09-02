// src/modules/chronological-database/relationship-manager.js
// Gestor de relaciones para el submódulo de base de datos cronológica

const { v4: uuidv4 } = require('uuid');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const ValidationUtils = require('../../utils/validation-utils');

class RelationshipManager {
  constructor(dbPath) {
    this.dbPath = dbPath;
  }

  /**
   * Crea una nueva relación entre entidades
   * @param {Object} relationshipData - Datos de la relación
   * @returns {Promise<Object>} La relación creada
   */
  async createRelationship(relationshipData) {
    try {
      // Validar datos de entrada usando utilidades de validación
      if (!relationshipData || typeof relationshipData !== 'object') {
        throw new Error('Datos de relación inválidos: se requiere un objeto');
      }
      
      const relationshipValidation = ValidationUtils.validateRelationshipData(relationshipData);
      if (!relationshipValidation.isValid) {
        throw new Error(`Datos de relación inválidos: ${relationshipValidation.errors.join(', ')}`);
      }
      
      // Validaciones adicionales específicas
      if (!ValidationUtils.isValidUUID(relationshipData.from_entity_id)) {
        throw new Error('ID de entidad origen inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isValidUUID(relationshipData.to_entity_id)) {
        throw new Error('ID de entidad destino inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isNonEmptyString(relationshipData.relation_type)) {
        throw new Error('Tipo de relación inválido: se requiere una cadena no vacía');
      }
      
      // Validar fuerza de relación si está presente
      if (relationshipData.strength !== undefined && 
          !ValidationUtils.isNonNegativeNumber(relationshipData.strength)) {
        throw new Error('Fuerza de relación inválida: se requiere un número no negativo');
      }
      
      // Validar que las entidades origen y destino no sean iguales
      if (relationshipData.from_entity_id === relationshipData.to_entity_id) {
        throw new Error('Las entidades origen y destino no pueden ser iguales');
      }
      
      // Validar longitud de campos
      if (relationshipData.description && 
          !ValidationUtils.isStringLengthValid(relationshipData.description, 0, 1000)) {
        throw new Error('Descripción de relación no puede exceder 1000 caracteres');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      const relationshipId = uuidv4();
      const now = new Date().toISOString();
      
      const sql = `INSERT INTO entity_relations 
        (id, from_entity_id, to_entity_id, relation_type, description, strength, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      
      const params = [
        relationshipId,
        relationshipData.from_entity_id,
        relationshipData.to_entity_id,
        relationshipData.relation_type,
        relationshipData.description || null,
        relationshipData.strength || 1.0,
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
      
      const relationship = { id: relationshipId, ...relationshipData, created_at: now, updated_at: now };
      console.log('Relationship created successfully:', relationship);
      return relationship;
    } catch (error) {
      console.error('Error creating relationship:', error);
      throw new Error(`Fallo al crear relación: ${error.message}`);
    }
  }

  /**
   * Obtiene una relación por su ID
   * @param {string} relationshipId - ID de la relación
   * @returns {Promise<Object>} La relación encontrada
   */
  async getRelationshipById(relationshipId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(relationshipId)) {
        throw new Error('ID de relación inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM entity_relations WHERE id = ?`;
      const params = [relationshipId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const relationship = await new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!relationship) {
        throw new Error(`Relación con ID ${relationshipId} no encontrada`);
      }
      
      console.log('Relationship retrieved successfully:', relationship);
      return relationship;
    } catch (error) {
      console.error('Error getting relationship:', error);
      throw new Error(`Fallo al obtener relación: ${error.message}`);
    }
  }

  /**
   * Actualiza una relación existente
   * @param {string} relationshipId - ID de la relación a actualizar
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} La relación actualizada
   */
  async updateRelationship(relationshipId, updateData) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(relationshipId)) {
        throw new Error('ID de relación inválido: se requiere un UUID válido');
      }
      
      if (!updateData || typeof updateData !== 'object') {
        throw new Error('Datos de actualización inválidos: se requiere un objeto');
      }
      
      // Validar campos específicos si están presentes
      if (updateData.description && 
          !ValidationUtils.isStringLengthValid(updateData.description, 0, 1000)) {
        throw new Error('Descripción de relación no puede exceder 1000 caracteres');
      }
      
      // Validar fuerza de relación si está presente
      if (updateData.strength !== undefined && 
          !ValidationUtils.isNonNegativeNumber(updateData.strength)) {
        throw new Error('Fuerza de relación inválida: se requiere un número no negativo');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener relación actual para verificar que exista
      const currentRelationship = await this.getRelationshipById(relationshipId);
      
      const now = new Date().toISOString();
      const fields = [];
      const params = [];
      
      // Construir dinámicamente la consulta de actualización con validación de campos permitidos
      const allowedFields = ['relation_type', 'description', 'strength'];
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
      params.push(relationshipId);
      
      // Validar todos los parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const sql = `UPDATE entity_relations SET ${fields.join(', ')} WHERE id = ?`;
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else if (this.changes === 0) {
            reject(new Error('No se encontró la relación para actualizar'));
          } else {
            resolve();
          }
        });
      });
      
      db.close();
      
      const updatedRelationship = { id: relationshipId, ...currentRelationship, ...updateData, updated_at: now };
      console.log('Relationship updated successfully:', updatedRelationship);
      return updatedRelationship;
    } catch (error) {
      console.error('Error updating relationship:', error);
      throw new Error(`Fallo al actualizar relación: ${error.message}`);
    }
  }

  /**
   * Elimina una relación
   * @param {string} relationshipId - ID de la relación a eliminar
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteRelationship(relationshipId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(relationshipId)) {
        throw new Error('ID de relación inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que la relación exista
      await this.getRelationshipById(relationshipId);
      
      const sql = `DELETE FROM entity_relations WHERE id = ?`;
      const params = [relationshipId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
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
      
      console.log('Relationship deleted successfully:', relationshipId);
      return result;
    } catch (error) {
      console.error('Error deleting relationship:', error);
      throw new Error(`Fallo al eliminar relación: ${error.message}`);
    }
  }

  /**
   * Obtiene todas las relaciones de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Array>} Lista de relaciones
   */
  async getEntityRelationships(entityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(entityId)) {
        throw new Error('ID de entidad inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM entity_relations 
        WHERE from_entity_id = ? OR to_entity_id = ?`;
      const params = [entityId, entityId];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const relationships = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      console.log('Entity relationships retrieved successfully:', relationships.length);
      return relationships;
    } catch (error) {
      console.error('Error getting entity relationships:', error);
      throw new Error(`Fallo al obtener relaciones de entidad: ${error.message}`);
    }
  }

  /**
   * Obtiene relaciones por tipo
   * @param {string} projectId - ID del proyecto
   * @param {string} relationType - Tipo de relación
   * @returns {Promise<Array>} Lista de relaciones del tipo especificado
   */
  async getRelationshipsByType(projectId, relationType) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isNonEmptyString(relationType)) {
        throw new Error('Tipo de relación inválido: se requiere una cadena no vacía');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT er.* FROM entity_relations er
        JOIN entities e ON er.from_entity_id = e.id
        WHERE e.project_id = ? AND er.relation_type = ?`;
      const params = [projectId, relationType];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const relationships = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      console.log('Relationships by type retrieved successfully:', relationships.length);
      return relationships;
    } catch (error) {
      console.error('Error getting relationships by type:', error);
      throw new Error(`Fallo al obtener relaciones por tipo: ${error.message}`);
    }
  }

  /**
   * Busca relaciones entre dos entidades específicas
   * @param {string} fromEntityId - ID de la entidad origen
   * @param {string} toEntityId - ID de la entidad destino
   * @returns {Promise<Array>} Lista de relaciones entre las entidades
   */
  async getRelationshipsBetweenEntities(fromEntityId, toEntityId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(fromEntityId)) {
        throw new Error('ID de entidad origen inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isValidUUID(toEntityId)) {
        throw new Error('ID de entidad destino inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT * FROM entity_relations 
        WHERE (from_entity_id = ? AND to_entity_id = ?) 
        OR (from_entity_id = ? AND to_entity_id = ?)`;
      const params = [fromEntityId, toEntityId, toEntityId, fromEntityId];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const relationships = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      console.log('Relationships between entities retrieved successfully:', relationships.length);
      return relationships;
    } catch (error) {
      console.error('Error getting relationships between entities:', error);
      throw new Error(`Fallo al obtener relaciones entre entidades: ${error.message}`);
    }
  }
}

module.exports = { RelationshipManager };