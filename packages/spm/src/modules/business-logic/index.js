// src/modules/business-logic/index.js
// Submódulo de Lógica de Negocio y Abstracción del SPM

const { ProjectService } = require('./project-service');
const { EntityService } = require('./entity-service');
const { MediaService } = require('./media-service');
const { VersionService } = require('./version-service');

class BusinessLogicModule {
  constructor(dbModule, mediaModule) {
    this.dbModule = dbModule;
    this.mediaModule = mediaModule;
    
    this.projectService = null;
    this.entityService = null;
    this.mediaService = null;
    this.versionService = null;
  }

  /**
   * Inicializa el submódulo de lógica de negocio
   */
  async initialize() {
    try {
      // Inicializar los servicios
      this.projectService = new ProjectService(
        this.dbModule.getEntityManager(),
        this.dbModule.getVersionManager()
      );
      
      this.entityService = new EntityService(
        this.dbModule.getEntityManager(),
        this.dbModule.getVersionManager(),
        this.dbModule.getRelationshipManager()
      );
      
      this.mediaService = new MediaService(
        this.mediaModule.getFileManager(),
        this.mediaModule.getMetadataManager(),
        this.mediaModule.getStorageOrganizer()
      );
      
      this.versionService = new VersionService(
        this.dbModule.getVersionManager(),
        this.dbModule.getRelationshipManager()
      );
      
      console.log('Business Logic Module initialized successfully');
    } catch (error) {
      console.error('Error initializing Business Logic Module:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del submódulo
   */
  async close() {
    console.log('Business Logic Module closed');
  }

  // Delegar operaciones a los servicios correspondientes
  getProjectService() {
    return this.projectService;
  }

  getEntityService() {
    return this.entityService;
  }

  getMediaService() {
    return this.mediaService;
  }

  getVersionService() {
    return this.versionService;
  }

  /**
   * Crea un nuevo proyecto con todas sus dependencias
   * @param {Object} projectData - Datos del proyecto
   * @returns {Promise<Object>} El proyecto creado
   */
  async createProject(projectData) {
    try {
      return await this.projectService.createProject(projectData);
    } catch (error) {
      console.error('Error creating project in business logic module:', error);
      throw error;
    }
  }

  /**
   * Obtiene un proyecto por su ID con toda su información asociada
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} El proyecto encontrado
   */
  async getProjectById(projectId) {
    try {
      return await this.projectService.getProjectById(projectId);
    } catch (error) {
      console.error('Error getting project in business logic module:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva entidad con su versión inicial
   * @param {Object} entityData - Datos de la entidad
   * @returns {Promise<Object>} La entidad creada con su versión
   */
  async createEntityWithVersion(entityData) {
    try {
      // Crear la entidad
      const entity = await this.entityService.createEntity(entityData);
      
      // Crear la versión inicial
      const versionData = {
        entity_id: entity.id,
        version_number: 1,
        description: 'Initial version',
        attributes: entityData.attributes || {},
        created_by: entityData.created_by || 'system'
      };
      
      const version = await this.versionService.createEntityVersion(versionData);
      
      return {
        entity: entity,
        version: version
      };
    } catch (error) {
      console.error('Error creating entity with version in business logic module:', error);
      throw error;
    }
  }

  /**
   * Actualiza una entidad existente y crea una nueva versión
   * @param {string} entityId - ID de la entidad
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} La entidad actualizada con su nueva versión
   */
  async updateEntityAndVersion(entityId, updateData) {
    try {
      // Obtener la versión actual
      const currentVersion = await this.versionService.getCurrentEntityVersion(entityId);
      
      // Invalidar la versión actual
      if (currentVersion) {
        await this.versionService.invalidateVersion(currentVersion.id);
      }
      
      // Actualizar la entidad
      const entity = await this.entityService.updateEntity(entityId, updateData);
      
      // Crear la nueva versión
      const versionData = {
        entity_id: entityId,
        version_number: currentVersion ? currentVersion.version_number + 1 : 1,
        description: updateData.version_description || 'Updated version',
        attributes: updateData.attributes || {},
        created_by: updateData.updated_by || 'system'
      };
      
      const version = await this.versionService.createEntityVersion(versionData);
      
      return {
        entity: entity,
        version: version
      };
    } catch (error) {
      console.error('Error updating entity and version in business logic module:', error);
      throw error;
    }
  }

  /**
   * Guarda un archivo multimedia y sus metadatos
   * @param {Object} mediaData - Datos del archivo multimedia
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @returns {Promise<Object>} Información del archivo guardado
   */
  async saveMediaFile(mediaData, fileBuffer) {
    try {
      return await this.mediaService.saveMediaFile(mediaData, fileBuffer);
    } catch (error) {
      console.error('Error saving media file in business logic module:', error);
      throw error;
    }
  }

  /**
   * Obtiene el historial completo de una entidad incluyendo todas sus versiones
   * @param {string} entityId - ID de la entidad
   * @returns {Promise<Object>} Entidad con su historial de versiones
   */
  async getEntityWithHistory(entityId) {
    try {
      // Obtener la entidad
      const entity = await this.entityService.getEntityById(entityId);
      
      // Obtener el historial de versiones
      const versionHistory = await this.versionService.getEntityVersionHistory(entityId);
      
      // Obtener relaciones
      const relationships = await this.entityService.getEntityRelationships(entityId);
      
      return {
        entity: entity,
        versions: versionHistory,
        relationships: relationships
      };
    } catch (error) {
      console.error('Error getting entity with history in business logic module:', error);
      throw error;
    }
  }
}

module.exports = { BusinessLogicModule };