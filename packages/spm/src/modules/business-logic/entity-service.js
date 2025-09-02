// src/modules/business-logic/entity-service.js
// Servicio de entidades para el submódulo de lógica de negocio

const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const ValidationUtils = require('../../utils/validation-utils');

class EntityService {
  constructor(entityManager, versionManager, relationshipManager) {
    this.entityManager = entityManager;
    this.versionManager = versionManager;
    this.relationshipManager = relationshipManager;
    this.dbPath = path.join(__dirname, '..', '..', 'data', 'database.sqlite');
  }

  /**
   * Crea una nueva entidad
   * @param {Object} entityData - Datos de la entidad
   * @returns {Promise<Object>} La entidad creada
   */
  async createEntity(entityData) {
    try {
      return await this.entityManager.createEntity(entityData);
    } catch (error) {
      console.error('Error creating entity:', error);
      throw error;
    }
  }

  /**
   * Obtiene una entidad por su ID
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Object>} La entidad encontrada
   */
  async getEntityById(entityId) {
    try {
      return await this.entityManager.getEntityById(entityId);
    } catch (error) {
      console.error('Error getting entity:', error);
      throw error;
    }
  }

  /**
   * Actualiza una entidad existente
   * @param {string} entityId - ID de la entidad
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} La entidad actualizada
   */
  async updateEntity(entityId, updateData) {
    try {
      return await this.entityManager.updateEntity(entityId, updateData);
    } catch (error) {
      console.error('Error updating entity:', error);
      throw error;
    }
  }

