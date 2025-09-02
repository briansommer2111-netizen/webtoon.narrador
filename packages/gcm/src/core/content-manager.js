// src/core/content-manager.js
// Gestor de contenido principal del módulo GCM

const { v4: uuidv4 } = require('uuid');
const path = require('path');
const ValidationUtils = require('../utils/validation-utils');

class ContentManager {
  constructor(spmAdapter, driveService, promptGenerator, fileManager) {
    this.spmAdapter = spmAdapter;
    this.driveService = driveService;
    this.promptGenerator = promptGenerator;
    this.fileManager = fileManager;
    
    // Registro de solicitudes pendientes
    this.pendingRequests = new Map();
    
    // Configuración de categorización (simulando el sistema de SPM)
    this.assetCategories = {
      audio: {
        dialogue: ['dialogue', 'speech', 'conversation'],
        narration: ['narration', 'voiceover', 'storytelling'],
        effect: ['effect', 'sound', 'ambient', 'music'],
        character_voice: ['voice', 'character', 'persona']
      },
      image: {
        character: ['character', 'person', 'figure'],
        scene: ['scene', 'background', 'environment'],
        object: ['object', 'item', 'prop'],
        concept: ['concept', 'idea', 'design']
      }
    };
  }

  /**
   * Genera prompts para contenido multimedia
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido (tts, image)
   * @returns {Promise<Object>} Prompts generados
   */
  async generatePrompts(sceneId, contentType) {
    try {
      console.log(`Generando prompts para escena ${sceneId}, tipo ${contentType}`);
      
      // Obtener datos de la escena desde SPM
      const sceneData = await this.spmAdapter.getSceneData(sceneId);
      
      // Obtener datos de personajes desde SPM
      const characterData = sceneData.characters && sceneData.characters.length > 0 ? 
        await this.spmAdapter.getCharacterData(sceneData.characters[0].id) : null;
      
      // Generar prompts usando el generador
      const prompts = await this.promptGenerator.generatePrompts(sceneData, characterData, contentType);
      
      return prompts;
    } catch (error) {
      console.error(`Error generando prompts para escena ${sceneId}:`, error);
      throw error;
    }
  }

