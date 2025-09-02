// src/adapters/spm-adapter.js
// Adaptador para el módulo SPM (Sistema de Persistencia de Memoria) a través de TSPM

const RetryUtils = require('../utils/retry-utils');
const FallbackUtils = require('../utils/fallback-utils');
const ValidationUtils = require('../utils/validation-utils');

class SPMAdapter {
  /**
   * Constructor del adaptador SPM
   * @param {Object} tspmAdapterOrConfig - Adaptador TSPM o configuración
   * @param {Object} config - Configuración del adaptador (opcional)
   */
  constructor(tspmAdapterOrConfig, config = {}) {
    // Manejar ambos casos: constructor(tspmAdapter, config) o constructor({tspmModule, ...config})
    let tspmAdapter, adapterConfig;
    
    if (tspmAdapterOrConfig && typeof tspmAdapterOrConfig === 'object' && tspmAdapterOrConfig.tspmModule) {
      // Formato: new SPMAdapter({tspmModule, ...config})
      tspmAdapter = tspmAdapterOrConfig.tspmModule;
      adapterConfig = { ...tspmAdapterOrConfig, tspmModule: undefined };
    } else {
      // Formato: new SPMAdapter(tspmAdapter, config)
      tspmAdapter = tspmAdapterOrConfig;
      adapterConfig = config;
    }
    
    // No lanzar error aquí, solo almacenar el tspmAdapter
    // El error se lanzará en initialize() o en close() si es necesario
    this.tspmAdapter = tspmAdapter;
    this.config = {
      maxRetries: adapterConfig.maxRetries || 3,
      retryDelay: adapterConfig.retryDelay || 1000,
      enableOptionalFeatures: adapterConfig.enableOptionalFeatures !== false, // Por defecto habilitado
      ...adapterConfig
    };
    this.isInitialized = false; // El adaptador no está inicializado hasta que se llame a initialize()
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Inicializa el adaptador SPM
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador SPM...');
      // Este adaptador no necesita inicialización propia ya que recibe el tspmAdapter ya inicializado
      // Solo verificamos que el tspmAdapter esté disponible
      if (!this.tspmAdapter) {
        throw new Error('Invalid configuration for SPM adapter');
      }
      
      // Verificar que el tspmAdapter tenga los métodos necesarios
      if (typeof this.tspmAdapter.initialize === 'function') {
        await this.tspmAdapter.initialize();
      }
      
      this.isInitialized = true;
      console.log('Adaptador SPM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador SPM:', error);
      throw new Error(`Failed to initialize SPM adapter: ${error.message}`);
    }
  }

  /**
   * Cierra el adaptador SPM
   * @returns {Promise<void>}
   */
  async close() {
    // Verificar que el adaptador esté inicializado
    if (!this.isInitialized || !this.tspmAdapter) {
      throw new Error('SPM adapter is not initialized');
    }
    
    try {
      console.log('Cerrando adaptador SPM...');
      
      // Cerrar el adaptador TSPM si tiene un método close
      if (typeof this.tspmAdapter.close === 'function') {
        await this.tspmAdapter.close();
      }
      
      console.log('Adaptador SPM cerrado correctamente');
      this.isInitialized = false; // Marcar como no inicializado después de cerrar
    } catch (error) {
      throw new Error(`Failed to close SPM adapter: ${error.message}`);
    }
  }

  /**
   * Crea un nuevo proyecto en SPM con manejo de errores mejorado y fallback
   * @param {Object} projectData - Datos del proyecto
   * @returns {Promise<Object>} Proyecto creado
   */
  async createProject(projectData) {
    // Validar entrada usando utilidades de validación
    if (!projectData) {
      throw new Error('Invalid project data');
    }
    
    if (!projectData.name) {
      throw new Error('Project name is required');
    }
    
    const validation = ValidationUtils.validateProjectData(projectData);
    if (!validation.isValid) {
      throw new Error('Invalid project data');
    }
    
    // Validación adicional específica
    if (!ValidationUtils.isStringLengthValid(projectData.name, 1, 100)) {
      throw new Error('Project name is required');
    }
    
    try {
      console.log('Creando proyecto en SPM...');
      
      const project = await this.tspmAdapter.createElement({
        type: 'project',
        ...projectData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'created',
        progress: 0
      });
      
      console.log('Proyecto creado correctamente en SPM');
      return project;
    } catch (error) {
      console.error('Error creando proyecto en SPM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('duplicate')) {
        throw new Error(`Project already exists: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos del proyecto: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al SPM: ${error.message}`);
      }
      
      throw new Error(`Failed to create project in SPM: ${error.message}`);
    }
  }

  /**
   * Crea un proyecto de fallback
   * @private
   * @param {Object} projectData - Datos del proyecto
   * @returns {Object} Proyecto creado
   */
  _createFallbackProject(projectData) {
    const projectId = `fallback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`Creando proyecto fallback con ID: ${projectId}`);
    
    return {
      id: projectId,
      type: 'project',
      ...projectData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'created-fallback',
      progress: 0
    };
  }

  /**
   * Obtiene un proyecto de SPM con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Datos del proyecto
   */
  async getProject(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('Project ID is required');
    }
    
    // Validación adicional para UUID válido
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('Invalid project ID');
    }
    
    try {
      console.log(`Obteniendo proyecto ${projectId} de SPM...`);
      
      const project = await this.tspmAdapter.getElement(projectId);
      
      if (!project) {
        throw new Error(`Project ${projectId} not found`);
      }
      
      console.log('Proyecto obtenido correctamente de SPM');
      return project;
    } catch (error) {
      console.error(`Error obteniendo proyecto ${projectId} de SPM:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Project ${projectId} not found in SPM: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al SPM: ${error.message}`);
      }
      
      throw new Error(`Failed to get project from SPM: ${error.message}`);
    }
  }

  /**
   * Obtiene un proyecto de fallback
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Object} Proyecto
   */
  _getFallbackProject(projectId) {
    console.log(`Usando datos simulados para proyecto ${projectId}`);
    
    return {
      id: projectId,
      type: 'project',
      name: `Proyecto ${projectId} (Fallback)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'fallback',
      progress: 0
    };
  }

  /**
   * Actualiza un proyecto en SPM con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} Proyecto actualizado
   */
  async updateProject(projectId, updateData) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!updateData || typeof updateData !== 'object') {
      throw new Error('Datos de actualización inválidos: se requiere un objeto');
    }
    
    try {
      console.log(`Actualizando proyecto ${projectId} en SPM...`);
      
      const project = await FallbackUtils.withFallback(
        () => this.tspmAdapter.updateElement(projectId, {
          ...updateData,
          updatedAt: new Date().toISOString()
        }),
        () => {
          // Fallback: actualizar proyecto en almacenamiento local
          console.warn(`Fallback para actualizar proyecto ${projectId} en SPM`);
          return this._updateFallbackProject(projectId, updateData);
        },
        { operationName: 'updateProject' }
      );
      
      console.log('Proyecto actualizado correctamente en SPM');
      return project;
    } catch (error) {
      console.error(`Error actualizando proyecto ${projectId} en SPM:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado en SPM: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos de actualización: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al SPM: ${error.message}`);
      }
      
      throw new Error(`Fallo al actualizar proyecto ${projectId} en SPM: ${error.message}`);
    }
  }

  /**
   * Actualiza un proyecto de fallback
   * @private
   * @param {string} projectId - ID del proyecto
   * @param {Object} updateData - Datos a actualizar
   * @returns {Object} Proyecto actualizado
   */
  _updateFallbackProject(projectId, updateData) {
    console.log(`Actualizando proyecto fallback ${projectId} localmente`);
    
    return {
      id: projectId,
      ...updateData,
      updatedAt: new Date().toISOString(),
      status: 'updated-fallback'
    };
  }

  /**
   * Elimina un proyecto de SPM con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado de la eliminación
   */
  async deleteProject(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    try {
      console.log(`Eliminando proyecto ${projectId} de SPM...`);
      
      const result = await FallbackUtils.withFallback(
        () => this.tspmAdapter.deleteElement(projectId),
        () => {
          // Fallback: marcar proyecto como eliminado localmente
          console.warn(`Fallback para eliminar proyecto ${projectId} de SPM`);
          return this._deleteFallbackProject(projectId);
        },
        { operationName: 'deleteProject' }
      );
      
      console.log('Proyecto eliminado correctamente de SPM');
      return result;
    } catch (error) {
      console.error(`Error eliminando proyecto ${projectId} de SPM:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado en SPM: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al SPM: ${error.message}`);
      }
      
      throw new Error(`Fallo al eliminar proyecto ${projectId} de SPM: ${error.message}`);
    }
  }

  /**
   * Elimina un proyecto de fallback
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Object} Resultado de la eliminación
   */
  _deleteFallbackProject(projectId) {
    console.log(`Marcando proyecto ${projectId} como eliminado localmente`);
    
    return {
      id: projectId,
      deleted: true,
      deletedAt: new Date().toISOString(),
      status: 'deleted-fallback'
    };
  }

  /**
   * Lista todos los proyectos en SPM con manejo de errores mejorado y fallback
   * @returns {Promise<Array>} Lista de proyectos
   */
  async listProjects() {
    try {
      console.log('Listando proyectos en SPM...');
      
      const projects = await FallbackUtils.withFallback(
        () => this.tspmAdapter.findElements({
          type: 'project'
        }),
        () => {
          // Fallback: obtener proyectos de almacenamiento local
          console.warn('Fallback para listar proyectos en SPM');
          return this._listFallbackProjects();
        },
        { operationName: 'listProjects' }
      );
      
      console.log(`Encontrados ${projects.length} proyectos en SPM`);
      return projects;
    } catch (error) {
      console.error('Error listando proyectos en SPM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al SPM: ${error.message}`);
      } else if (error.message.includes('query')) {
        throw new Error(`Error en consulta de proyectos: ${error.message}`);
      }
      
      throw new Error(`Fallo al listar proyectos en SPM: ${error.message}`);
    }
  }

  /**
   * Lista proyectos de fallback
   * @private
   * @returns {Array} Lista de proyectos
   */
  _listFallbackProjects() {
    console.log('Usando datos simulados para lista de proyectos');
    return [];
  }

  /**
   * Obtiene contenido textual de un proyecto con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contenido textual
   */
  async getTextContent(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    try {
      console.log(`Obteniendo contenido textual del proyecto ${projectId}...`);
      
      const content = await FallbackUtils.withFallback(
        () => this.tspmAdapter.findElements({
          projectId: projectId,
          type: 'textContent'
        }),
        () => {
          // Fallback: obtener contenido de almacenamiento local
          console.warn(`Fallback para obtener contenido textual del proyecto ${projectId}`);
          return this._getFallbackTextContent(projectId);
        },
        { operationName: 'getTextContent' }
      );
      
      console.log('Contenido textual obtenido correctamente');
      return content.length > 0 ? content[0] : null;
    } catch (error) {
      console.error(`Error obteniendo contenido textual del proyecto ${projectId}:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al SPM: ${error.message}`);
      }
      
      throw new Error(`Fallo al obtener contenido textual del proyecto ${projectId}: ${error.message}`);
    }
  }

  /**
   * Obtiene contenido textual de fallback
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Array} Contenido textual
   */
  _getFallbackTextContent(projectId) {
    console.log(`Usando datos simulados para contenido textual del proyecto ${projectId}`);
    return [];

  }

  /**
   * Guarda contenido textual de un proyecto con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @param {Object} contentData - Datos del contenido
   * @returns {Promise<Object>} Contenido guardado
   */
  async saveTextContent(projectId, contentData) {
    // Validar entrada usando utilidades de validación
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('Project ID is required');
    }
    
    // Validación adicional para UUID válido
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('Invalid project ID');
    }
    
    if (!contentData || typeof contentData !== 'object') {
      throw new Error('Invalid text content');
    }
    
    // Validación adicional para contenido vacío
    if (Object.keys(contentData).length === 0) {
      throw new Error('Text content is required');
    }
    
    // Validar solo los campos requeridos que deben estar en contentData
    // projectId se pasa como parámetro separado, no necesita estar en contentData
    const contentValidation = ValidationUtils.validateObjectStructure(contentData, {
      required: ['content'],
      types: {
        content: 'string',
        entities: 'array',
        scenes: 'array',
        title: 'string',
        tags: 'array'
      }
    });
    
    if (!contentValidation.isValid) {
      throw new Error(`Invalid text content data: ${contentValidation.errors.join(', ')}`);
    }
    
    // Validación adicional para longitud de contenido
    if (contentData.content && contentData.content.length > 1000000) { // 1MB de texto
      throw new Error('Content too long: maximum 1,000,000 characters allowed');
    }
    
    console.log(`Guardando contenido textual del proyecto ${projectId}...`);
    
    try {
      // Verificar si ya existe contenido para este proyecto
      const existingContent = await this.getTextContent(projectId);
      
      if (existingContent && existingContent.id) {
        // Actualizar contenido existente
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.updateElement(existingContent.id, {
          ...contentData,
          projectId: projectId,
          type: 'textContent',
          updatedAt: new Date().toISOString()
        });
      } else {
        // Crear nuevo contenido
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.createElement({
          ...contentData,
          projectId: projectId,
          type: 'textContent',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      throw new Error(`Failed to save text content in SPM: ${error.message}`);
    }
  }

  /**
   * Crea contenido textual de fallback
   * @private
   * @param {string} projectId - ID del proyecto
   * @param {Object} contentData - Datos del contenido
   * @returns {Object} Contenido creado
   */
  _createFallbackTextContent(projectId, contentData) {
    const contentId = `fallback-content-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`Creando contenido textual fallback con ID: ${contentId}`);
    
    return {
      id: contentId,
      projectId: projectId,
      type: 'textContent',
      ...contentData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'created-fallback'
    };
  }

  /**
   * Actualiza contenido textual de fallback
   * @private
   * @param {string} contentId - ID del contenido
   * @param {Object} contentData - Datos del contenido
   * @returns {Object} Contenido actualizado
   */
  _updateFallbackTextContent(contentId, contentData) {
    console.log(`Actualizando contenido textual fallback con ID: ${contentId}`);
    
    return {
      id: contentId,
      ...contentData,
      updatedAt: new Date().toISOString(),
      status: 'updated-fallback'
    };
  }

  /**
   * Obtiene contenido generado de un proyecto
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contenido generado
   */
  async _getGeneratedContent(projectId) {
    const content = await this.tspmAdapter.findElements({
      projectId: projectId,
      type: 'generatedContent'
    });
    return content && content.length > 0 ? content[0] : null;
  }

  /**
   * Guarda contenido generado de un proyecto con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @param {Object} contentData - Datos del contenido generado
   * @returns {Promise<Object>} Contenido guardado
   */
  async saveGeneratedContent(projectId, contentData) {
    // Validar entrada usando utilidades de validación
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('Project ID is required');
    }
    
    // Validación adicional para UUID válido
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('Invalid project ID');
    }
    
    if (!contentData || typeof contentData !== 'object') {
      throw new Error('Invalid generated content');
    }
    
    // Validación adicional para contenido vacío
    if (Object.keys(contentData).length === 0) {
      throw new Error('Generated content is required');
    }
    
    console.log(`Guardando contenido generado del proyecto ${projectId}...`);
    
    try {
      // Verificar si ya existe contenido generado para este proyecto
      const existingContent = await this._getGeneratedContent(projectId);
      
      if (existingContent && existingContent.id) {
        // Actualizar contenido existente
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.updateElement(existingContent.id, {
          ...contentData,
          projectId: projectId,
          type: 'generatedContent',
          updatedAt: new Date().toISOString()
        });
      } else {
        // Crear nuevo contenido
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.createElement({
          ...contentData,
          projectId: projectId,
          type: 'generatedContent',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      throw new Error(`Failed to save generated content in SPM: ${error.message}`);
    }
  }

  /**
   * Guarda contenido de video de un proyecto con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @param {Object} contentData - Datos del contenido de video
   * @returns {Promise<Object>} Contenido guardado
   */
  async saveVideoContent(projectId, contentData) {
    // Validar entrada usando utilidades de validación
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('Project ID is required');
    }
    
    // Validación adicional para UUID válido
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('Invalid project ID');
    }
    
    if (!contentData || typeof contentData !== 'object') {
      throw new Error('Invalid video content');
    }
    
    // Validación adicional para contenido vacío
    if (Object.keys(contentData).length === 0) {
      throw new Error('Video content is required');
    }
    
    console.log(`Guardando contenido de video del proyecto ${projectId}...`);
    
    try {
      // Verificar si ya existe contenido de video para este proyecto
      const existingContent = await this._getVideoContent(projectId);
      
      if (existingContent && existingContent.id) {
        // Actualizar contenido existente
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.updateElement(existingContent.id, {
          ...contentData,
          projectId: projectId,
          type: 'videoContent',
          updatedAt: new Date().toISOString()
        });
      } else {
        // Crear nuevo contenido
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.createElement({
          ...contentData,
          projectId: projectId,
          type: 'videoContent',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      throw new Error(`Failed to save video content in SPM: ${error.message}`);
    }
  }

  /**
   * Guarda contenido editado de un proyecto con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @param {Object} contentData - Datos del contenido editado
   * @returns {Promise<Object>} Contenido guardado
   */
  async saveEditedContent(projectId, contentData) {
    // Validar entrada usando utilidades de validación
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('Project ID is required');
    }
    
    // Validación adicional para UUID válido
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('Invalid project ID');
    }
    
    if (!contentData || typeof contentData !== 'object') {
      throw new Error('Invalid edited content');
    }
    
    // Validación adicional para contenido vacío
    if (Object.keys(contentData).length === 0) {
      throw new Error('Edited content is required');
    }
    
    console.log(`Guardando contenido editado del proyecto ${projectId}...`);
    
    try {
      // Verificar si ya existe contenido editado para este proyecto
      const existingContent = await this._getEditedContent(projectId);
      
      if (existingContent && existingContent.id) {
        // Actualizar contenido existente
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.updateElement(existingContent.id, {
          ...contentData,
          projectId: projectId,
          type: 'editedContent',
          updatedAt: new Date().toISOString()
        });
      } else {
        // Crear nuevo contenido
        // Usar directamente el tspmAdapter para permitir que los errores se propaguen
        return await this.tspmAdapter.createElement({
          ...contentData,
          projectId: projectId,
          type: 'editedContent',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      throw new Error(`Failed to save edited content in SPM: ${error.message}`);
    }
  }

  /**
   * Obtiene datos de una escena con manejo de errores mejorado y fallback
   * @param {string} sceneId - ID de la escena
   * @returns {Promise<Object>} Datos de la escena
   */
  async getSceneData(sceneId) {
    // Validar entrada
    if (!sceneId || typeof sceneId !== 'string') {
      throw new Error('Scene ID is required');
    }
    
    try {
      console.log(`Obteniendo datos de la escena ${sceneId} de SPM...`);
      
      // Usar directamente el tspmAdapter para permitir que los errores se propaguen
      return await this.tspmAdapter.getSceneData(sceneId);
    } catch (error) {
      throw new Error(`Failed to get scene data: ${error.message}`);
    }
  }

  /**
   * Obtiene datos de un personaje con manejo de errores mejorado y fallback
   * @param {string} characterId - ID del personaje
   * @returns {Promise<Object>} Datos del personaje
   */
  async getCharacterData(characterId) {
    // Validar entrada
    if (!characterId || typeof characterId !== 'string') {
      throw new Error('Character ID is required');
    }
    
    try {
      console.log(`Obteniendo datos del personaje ${characterId} de SPM...`);
      
      // Usar directamente el tspmAdapter para permitir que los errores se propaguen
      return await this.tspmAdapter.getCharacterData(characterId);
    } catch (error) {
      throw new Error(`Failed to get character data: ${error.message}`);
    }
  }

  /**
   * Obtiene contexto de un proyecto con manejo de errores mejorado y fallback
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contexto del proyecto
   */
  async getProjectContext(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('Project ID is required');
    }
    
    try {
      console.log(`Obteniendo contexto del proyecto ${projectId} de SPM...`);
      
      // Usar directamente el tspmAdapter para permitir que los errores se propaguen
      return await this.tspmAdapter.getProjectContext(projectId);
    } catch (error) {
      throw new Error(`Failed to get project context: ${error.message}`);
    }
  }

  /**
   * Obtiene contenido de video de un proyecto
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contenido de video
   */
  async _getVideoContent(projectId) {
    const content = await this.tspmAdapter.findElements({
      projectId: projectId,
      type: 'videoContent'
    });
    return content && content.length > 0 ? content[0] : null;
  }

  /**
   * Obtiene contenido editado de un proyecto
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contenido editado
   */
  async _getEditedContent(projectId) {
    const content = await this.tspmAdapter.findElements({
      projectId: projectId,
      type: 'editedContent'
    });
    return content && content.length > 0 ? content[0] : null;
  }

  /**
   * Obtiene datos de escena de fallback
   * @private
   * @param {string} sceneId - ID de la escena
   * @returns {Object} Datos de la escena
   */
  _getFallbackSceneData(sceneId) {
    console.log(`Usando datos simulados para escena ${sceneId}`);
    
    return {
      id: sceneId,
      type: 'scene',
      content: `Contenido de la escena ${sceneId} (Fallback)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'fallback'
    };
  }

  /**
   * Obtiene datos de personaje de fallback
   * @private
   * @param {string} characterId - ID del personaje
   * @returns {Object} Datos del personaje
   */
  _getFallbackCharacterData(characterId) {
    console.log(`Usando datos simulados para personaje ${characterId}`);
    
    return {
      id: characterId,
      type: 'character',
      name: `Personaje ${characterId} (Fallback)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'fallback'
    };
  }

  /**
   * Obtiene contexto de proyecto de fallback
   * @private
   * @param {string} projectId - ID del proyecto
   * @returns {Object} Contexto del proyecto
   */
  _getFallbackProjectContext(projectId) {
    console.log(`Usando datos simulados para contexto del proyecto ${projectId}`);
    
    return {
      id: projectId,
      type: 'projectContext',
      context: `Contexto del proyecto ${projectId} (Fallback)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'fallback'
    };
  }

  /**
   * Ejecuta una operación opcional con degradación elegante
   * @param {Function} operation - Operación opcional
   * @param {string} featureName - Nombre de la característica opcional
   * @param {any} defaultValue - Valor por defecto si la operación falla
   * @returns {Promise<any>} Resultado de la operación o valor por defecto
   */
  async executeOptionalFeature(operation, featureName, defaultValue = null) {
    // Verificar si las características opcionales están habilitadas
    if (!this.config.enableOptionalFeatures) {
      console.debug(`Característica opcional ${featureName} deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    // Verificar si esta característica específica está deshabilitada
    if (this.optionalFeaturesStatus.has(featureName) && 
        this.optionalFeaturesStatus.get(featureName) === 'disabled') {
      console.debug(`Característica opcional ${featureName} específicamente deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    try {
      const result = await FallbackUtils.withSilentDegradation(
        operation,
        defaultValue,
        { operationName: featureName }
      );
      
      // Marcar característica como disponible
      this.optionalFeaturesStatus.set(featureName, 'available');
      return result;
    } catch (error) {
      // Marcar característica como fallida
      this.optionalFeaturesStatus.set(featureName, 'failed');
      console.warn(`Característica opcional ${featureName} fallida, usando valor por defecto: ${error.message}`);
      return defaultValue;
    }
  }

  /**
   * Deshabilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a deshabilitar
   */
  disableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'disabled');
    console.log(`Característica opcional ${featureName} deshabilitada`);
  }

  /**
   * Habilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a habilitar
   */
  enableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'available');
    console.log(`Característica opcional ${featureName} habilitada`);
  }

  /**
   * Obtiene el estado de las características opcionales
   * @returns {Map} Estado de las características opcionales
   */
  getOptionalFeaturesStatus() {
    return new Map(this.optionalFeaturesStatus);
  }
}

module.exports = SPMAdapter;