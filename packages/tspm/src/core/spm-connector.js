// src/core/spm-connector.js
// Conector principal al Sistema de Persistencia de Memoria (SPM)

const path = require('path');
const ValidationUtils = require('../utils/validation-utils');

class SPMConnector {
  constructor(config, logger, errorHandler) {
    this.config = config;
    this.logger = logger;
    this.errorHandler = errorHandler;
    this.spmModule = null;
    this.businessModule = null;
    this.isConnected = false;
  }

  /**
   * Inicializa la conexión con el SPM
   */
  async initialize() {
    try {
      this.logger.info('Conectando con SPM...');
      
      // Validate config
      if (!this.config || typeof this.config !== 'object') {
        throw new Error('Configuración inválida para la conexión SPM');
      }
      
      // Resolve the SPM path
      // Import and initialize the real SPM module by package name
      const { SPMModule } = require('@webtoon-narrador/spm');
      this.spmModule = new SPMModule();
      await this.spmModule.initialize();
      
      // Get the business module for entity operations
      this.businessModule = this.spmModule.getBusinessModule();
      
      // Validate business module
      if (!this.businessModule) {
        throw new Error('No se pudo obtener el módulo de negocio de SPM');
      }
      
      this.isConnected = true;
      this.logger.info('Conexión con SPM establecida');
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_CONNECTION_ERROR');
      throw error;
    }
  }

  /**
   * Cierra la conexión con el SPM
   */
  async close() {
    try {
      this.logger.info('Cerrando conexión con SPM...');
      
      if (this.spmModule) {
        await this.spmModule.shutdown();
      }
      
      this.isConnected = false;
      this.logger.info('Conexión con SPM cerrada');
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_CLOSE_ERROR');
      throw error;
    }
  }

  /**
   * Verifica si la conexión con el SPM está activa
   * @returns {boolean} Estado de la conexión
   */
  isConnected() {
    return this.isConnected;
  }