  /**
   * Elimina una entidad (cambia su estado a 'deleted')
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteEntity(entityId) {
    try {
      return await this.entityManager.deleteEntity(entityId);
    } catch (error) {
      console.error('Error deleting entity:', error);
      throw error;
    }
  }

  /**
   * Lista entidades con filtros opcionales
   * @param {string} projectId - ID del proyecto
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de entidades
   */
  async listEntities(projectId, filters = {}) {
    try {
      return await this.entityManager.listEntities(projectId, filters);
    } catch (error) {
      console.error('Error listing entities:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva relación entre entidades
   * @param {Object} relationshipData - Datos de la relación
   * @returns {Promise<Object>} La relación creada
   */
  async createRelationship(relationshipData) {
    try {
      return await this.relationshipManager.createRelationship(relationshipData);
    } catch (error) {
      console.error('Error creating relationship:', error);
      throw error;
    }
  }

  /**
   * Obtiene una relación por su ID
   * @param {string} relationshipId - ID de la relación
   * @returns {Promise<Object>} La relación encontrada
   */
  async getRelationshipById(relationshipId) {
    try {
      return await this.relationshipManager.getRelationshipById(relationshipId);
    } catch (error) {
      console.error('Error getting relationship:', error);
      throw error;
    }
  }

  /**
   * Actualiza una relación existente
   * @param {string} relationshipId - ID de la relación
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} La relación actualizada
   */
  async updateRelationship(relationshipId, updateData) {
    try {
      return await this.relationshipManager.updateRelationship(relationshipId, updateData);
    } catch (error) {
      console.error('Error updating relationship:', error);
      throw error;
    }
  }

  /**
   * Elimina una relación
   * @param {string} relationshipId - ID de la relación
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteRelationship(relationshipId) {
    try {
      return await this.relationshipManager.deleteRelationship(relationshipId);
    } catch (error) {
      console.error('Error deleting relationship:', error);
      throw error;
    }
  }

  /**
   * Obtiene todas las relaciones de una entidad
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Array>} Lista de relaciones
   */
  async getEntityRelationships(entityId) {
    try {
      return await this.relationshipManager.getEntityRelationships(entityId);
    } catch (error) {
      console.error('Error getting entity relationships:', error);
      throw error;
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
      return await this.relationshipManager.getRelationshipsByType(projectId, relationType);
    } catch (error) {
      console.error('Error getting relationships by type:', error);
      throw error;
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
      return await this.relationshipManager.getRelationshipsBetweenEntities(fromEntityId, toEntityId);
    } catch (error) {
      console.error('Error getting relationships between entities:', error);
      throw error;
    }
  }

  /**
   * Obtiene entidades con sus relaciones
   * @param {string} projectId - ID del proyecto
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de entidades con sus relaciones
   */
  async getEntitiesWithRelationships(projectId, filters = {}) {
    try {
      // Validar entrada
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (filters && typeof filters !== 'object') {
        throw new Error('Filtros inválidos: se requiere un objeto');
      }
      
      // Obtener entidades
      const entities = await this.listEntities(projectId, filters);
      
      // Obtener relaciones para cada entidad
      const entitiesWithRelationships = [];
      
      for (const entity of entities) {
        const relationships = await this.getEntityRelationships(entity.id);
        entitiesWithRelationships.push({
          ...entity,
          relationships: relationships
        });
      }
      
      return entitiesWithRelationships;
    } catch (error) {
      console.error('Error getting entities with relationships:', error);
      throw error;
    }
  }

  /**
   * Busca entidades por nombre o descripción
   * @param {string} projectId - ID del proyecto
   * @param {string} searchTerm - Término de búsqueda
   * @returns {Promise<Array>} Lista de entidades que coinciden con la búsqueda
   */
  async searchEntities(projectId, searchTerm) {
    try {
      // Validar entrada
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isNonEmptyString(searchTerm)) {
        throw new Error('Término de búsqueda inválido: se requiere una cadena no vacía');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Realizar búsqueda en la base de datos
      const sql = `
        SELECT * FROM entities 
        WHERE project_id = ? 
        AND status = 'active'
        AND (name LIKE ? OR description LIKE ?)
        ORDER BY created_at DESC
      `;
      
      const params = [projectId, `%${searchTerm}%`, `%${searchTerm}%`];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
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
      
      console.log('Entities searched successfully:', entities.length);
      return entities;
    } catch (error) {
      console.error('Error searching entities:', error);
      throw new Error(`Fallo al buscar entidades: ${error.message}`);
    }
  }

  /**
   * Obtiene estadísticas de entidades de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Estadísticas de entidades
   */
  async getEntityStats(projectId) {
    try {
      // Validar entrada
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que el proyecto exista (esto validará el projectId)
      // No necesitamos el resultado, solo validar que exista
      const sqlCheck = 'SELECT id FROM projects WHERE id = ? AND status != "deleted"';
      const paramsCheck = [projectId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(paramsCheck[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const projectExists = await new Promise((resolve, reject) => {
        db.get(sqlCheck, paramsCheck, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(!!row);
          }
        });
      });
      
      if (!projectExists) {
        throw new Error(`Proyecto con ID ${projectId} no encontrado`);
      }
      
      // Obtener estadísticas reales de la base de datos
      const stats = await new Promise((resolve, reject) => {
        const sql = `
          SELECT 
            COUNT(*) as total_entities,
            SUM(CASE WHEN entity_type = 'character' THEN 1 ELSE 0 END) as characters,
            SUM(CASE WHEN entity_type = 'location' THEN 1 ELSE 0 END) as locations,
            SUM(CASE WHEN entity_type = 'object' THEN 1 ELSE 0 END) as objects,
            SUM(CASE WHEN entity_type = 'concept' THEN 1 ELSE 0 END) as concepts
          FROM entities 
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
      
      return {
        project_id: projectId,
        total_entities: stats.total_entities || 0,
        characters: stats.characters || 0,
        locations: stats.locations || 0,
        objects: stats.objects || 0,
        concepts: stats.concepts || 0,
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting entity stats:', error);
      throw new Error(`Fallo al obtener estadísticas de entidades: ${error.message}`);
    }
  }
}

module.exports = { EntityService };