  /**
   * Procesa la carga manual de archivos
   * @param {Buffer} fileBuffer - Buffer del archivo
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido
   * @param {Object} metadata - Metadatos adicionales
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processManualUpload(fileBuffer, sceneId, contentType, metadata = {}) {
    try {
      console.log(`Procesando carga manual para escena ${sceneId}, tipo ${contentType}`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(sceneId)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isNonEmptyString(contentType)) {
        throw new Error('Tipo de contenido inválido: se requiere una cadena no vacía');
      }
      
      if (!fileBuffer || !(fileBuffer instanceof Buffer)) {
        throw new Error('Buffer de archivo inválido: se requiere un Buffer');
      }
      
      // Validar tamaño del archivo
      const fileSize = fileBuffer.length;
      if (fileSize > 100 * 1024 * 1024) { // 100MB máximo
        throw new Error('Archivo demasiado grande: máximo 100MB permitidos');
      }
      
      // Obtener datos de la escena desde SPM
      const sceneData = await this.spmAdapter.getSceneData(sceneId);
      
      // Obtener datos del personaje principal
      const characterData = sceneData.characters && sceneData.characters.length > 0 ? 
        await this.spmAdapter.getCharacterData(sceneData.characters[0].id) : null;
      
      // Categorizar el archivo
      const categorization = this._categorizeAsset({
        contentType: contentType,
        description: metadata.description || '',
        ...metadata
      }, sceneData, characterData);
      
      // Renombrar archivo según estructura SPM
      const originalName = metadata.originalName || `upload_${Date.now()}.${this._getExtensionFromContentType(contentType)}`;
      const newName = this.fileManager.renameFileForSPM(originalName, categorization, sceneData, characterData);
      
      // Guardar archivo temporalmente
      const tempPath = await this.fileManager.saveTempFile(fileBuffer, newName);
      
      // Validar archivo con reglas específicas por tipo de contenido
      const validationRules = this._getValidationRules(contentType);
      const validationResult = this.fileManager.validateFile(fileBuffer, metadata.mimeType || 'application/octet-stream', validationRules);
      
      if (!validationResult.isValid) {
        throw new Error(`Archivo no válido: ${validationResult.errors.join(', ')}`);
      }
      
      // Almacenar en SPM
      const fileData = {
        project_id: sceneData.project_id,
        scene_id: sceneId,
        file_name: newName,
        mime_type: metadata.mimeType || this._getMimeTypeFromContentType(contentType),
        description: metadata.description || `Archivo ${contentType} para escena ${sceneId}`,
        extension: this._getExtensionFromContentType(contentType),
        ...metadata
      };
      
      const storageResult = await this.spmAdapter.storeMediaFile(fileData, fileBuffer, sceneData, characterData);
      
      // Limpiar archivo temporal
      await this.fileManager.deleteTempFile(tempPath);
      
      return {
        success: true,
        file_info: storageResult,
        categorization: categorization,
        validation: validationResult,
        processed_at: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error procesando carga manual para escena ${sceneId}:`, error);
      throw error;
    }
  }

  /**
   * Envía una solicitud automática
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido
   * @returns {Promise<Object>} Resultado del envío
   */
  async sendAutomaticRequest(sceneId, contentType) {
    try {
      console.log(`Enviando solicitud automática para escena ${sceneId}, tipo ${contentType}`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(sceneId)) {
        throw new Error('ID de escena inválido: se requiere un UUID válido');
      }
      
      if (!ValidationUtils.isNonEmptyString(contentType)) {
        throw new Error('Tipo de contenido inválido: se requiere una cadena no vacía');
      }
      
      // Validar datos de solicitud
      const requestData = { scene_id: sceneId, type: contentType };
      const requestValidation = ValidationUtils.validateAutomaticRequest(requestData);
      if (!requestValidation.isValid) {
        throw new Error(`Datos de solicitud inválidos: ${requestValidation.errors.join(', ')}`);
      }
      
      // Obtener datos de la escena desde SPM
      const sceneData = await this.spmAdapter.getSceneData(sceneId);
      
      // Generar prompts
      const prompts = await this.generatePrompts(sceneId, contentType);
      
      // Crear ID único para la solicitud
      const requestId = `GCM-${Date.now()}-${contentType.toUpperCase()}-${sceneId}`;
      
      // Crear solicitud estructurada
      const request = {
        request_id: requestId,
        type: contentType,
        scene_id: sceneId,
        scene_data: sceneData,
        prompts: prompts,
        priority: this._calculatePriority(contentType, sceneData),
        metadata: {
          created_at: new Date().toISOString(),
          status: 'pending'
        }
      };
      
      // Registrar solicitud pendiente
      this.pendingRequests.set(requestId, {
        ...request,
        sent_at: new Date().toISOString()
      });
      
      // Enviar a Google Drive si el servicio está disponible
      let driveResult = null;
      if (this.driveService) {
        driveResult = await this.driveService.uploadRequestToInputFolder(request);
      }
      
      return {
        request_id: requestId,
        request: request,
        drive_result: driveResult,
        sent_at: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error enviando solicitud automática para escena ${sceneId}:`, error);
      throw error;
    }
  }

  /**
   * Verifica los resultados procesados
   * @returns {Promise<Array>} Lista de resultados procesados
   */
  async checkProcessedResults() {
    try {
      console.log('Verificando resultados procesados');
      
      // Si no hay solicitudes pendientes, no hay nada que verificar
      if (this.pendingRequests.size === 0) {
        return [];
      }
      
      // Verificar carpeta de salida en Google Drive
      const outputFiles = await this.driveService.checkOutputFolder();
      
      const processedResults = [];
      
      // Verificar cada solicitud pendiente
      for (const [requestId, requestInfo] of this.pendingRequests.entries()) {
        try {
          const result = await this.driveService.checkForProcessedRequest(requestId);
          
          if (result) {
            // Procesar resultado encontrado
            const processedResult = await this._processDriveResult(result, requestInfo);
            processedResults.push(processedResult);
            
            // Remover solicitud de pendientes
            this.pendingRequests.delete(requestId);
          }
        } catch (error) {
          console.error(`Error procesando resultado para solicitud ${requestId}:`, error);
        }
      }
      
      return processedResults;
    } catch (error) {
      console.error('Error verificando resultados procesados:', error);
      throw error;
    }
  }

  /**
   * Almacena contenido en SPM
   * @param {Object} fileData - Datos del archivo
   * @param {Object} sceneContext - Contexto de la escena
   * @returns {Promise<Object>} Resultado del almacenamiento
   */
  async storeInSPM(fileData, sceneContext) {
    try {
      console.log('Almacenando contenido en SPM');
      
      // Obtener datos del personaje si está disponible
      const characterData = sceneContext.characters && sceneContext.characters.length > 0 ? 
        await this.spmAdapter.getCharacterData(sceneContext.characters[0].id) : null;
      
      // Categorizar el archivo
      const categorization = this._categorizeAsset(fileData, sceneContext, characterData);
      
      // Renombrar archivo según estructura SPM
      const originalName = fileData.file_name || `file_${Date.now()}.${fileData.extension || 'bin'}`;
      const newName = this.fileManager.renameFileForSPM(originalName, categorization, sceneContext, characterData);
      
      // Actualizar datos del archivo con el nuevo nombre
      const updatedFileData = {
        ...fileData,
        file_name: newName
      };
      
      // Almacenar en SPM (simulación)
      const storageResult = await this.spmAdapter.storeMediaFile(updatedFileData, fileData.content, sceneContext, characterData);
      
      return {
        success: true,
        file_info: storageResult,
        categorization: categorization,
        stored_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error almacenando contenido en SPM:', error);
      throw error;
    }
  }

  /**
   * Categoriza un asset según su contenido y contexto
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {Object} Categorización del asset
   */
  _categorizeAsset(assetData, sceneContext = null, characterData = null) {
    try {
      const contentType = assetData.contentType || 'unknown';
      const description = assetData.description || '';
      
      let category = 'unknown';
      let subcategory = 'unknown';
      let priority = 0;
      const tags = [];
      
      // Determinar categoría basada en el tipo de contenido
      if (contentType.includes('audio') || contentType.includes('tts')) {
        category = 'audio';
        
        // Determinar subcategoría para audio
        if (description.includes('dialogue') || description.includes('speech')) {
          subcategory = 'dialogue';
          priority = 9;
        } else if (description.includes('narration') || description.includes('voiceover')) {
          subcategory = 'narration';
          priority = 7;
        } else {
          subcategory = 'effect';
          priority = 6;
        }
      } else if (contentType.includes('image')) {
        category = 'image';
        
        // Determinar subcategoría para imagen
        if (characterData && (description.includes('character') || description.includes('person'))) {
          subcategory = 'character';
          priority = 10;
        } else if (description.includes('scene') || description.includes('background')) {
          subcategory = 'scene';
          priority = 8;
        } else {
          subcategory = 'object';
          priority = 5;
        }
      }
      
      // Agregar tags basados en descripción
      const allKeywords = (description + ' ' + (sceneContext?.content || '')).toLowerCase();
      if (allKeywords.includes('happy')) tags.push('happy');
      if (allKeywords.includes('sad')) tags.push('sad');
      if (allKeywords.includes('angry')) tags.push('angry');
      if (allKeywords.includes('surprised')) tags.push('surprised');
      if (allKeywords.includes('scared')) tags.push('scared');
      
      return {
        category,
        subcategory,
        priority,
        tags
      };
    } catch (error) {
      console.error('Error categorizando asset:', error);
      return {
        category: 'unknown',
        subcategory: 'unknown',
        priority: 0,
        tags: []
      };
    }
  }

  /**
   * Calcula la prioridad de una solicitud
   * @param {string} contentType - Tipo de contenido
   * @param {Object} sceneData - Datos de la escena
   * @returns {number} Prioridad calculada
   */
  _calculatePriority(contentType, sceneData) {
    // Prioridad base según tipo de contenido
    const basePriority = {
      'image': 10,
      'tts': 8,
      'audio': 6,
      'video': 4
    }[contentType] || 5;
    
    // Ajustar según posición en la historia
    const scenePosition = sceneData.number || 1;
    const positionAdjustment = Math.max(1, 11 - scenePosition); // Escenas iniciales tienen mayor prioridad
    
    return Math.min(10, basePriority + positionAdjustment);
  }

  /**
   * Obtiene las reglas de validación según el tipo de contenido
   * @param {string} contentType - Tipo de contenido
   * @returns {Object} Reglas de validación
   */
  _getValidationRules(contentType) {
    const rules = {
      maxSize: 100 * 1024 * 1024, // 100MB por defecto
      allowedMimeTypes: [],
      allowedExtensions: [],
      contentTypeValidation: null
    };
    
    // Reglas específicas por tipo de contenido
    if (contentType.includes('image')) {
      rules.maxSize = 50 * 1024 * 1024; // 50MB para imágenes
      rules.allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp'];
      rules.allowedExtensions = ['jpeg', 'jpg', 'png', 'gif', 'bmp'];
      rules.contentTypeValidation = 'image';
    } else if (contentType.includes('audio') || contentType.includes('tts')) {
      rules.maxSize = 50 * 1024 * 1024; // 50MB para audio
      rules.allowedMimeTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/mp4'];
      rules.allowedExtensions = ['mp3', 'wav', 'ogg', 'aac', 'mp4', 'm4a'];
      rules.contentTypeValidation = 'audio';
    } else if (contentType.includes('video')) {
      rules.maxSize = 100 * 1024 * 1024; // 100MB para video
      rules.allowedMimeTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
      rules.allowedExtensions = ['mp4', 'mov', 'avi', 'mkv'];
      rules.contentTypeValidation = 'video';
    } else {
      // Para texto u otros tipos
      rules.maxSize = 10 * 1024 * 1024; // 10MB para texto
      rules.allowedMimeTypes = ['text/plain', 'text/html', 'application/json'];
      rules.allowedExtensions = ['txt', 'html', 'json'];
      rules.contentTypeValidation = 'text';
    }
    
    return rules;
  }

  /**
   * Obtiene la extensión de archivo según el tipo de contenido
   * @param {string} contentType - Tipo de contenido
   * @returns {string} Extensión de archivo
   */
  _getExtensionFromContentType(contentType) {
    const extensions = {
      'image': 'jpg',
      'tts': 'mp3',
      'audio': 'mp3',
      'video': 'mp4'
    };
    
    // Buscar coincidencia parcial
    for (const [key, value] of Object.entries(extensions)) {
      if (contentType.includes(key)) {
        return value;
      }
    }
    
    return 'bin'; // Extensión por defecto
  }

  /**
   * Obtiene el tipo MIME según el tipo de contenido
   * @param {string} contentType - Tipo de contenido
   * @returns {string} Tipo MIME
   */
  _getMimeTypeFromContentType(contentType) {
    const mimeTypes = {
      'image': 'image/jpeg',
      'tts': 'audio/mpeg',
      'audio': 'audio/mpeg',
      'video': 'video/mp4'
    };
    
    // Buscar coincidencia parcial
    for (const [key, value] of Object.entries(mimeTypes)) {
      if (contentType.includes(key)) {
        return value;
      }
    }
    
    return 'application/octet-stream'; // Tipo MIME por defecto
  }

  /**
   * Procesa un resultado de Google Drive
   * @param {Object} result - Resultado de Drive
   * @param {Object} requestInfo - Información de la solicitud
   * @returns {Promise<Object>} Resultado procesado
   */
  async _processDriveResult(result, requestInfo) {
    try {
      console.log(`Procesando resultado de Drive para solicitud ${requestInfo.request_id}`);
      
      // Simular procesamiento del resultado
      const processedResult = {
        request_id: requestInfo.request_id,
        type: requestInfo.type,
        scene_id: requestInfo.scene_id,
        file_info: result.file,
        processed_at: new Date().toISOString(),
        status: 'completed'
      };
      
      return processedResult;
    } catch (error) {
      console.error(`Error procesando resultado de Drive para solicitud ${requestInfo.request_id}:`, error);
      throw error;
    }
  }
}

module.exports = { ContentManager };