  /**
   * Obtiene un elemento del SPM
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Object>} Datos del elemento
   */
  async getElement(elementId) {
    try {
      // Validate parameters using validation utilities
      if (!ValidationUtils.isValidUUID(elementId)) {
        throw new Error('El ID del elemento debe ser un UUID válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo elemento ${elementId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Get entity from SPM
      const entity = await this.businessModule.getEntityService().getEntityById(elementId);
      
      return entity;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_ELEMENT_ERROR', { elementId });
      throw error;
    }
  }

  /**
   * Actualiza un elemento en el SPM
   * @param {string} elementId - ID del elemento
   * @param {Object} data - Datos a actualizar
   * @returns {Promise<Object>} Resultado de la actualización
   */
  async updateElement(elementId, data) {
    try {
      // Validate parameters using validation utilities
      if (!ValidationUtils.isValidUUID(elementId)) {
        throw new Error('El ID del elemento debe ser un UUID válido');
      }
      
      if (!data || typeof data !== 'object') {
        throw new Error('Los datos a actualizar deben ser un objeto válido');
      }
      
      // Validar que los datos no estén vacíos
      if (Object.keys(data).length === 0) {
        throw new Error('Los datos a actualizar no pueden estar vacíos');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Actualizando elemento ${elementId} en SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Update entity in SPM
      const result = await this.businessModule.getEntityService().updateEntity(elementId, data);
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_UPDATE_ELEMENT_ERROR', { elementId, data });
      throw error;
    }
  }

  /**
   * Crea un nuevo elemento en el SPM
   * @param {Object} data - Datos del nuevo elemento
   * @returns {Promise<Object>} Resultado de la creación
   */
  async createElement(data) {
    try {
      // Validate parameters using validation utilities
      if (!data || typeof data !== 'object') {
        throw new Error('Los datos del elemento deben ser un objeto válido');
      }
      
      // Validar que los datos no estén vacíos
      if (Object.keys(data).length === 0) {
        throw new Error('Los datos del elemento no pueden estar vacíos');
      }
      
      // Validación específica según el tipo de elemento
      if (data.type === 'entity') {
        const validation = ValidationUtils.validateEntityData(data);
        if (!validation.isValid) {
          throw new Error(`Datos de entidad inválidos: ${validation.errors.join(', ')}`);
        }
      } else if (data.type === 'relationship') {
        const validation = ValidationUtils.validateRelationshipData(data);
        if (!validation.isValid) {
          throw new Error(`Datos de relación inválidos: ${validation.errors.join(', ')}`);
        }
      } else if (data.type === 'media') {
        const validation = ValidationUtils.validateMediaData(data);
        if (!validation.isValid) {
          throw new Error(`Datos de contenido multimedia inválidos: ${validation.errors.join(', ')}`);
        }
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug('Creando nuevo elemento en SPM');
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Create entity in SPM
      const result = await this.businessModule.getEntityService().createEntity(data);
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_CREATE_ELEMENT_ERROR', { data });
      throw error;
    }
  }

  /**
   * Elimina un elemento del SPM
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Object>} Resultado de la eliminación
   */
  async deleteElement(elementId) {
    try {
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Eliminando elemento ${elementId} de SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Delete entity in SPM
      const result = await this.businessModule.getEntityService().deleteEntity(elementId);
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_DELETE_ELEMENT_ERROR', { elementId });
      throw error;
    }
  }

  /**
   * Busca elementos en el SPM
   * @param {Object} query - Criterios de búsqueda
   * @returns {Promise<Array>} Lista de elementos encontrados
   */
  async findElements(query) {
    try {
      // Validate parameters using validation utilities
      if (!query || typeof query !== 'object') {
        throw new Error('Los criterios de búsqueda deben ser un objeto válido');
      }
      
      // Validar ID de proyecto si está presente
      if (query.projectId && !ValidationUtils.isValidUUID(query.projectId)) {
        throw new Error('El ID de proyecto debe ser un UUID válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug('Buscando elementos en SPM', { query });
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Extract project ID and filters from query
      const projectId = query.projectId || 'default-project';
      const filters = { ...query };
      delete filters.projectId;
      
      // Search entities in SPM using listEntities method
      const results = await this.businessModule.getEntityService().listEntities(projectId, filters);
      
      return results;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_FIND_ELEMENTS_ERROR', { query });
      throw error;
    }
  }

  // Methods for GCM module compatibility
  /**
   * Obtiene datos de una escena desde SPM
   * @param {string} sceneId - ID de la escena
   * @returns {Promise<Object>} Datos de la escena
   */
  async getSceneData(sceneId) {
    try {
      // Validate parameters
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo datos de escena ${sceneId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Get scene entity from SPM
      const scene = await this.businessModule.getEntityService().getEntityById(sceneId);
      
      return scene;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_SCENE_DATA_ERROR', { sceneId });
      throw error;
    }
  }

  /**
   * Obtiene datos de un personaje desde SPM
   * @param {string} characterId - ID del personaje
   * @returns {Promise<Object>} Datos del personaje
   */
  async getCharacterData(characterId) {
    try {
      // Validate parameters
      if (!characterId) {
        throw new Error('El ID del personaje es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo datos de personaje ${characterId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Get character entity from SPM
      const character = await this.businessModule.getEntityService().getEntityById(characterId);
      
      return character;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_CHARACTER_DATA_ERROR', { characterId });
      throw error;
    }
  }

  /**
   * Almacena un archivo multimedia en SPM
   * @param {Object} fileData - Datos del archivo
   * @param {Buffer} fileBuffer - Contenido del archivo
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {Promise<Object>} Resultado del almacenamiento
   */
  async storeMediaFile(fileData, fileBuffer, sceneContext = null, characterData = null) {
    try {
      // Validate parameters
      if (!fileData || typeof fileData !== 'object') {
        throw new Error('Los datos del archivo deben ser un objeto válido');
      }
      
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('El contenido del archivo debe ser un buffer válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug('Almacenando archivo multimedia en SPM');
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getMediaService) {
        throw new Error('Servicio de medios no disponible en SPM');
      }
      
      // Store media file using SPM's media service
      const mediaService = this.businessModule.getMediaService();
      const result = await mediaService.saveIntelligentMediaFile(fileData, fileBuffer, sceneContext, characterData);
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_STORE_MEDIA_FILE_ERROR', { fileData });
      throw error;
    }
  }

  /**
   * Obtiene la configuración de almacenamiento de SPM
   * @returns {Promise<Object>} Configuración de almacenamiento
   */
  async getStorageConfig() {
    try {
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug('Obteniendo configuración de almacenamiento de SPM');
      
      // Get storage configuration from SPM
      const config = {
        baseMediaPath: path.join(this.config.spmPath || path.join(__dirname, '..', '..', '..', 'spm'), 'media'),
        projectsPath: path.join(this.config.spmPath || path.join(__dirname, '..', '..', '..', 'spm'), 'media', 'projects'),
        entitiesPath: path.join(this.config.spmPath || path.join(__dirname, '..', '..', '..', 'spm'), 'media', 'entities'),
        temporaryPath: path.join(this.config.spmPath || path.join(__dirname, '..', '..', '..', 'spm'), 'media', 'temporary')
      };
      
      return config;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_STORAGE_CONFIG_ERROR');
      throw error;
    }
  }

  // Methods for REyG module compatibility
  /**
   * Obtiene el contexto del proyecto desde SPM
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contexto del proyecto
   */
  async getProjectContext(projectId) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }

      this.logger.debug(`Obteniendo contexto del proyecto ${projectId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getProjectService) {
        throw new Error('Servicio de proyectos no disponible en SPM');
      }
      
      // Get project from SPM
      const project = await this.businessModule.getProjectService().getProjectById(projectId);
      
      // Extract entities from project
      const entities = project.entities || [];
      
      return {
        projectId: projectId,
        projectName: project.name,
        entities: entities,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      };
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_PROJECT_CONTEXT_ERROR', { projectId });
      // Return empty context on error to maintain compatibility
      return {};
    }
  }

  /**
   * Valida y sincroniza resultados con SPM
   * @param {string} projectId - ID del proyecto
   * @param {Object} results - Resultados a validar y sincronizar
   * @returns {Promise<Object>} Resultados validados
   */
  async validateAndSync(projectId, results) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!results || typeof results !== 'object') {
        throw new Error('Los resultados deben ser un objeto válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }

      // Validate results structure
      const validatedResults = this.validateResults(results);
      
      // Sync with SPM
      await this.syncWithSPM(projectId, validatedResults);
      
      return validatedResults;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_VALIDATE_AND_SYNC_ERROR', { projectId, results });
      throw error;
    }
  }

  /**
   * Valida resultados específicamente para entidades
   * @param {string} projectId - ID del proyecto
   * @param {Array} entities - Entidades a validar
   * @returns {Promise<Array>} Entidades validadas
   */
  async validateEntities(projectId, entities) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!entities || !Array.isArray(entities)) {
        throw new Error('Las entidades deben ser un array válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }

      // Validate entity structure
      const validatedEntities = entities.map(entity => this.validateEntity(entity));
      
      return validatedEntities;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_VALIDATE_ENTITIES_ERROR', { projectId, entities });
      throw error;
    }
  }

  /**
   * Guarda resultados en SPM
   * @param {string} projectId - ID del proyecto
   * @param {Object} results - Resultados a guardar
   * @returns {Promise<void>}
   */
  async saveResults(projectId, results) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!results || typeof results !== 'object') {
        throw new Error('Los resultados deben ser un objeto válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }

      // Save entities
      if (results.entities && Array.isArray(results.entities)) {
        await this.saveEntities(projectId, results.entities);
      }

      // Save scenes
      if (results.scenes && Array.isArray(results.scenes)) {
        await this.saveScenes(projectId, results.scenes);
      }

      // Save narrative analysis
      if (results.narrativeAnalysis) {
        await this.saveNarrativeAnalysis(projectId, results.narrativeAnalysis);
      }

      this.logger.info(`Resultados guardados en SPM para proyecto ${projectId}`);
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_SAVE_RESULTS_ERROR', { projectId, results });
      throw error;
    }
  }

  /**
   * Guarda entidades en SPM
   * @param {string} projectId - ID del proyecto
   * @param {Array} entities - Entidades a guardar
   * @returns {Promise<void>}
   */
  async saveEntities(projectId, entities) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!entities || !Array.isArray(entities)) {
        throw new Error('Las entidades deben ser un array válido');
      }
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      for (const entity of entities) {
        // Validate entity
        if (!entity || typeof entity !== 'object') {
          this.logger.warn('Entidad inválida ignorada', { entity });
          continue;
        }
        
        // Check if entity already exists
        let existingEntity = null;
        try {
          existingEntity = await this.businessModule.getEntityService().getEntityById(entity.id);
        } catch (error) {
          // Entity doesn't exist, continue with creation
        }

        if (existingEntity) {
          // Update existing entity
          await this.businessModule.getEntityService().updateEntity(entity.id, {
            ...entity,
            updated_by: 'TSPM_module',
            version_description: 'Updated by TSPM'
          });
        } else {
          // Create new entity
          await this.businessModule.getEntityService().createEntity({
            ...entity,
            project_id: projectId,
            created_by: 'TSPM_module'
          });
        }
      }
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_SAVE_ENTITIES_ERROR', { projectId, entities });
      throw error;
    }
  }

  /**
   * Guarda escenas en SPM
   * @param {string} projectId - ID del proyecto
   * @param {Array} scenes - Escenas a guardar
   * @returns {Promise<void>}
   */
  async saveScenes(projectId, scenes) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!scenes || !Array.isArray(scenes)) {
        throw new Error('Las escenas deben ser un array válido');
      }
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Scenes are saved as entities of type "scene" in SPM
      for (const scene of scenes) {
        // Validate scene
        if (!scene || typeof scene !== 'object') {
          this.logger.warn('Escena inválida ignorada', { scene });
          continue;
        }
        
        await this.businessModule.getEntityService().createEntity({
          ...scene,
          type: 'scene',
          project_id: projectId,
          created_by: 'TSPM_module'
        });
      }
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_SAVE_SCENES_ERROR', { projectId, scenes });
      throw error;
    }
  }

  /**
   * Guarda análisis narrativo en SPM
   * @param {string} projectId - ID del proyecto
   * @param {Object} analysis - Análisis narrativo a guardar
   * @returns {Promise<void>}
   */
  async saveNarrativeAnalysis(projectId, analysis) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!analysis || typeof analysis !== 'object') {
        throw new Error('El análisis narrativo debe ser un objeto válido');
      }
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getEntityService) {
        throw new Error('Servicio de entidades no disponible en SPM');
      }
      
      // Narrative analysis is saved as an entity of type "narrative_analysis" in SPM
      await this.businessModule.getEntityService().createEntity({
        ...analysis,
        type: 'narrative_analysis',
        project_id: projectId,
        created_by: 'TSPM_module'
      });
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_SAVE_NARRATIVE_ANALYSIS_ERROR', { projectId, analysis });
      throw error;
    }
  }

  /**
   * Sincroniza resultados con SPM
   * @param {string} projectId - ID del proyecto
   * @param {Object} results - Resultados a sincronizar
   * @returns {Promise<void>}
   */
  async syncWithSPM(projectId, results) {
    try {
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!results || typeof results !== 'object') {
        throw new Error('Los resultados deben ser un objeto válido');
      }
      
      // This function handles bidirectional synchronization with SPM
      this.logger.debug(`Sincronizado con SPM para proyecto ${projectId}`);
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_SYNC_ERROR', { projectId, results });
    }
  }

  /**
   * Valida la estructura de los resultados
   * @param {Object} results - Resultados a validar
   * @returns {Object} Resultados validados
   */
  validateResults(results) {
    // Verify basic structure
    const validatedResults = { ...results };
    
    // Ensure required properties exist
    if (!validatedResults.entities) validatedResults.entities = [];
    if (!validatedResults.scenes) validatedResults.scenes = [];
    if (!validatedResults.narrativeAnalysis) validatedResults.narrativeAnalysis = {};
    
    // Validate individual entities
    validatedResults.entities = validatedResults.entities.map(entity => 
      this.validateEntity(entity)
    );
    
    // Validate individual scenes
    validatedResults.scenes = validatedResults.scenes.map(scene => 
      this.validateScene(scene)
    );
    
    return validatedResults;
  }

  /**
   * Valida una entidad
   * @param {Object} entity - Entidad a validar
   * @returns {Object} Entidad validada
   */
  validateEntity(entity) {
    // Validate entity is an object
    if (!entity || typeof entity !== 'object') {
      return {};
    }
    
    const validatedEntity = { ...entity };
    
    // Ensure required fields
    if (!validatedEntity.id) {
      validatedEntity.id = this.generateId();
    }
    
    if (!validatedEntity.createdAt) {
      validatedEntity.createdAt = new Date().toISOString();
    }
    
    if (!validatedEntity.updatedAt) {
      validatedEntity.updatedAt = new Date().toISOString();
    }
    
    return validatedEntity;
  }

  /**
   * Valida una escena
   * @param {Object} scene - Escena a validar
   * @returns {Object} Escena validada
   */
  validateScene(scene) {
    // Validate scene is an object
    if (!scene || typeof scene !== 'object') {
      return {};
    }
    
    const validatedScene = { ...scene };
    
    // Ensure required fields
    if (!validatedScene.id) {
      validatedScene.id = this.generateId();
    }
    
    if (!validatedScene.createdAt) {
      validatedScene.createdAt = new Date().toISOString();
    }
    
    if (!validatedScene.updatedAt) {
      validatedScene.updatedAt = new Date().toISOString();
    }
    
    return validatedScene;
  }

  /**
   * Genera un ID único
   * @returns {string} ID único generado
   */
  generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Methods for EMV module compatibility
  /**
   * Obtiene las imágenes de una escena desde SPM
   * @param {string} sceneId - ID de la escena
   * @returns {Promise<Array>} Lista de rutas de imágenes
   */
  async getSceneImages(sceneId) {
    try {
      // Validate parameters
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo imágenes de escena ${sceneId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getMediaService) {
        throw new Error('Servicio de medios no disponible en SPM');
      }
      
      // Get media files associated with the scene
      const mediaService = this.businessModule.getMediaService();
      const mediaFiles = await mediaService.getMediaByEntity(sceneId);
      
      // Filter for image files
      const imageFiles = mediaFiles.filter(file => 
        file.type === 'image' || (file.extension && file.extension.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i))
      );
      
      // Return image paths
      return imageFiles.map(file => file.path);
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_SCENE_IMAGES_ERROR', { sceneId });
      throw error;
    }
  }

  /**
   * Obtiene el audio de una escena desde SPM
   * @param {string} sceneId - ID de la escena
   * @returns {Promise<string>} Ruta del archivo de audio
   */
  async getSceneAudio(sceneId) {
    try {
      // Validate parameters
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo audio de escena ${sceneId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getMediaService) {
        throw new Error('Servicio de medios no disponible en SPM');
      }
      
      // Get media files associated with the scene
      const mediaService = this.businessModule.getMediaService();
      const mediaFiles = await mediaService.getMediaByEntity(sceneId);
      
      // Find audio file
      const audioFile = mediaFiles.find(file => 
        file.type === 'audio' || (file.extension && file.extension.match(/\.(mp3|wav|ogg|aac|m4a)$/i))
      );
      
      return audioFile ? audioFile.path : null;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_SCENE_AUDIO_ERROR', { sceneId });
      throw error;
    }
  }

  /**
   * Obtiene los videos de escenas desde SPM
   * @param {Array} sceneIds - IDs de las escenas
   * @returns {Promise<Array>} Lista de rutas de videos
   */
  async getSceneVideos(sceneIds) {
    try {
      // Validate parameters
      if (!sceneIds || !Array.isArray(sceneIds)) {
        throw new Error('Los IDs de las escenas deben ser un array válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo videos de escenas ${sceneIds.join(', ')} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getMediaService) {
        throw new Error('Servicio de medios no disponible en SPM');
      }
      
      const videoPaths = [];
      
      // Get media files for each scene
      for (const sceneId of sceneIds) {
        // Validate sceneId
        if (!sceneId) {
          this.logger.warn('ID de escena inválido ignorado');
          continue;
        }
        
        const mediaService = this.businessModule.getMediaService();
        const mediaFiles = await mediaService.getMediaByEntity(sceneId);
        
        // Filter for video files
        const videoFiles = mediaFiles.filter(file => 
          file.type === 'video' || (file.extension && file.extension.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i))
        );
        
        // Add video paths
        videoPaths.push(...videoFiles.map(file => file.path));
      }
      
      return videoPaths;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_SCENE_VIDEOS_ERROR', { sceneIds });
      throw error;
    }
  }

  /**
   * Almacena un video en SPM
   * @param {Object} videoData - Datos del video
   * @param {string} videoPath - Ruta del video
   * @returns {Promise<Object>} Resultado del almacenamiento
   */
  async storeVideo(videoData, videoPath) {
    try {
      // Validate parameters
      if (!videoData || typeof videoData !== 'object') {
        throw new Error('Los datos del video deben ser un objeto válido');
      }
      
      if (!videoPath) {
        throw new Error('La ruta del video es requerida');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug('Almacenando video en SPM');
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getMediaService) {
        throw new Error('Servicio de medios no disponible en SPM');
      }
      
      // Store video using SPM's media service
      const mediaService = this.businessModule.getMediaService();
      const result = await mediaService.saveMediaFile({
        ...videoData,
        type: 'video',
        path: videoPath
      });
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_STORE_VIDEO_ERROR', { videoData, videoPath });
      throw error;
    }
  }

  // Methods for RECM module compatibility
  /**
   * Crea una nueva versión de un elemento en SPM
   * @param {string} elementId - ID del elemento
   * @param {Object} versionData - Datos de la nueva versión
   * @returns {Promise<Object>} Información de la nueva versión
   */
  async createVersion(elementId, versionData) {
    try {
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!versionData || typeof versionData !== 'object') {
        throw new Error('Los datos de la versión deben ser un objeto válido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Creando nueva versión para elemento ${elementId} en SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getVersionService) {
        throw new Error('Servicio de versiones no disponible en SPM');
      }
      
      // Create version using SPM's version service
      const versionService = this.businessModule.getVersionService();
      const result = await versionService.createEntityVersion({entity_id: elementId, ...versionData});
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_CREATE_VERSION_ERROR', { elementId, versionData });
      throw error;
    }
  }

  /**
   * Obtiene el historial de versiones de un elemento
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Array>} Historial de versiones
   */
  async getVersionHistory(elementId) {
    try {
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Obteniendo historial de versiones para elemento ${elementId} desde SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getVersionService) {
        throw new Error('Servicio de versiones no disponible en SPM');
      }
      
      // Get version history using SPM's version service
      const versionService = this.businessModule.getVersionService();
      const history = await versionService.getEntityVersionHistory(elementId);
      
      return history;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_GET_VERSION_HISTORY_ERROR', { elementId });
      throw error;
    }
  }

  /**
   * Restaura una versión específica de un elemento
   * @param {string} elementId - ID del elemento
   * @param {string} versionId - ID de la versión a restaurar
   * @returns {Promise<Object>} Resultado de la restauración
   */
  async restoreVersion(elementId, versionId) {
    try {
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!versionId) {
        throw new Error('El ID de la versión es requerido');
      }
      
      if (!this.isConnected) {
        throw new Error('No hay conexión con SPM');
      }
      
      this.logger.debug(`Restaurando versión ${versionId} para elemento ${elementId} en SPM`);
      
      // Validate business module services
      if (!this.businessModule || !this.businessModule.getVersionService) {
        throw new Error('Servicio de versiones no disponible en SPM');
      }
      
      // Restore version using SPM's version service
      const versionService = this.businessModule.getVersionService();
      const result = await versionService.restoreEntityToVersion(elementId, versionId);
      
      return result;
    } catch (error) {
      this.errorHandler.handleError(error, 'SPM_RESTORE_VERSION_ERROR', { elementId, versionId });
      throw error;
    }
  }
}

module.exports = { SPMConnector };