// src/editors/metadata-editor.js
// Editor de metadatos para el módulo RECM

const ValidationUtils = require('../utils/validation-utils');

class MetadataEditor {
  constructor(spmAdapter, versionManager, config = {}) {
    this.spmAdapter = spmAdapter;
    this.versionManager = versionManager;
    this.config = config;
  }

  /**
   * Inicializa el editor de metadatos
   */
  async initialize() {
    try {
      console.log('Inicializando editor de metadatos...');
      console.log('Editor de metadatos inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando editor de metadatos:', error);
      throw error;
    }
  }

  /**
   * Cierra el editor de metadatos
   */
  async close() {
    try {
      console.log('Cerrando editor de metadatos...');
      console.log('Editor de metadatos cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando editor de metadatos:', error);
      throw error;
    }
  }

  /**
   * Actualiza los metadatos de un elemento
   * @param {string} elementId - ID del elemento
   * @param {Object} metadata - Nuevos metadatos
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async updateMetadata(elementId, metadata, options = {}) {
    try {
      console.log(`Actualizando metadatos del elemento ${elementId}`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(elementId)) {
        throw new Error('ID de elemento inválido: se requiere un UUID válido');
      }
      
      const metadataValidation = ValidationUtils.validateMetadata(metadata);
      if (!metadataValidation.isValid) {
        throw new Error(`Metadatos inválidos: ${metadataValidation.errors.join(', ')}`);
      }
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(elementId, {
          description: 'Actualización de metadatos',
          operation: 'metadata_update'
        });
      }
      
      // Obtener elemento actual
      const currentElement = await this.spmAdapter.getElement(elementId);
      
      // Combinar metadatos existentes con nuevos
      const updatedMetadata = {
        ...currentElement.metadata,
        ...metadata
      };
      
      // Actualizar en SPM
      const updateResult = await this.spmAdapter.updateElement(elementId, {
        metadata: updatedMetadata
      });
      
      return {
        success: true,
        element_id: elementId,
        updated_metadata: updatedMetadata,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error actualizando metadatos del elemento ${elementId}:`, error);
      throw error;
    }
  }

  /**
   * Reorganiza el orden de las escenas en un capítulo
   * @param {string} chapterId - ID del capítulo
   * @param {Array} sceneOrder - Nuevo orden de escenas
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async reorderScenes(chapterId, sceneOrder, options = {}) {
    try {
      console.log(`Reorganizando escenas del capítulo ${chapterId}`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(chapterId)) {
        throw new Error('ID de capítulo inválido: se requiere un UUID válido');
      }
      
      const sceneOrderValidation = ValidationUtils.validateSceneReorder(sceneOrder);
      if (!sceneOrderValidation.isValid) {
        throw new Error(`Orden de escenas inválido: ${sceneOrderValidation.errors.join(', ')}`);
      }
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(chapterId, {
          description: 'Reorganización de escenas',
          operation: 'scene_reorder'
        });
      }
      
      // Obtener el capítulo actual
      const currentChapter = await this.spmAdapter.getElement(chapterId);
      
      // Actualizar el orden de escenas
      const updatedChapter = {
        ...currentChapter,
        scene_order: sceneOrder,
        metadata: {
          ...currentChapter.metadata,
          last_scene_reorder: new Date().toISOString()
        }
      };
      
      // Actualizar en SPM
      const updateResult = await this.spmAdapter.updateElement(chapterId, updatedChapter);
      
      return {
        success: true,
        chapter_id: chapterId,
        new_scene_order: sceneOrder,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error reorganizando escenas del capítulo ${chapterId}:`, error);
      throw error;
    }
  }

  /**
   * Actualiza la duración de una escena
   * @param {string} sceneId - ID de la escena
   * @param {number} duration - Nueva duración en segundos
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async updateSceneDuration(sceneId, duration, options = {}) {
    try {
      console.log(`Actualizando duración de la escena ${sceneId} a ${duration} segundos`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(sceneId)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      const durationValidation = ValidationUtils.validateDuration(duration);
      if (!durationValidation.isValid) {
        throw new Error(`Duración inválida: ${durationValidation.errors.join(', ')}`);
      }
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(sceneId, {
          description: `Actualización de duración a ${duration} segundos`,
          operation: 'duration_update'
        });
      }
      
      // Obtener elemento actual
      const currentElement = await this.spmAdapter.getElement(sceneId);
      
      // Actualizar duración en metadatos
      const updatedMetadata = {
        ...currentElement.metadata,
        duration: duration
      };
      
      // Actualizar en SPM
      const updateResult = await this.spmAdapter.updateElement(sceneId, {
        metadata: updatedMetadata
      });
      
      return {
        success: true,
        scene_id: sceneId,
        new_duration: duration,
        updated_metadata: updatedMetadata,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error actualizando duración de la escena ${sceneId}:`, error);
      throw error;
    }
  }

  /**
   * Actualiza la descripción de una entidad
   * @param {string} entityId - ID de la entidad
   * @param {string} description - Nueva descripción
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async updateEntityDescription(entityId, description, options = {}) {
    try {
      console.log(`Actualizando descripción de la entidad ${entityId}`);
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(entityId, {
          description: 'Actualización de descripción de entidad',
          operation: 'entity_description_update'
        });
      }
      
      // Obtener elemento actual
      const currentElement = await this.spmAdapter.getElement(entityId);
      
      // Actualizar descripción
      const updatedData = {
        ...currentElement,
        description: description,
        metadata: {
          ...currentElement.metadata,
          last_description_update: new Date().toISOString()
        }
      };
      
      // Actualizar en SPM
      const updateResult = await this.spmAdapter.updateElement(entityId, updatedData);
      
      return {
        success: true,
        entity_id: entityId,
        new_description: description,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error actualizando descripción de la entidad ${entityId}:`, error);
      throw error;
    }
  }

  /**
   * Actualiza los atributos de una entidad
   * @param {string} entityId - ID de la entidad
   * @param {Object} attributes - Nuevos atributos
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async updateEntityAttributes(entityId, attributes, options = {}) {
    try {
      console.log(`Actualizando atributos de la entidad ${entityId}`);
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(entityId, {
          description: 'Actualización de atributos de entidad',
          operation: 'entity_attributes_update'
        });
      }
      
      // Obtener elemento actual
      const currentElement = await this.spmAdapter.getElement(entityId);
      
      // Combinar atributos existentes con nuevos
      const updatedAttributes = {
        ...currentElement.attributes,
        ...attributes
      };
      
      // Actualizar en SPM
      const updateResult = await this.spmAdapter.updateElement(entityId, {
        attributes: updatedAttributes,
        metadata: {
          ...currentElement.metadata,
          last_attributes_update: new Date().toISOString()
        }
      });
      
      return {
        success: true,
        entity_id: entityId,
        updated_attributes: updatedAttributes,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error actualizando atributos de la entidad ${entityId}:`, error);
      throw error;
    }
  }

  /**
   * Actualiza las relaciones entre entidades
   * @param {string} entityId - ID de la entidad
   * @param {Array} relationships - Nuevas relaciones
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async updateEntityRelationships(entityId, relationships, options = {}) {
    try {
      console.log(`Actualizando relaciones de la entidad ${entityId}`);
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(entityId, {
          description: 'Actualización de relaciones de entidad',
          operation: 'entity_relationships_update'
        });
      }
      
      // Obtener elemento actual
      const currentElement = await this.spmAdapter.getElement(entityId);
      
      // Actualizar relaciones
      const updatedElement = {
        ...currentElement,
        relationships: relationships,
        metadata: {
          ...currentElement.metadata,
          last_relationships_update: new Date().toISOString()
        }
      };
      
      // Actualizar en SPM
      const updateResult = await this.spmAdapter.updateElement(entityId, updatedElement);
      
      return {
        success: true,
        entity_id: entityId,
        updated_relationships: relationships,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error actualizando relaciones de la entidad ${entityId}:`, error);
      throw error;
    }
  }

  /**
   * Busca y reemplaza texto en metadatos
   * @param {string} searchText - Texto a buscar
   * @param {string} replaceText - Texto de reemplazo
   * @param {Object} options - Opciones de búsqueda y reemplazo
   * @returns {Promise<Object>} Resultado de la operación
   */
  async findAndReplace(searchText, replaceText, options = {}) {
    try {
      console.log(`Buscando y reemplazando "${searchText}" con "${replaceText}" en metadatos`);
      
      // Obtener elementos que coincidan con los criterios de búsqueda
      const searchCriteria = options.searchCriteria || {
        type: 'all'
      };
      
      // Buscar elementos en SPM
      const elements = await this.spmAdapter.findElements(searchCriteria);
      
      let elementsAffected = 0;
      const updatedElements = [];
      
      // Procesar cada elemento encontrado
      for (const element of elements) {
        let elementUpdated = false;
        const updatedElement = { ...element };
        
        // Buscar y reemplazar en metadatos
        if (updatedElement.metadata) {
          for (const [key, value] of Object.entries(updatedElement.metadata)) {
            if (typeof value === 'string' && value.includes(searchText)) {
              updatedElement.metadata[key] = value.replace(new RegExp(searchText, 'g'), replaceText);
              elementUpdated = true;
            }
          }
        }
        
        // Buscar y reemplazar en descripción
        if (updatedElement.description && updatedElement.description.includes(searchText)) {
          updatedElement.description = updatedElement.description.replace(new RegExp(searchText, 'g'), replaceText);
          elementUpdated = true;
        }
        
        // Buscar y reemplazar en atributos
        if (updatedElement.attributes) {
          for (const [key, value] of Object.entries(updatedElement.attributes)) {
            if (typeof value === 'string' && value.includes(searchText)) {
              updatedElement.attributes[key] = value.replace(new RegExp(searchText, 'g'), replaceText);
              elementUpdated = true;
            }
          }
        }
        
        // Actualizar elemento si se realizaron cambios
        if (elementUpdated) {
          // Crear nueva versión
          if (this.config.autoVersioning !== false) {
            await this.versionManager.createVersion(element.id, {
              description: `Búsqueda y reemplazo: "${searchText}" -> "${replaceText}"`,
              operation: 'find_replace'
            });
          }
          
          // Actualizar en SPM
          const updateResult = await this.spmAdapter.updateElement(element.id, updatedElement);
          updatedElements.push(updateResult);
          elementsAffected++;
        }
      }
      
      return {
        success: true,
        search_text: searchText,
        replace_text: replaceText,
        elements_affected: elementsAffected,
        updated_elements: updatedElements
      };
    } catch (error) {
      console.error(`Error en búsqueda y reemplazo:`, error);
      throw error;
    }
  }
}

module.exports = { MetadataEditor };