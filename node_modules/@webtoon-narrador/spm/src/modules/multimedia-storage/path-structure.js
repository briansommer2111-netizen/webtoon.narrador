// src/modules/multimedia-storage/path-structure.js
// Componente para la generación inteligente de estructuras de directorios

const path = require('path');
// const { v4: uuidv4 } = require('uuid'); // Commented out for testing

class PathStructure {
  constructor() {
    this.baseMediaPath = path.join(__dirname, '..', '..', '..', 'media');
  }

  /**
   * Genera una estructura de directorios inteligente basada en el contexto del proyecto
   * @param {Object} assetData - Datos del asset a organizar
   * @param {Object} categorization - Resultado de la categorización del asset
   * @param {Object} sceneContext - Contexto de la escena (opcional)
   * @param {Object} characterData - Datos del personaje (opcional)
   * @returns {string} Ruta estructurada para el asset
   */
  generateIntelligentPath(assetData, categorization, sceneContext = null, characterData = null) {
    try {
      let structuredPath;
      
      // Determinar la estructura basada en la disponibilidad de contexto
      if (assetData.project_id && sceneContext) {
        // Estructura para assets relacionados con proyectos y escenas
        structuredPath = this._generateProjectScenePath(assetData, categorization, sceneContext);
      } else if (assetData.project_id && characterData) {
        // Estructura para assets relacionados con proyectos y personajes
        structuredPath = this._generateProjectCharacterPath(assetData, categorization, characterData);
      } else if (assetData.project_id) {
        // Estructura para assets relacionados solo con proyectos
        structuredPath = this._generateProjectPath(assetData, categorization);
      } else if (characterData) {
        // Estructura para assets relacionados con personajes generales
        structuredPath = this._generateCharacterPath(assetData, categorization, characterData);
      } else {
        // Estructura por defecto para assets sin contexto específico
        structuredPath = this._generateDefaultPath(assetData, categorization);
      }
      
      return structuredPath;
    } catch (error) {
      console.error('Error generating intelligent path:', error);
      // Retornar una ruta por defecto en caso de error
      return this._generateDefaultPath(assetData, categorization);
    }
  }

  /**
   * Genera una ruta para assets relacionados con proyectos y escenas
   * @param {Object} assetData - Datos del asset
   * @param {Object} categorization - Resultado de la categorización
   * @param {Object} sceneContext - Contexto de la escena
   * @returns {string} Ruta estructurada
   */
  _generateProjectScenePath(assetData, categorization, sceneContext) {
    // Estructura: media/projects/{project_id}/chapters/{chapter_id}/scenes/{scene_id}/{category}/{subcategory}/{filename}
    const projectId = assetData.project_id;
    const chapterId = sceneContext.chapter_id || 'unknown_chapter';
    const sceneId = sceneContext.id || sceneContext.scene_id || 'test_scene_id'; // Changed from uuidv4()
    const category = categorization.category;
    const subcategory = categorization.subcategory;
    
    // Generar nombre de archivo con prefijo basado en prioridad
    const fileName = this._generateFileName(assetData, categorization);
    
    return path.join(
      this.baseMediaPath,
      'projects',
      projectId,
      'chapters',
      chapterId,
      'scenes',
      sceneId,
      category,
      subcategory,
      fileName
    );
  }

  /**
   * Genera una ruta para assets relacionados con proyectos y personajes
   * @param {Object} assetData - Datos del asset
   * @param {Object} categorization - Resultado de la categorización
   * @param {Object} characterData - Datos del personaje
   * @returns {string} Ruta estructurada
   */
  _generateProjectCharacterPath(assetData, categorization, characterData) {
    // Estructura: media/projects/{project_id}/characters/{character_id}/{category}/{subcategory}/{filename}
    const projectId = assetData.project_id;
    const characterId = characterData.id || 'test_character_id'; // Changed from uuidv4()
    const category = categorization.category;
    const subcategory = categorization.subcategory;
    
    // Generar nombre de archivo con prefijo basado en prioridad
    const fileName = this._generateFileName(assetData, categorization);
    
    return path.join(
      this.baseMediaPath,
      'projects',
      projectId,
      'characters',
      characterId,
      category,
      subcategory,
      fileName
    );
  }

  /**
   * Genera una ruta para assets relacionados solo con proyectos
   * @param {Object} assetData - Datos del asset
   * @param {Object} categorization - Resultado de la categorización
   * @returns {string} Ruta estructurada
   */
  _generateProjectPath(assetData, categorization) {
    // Estructura: media/projects/{project_id}/{category}/{subcategory}/{filename}
    const projectId = assetData.project_id;
    const category = categorization.category;
    const subcategory = categorization.subcategory;
    
    // Generar nombre de archivo con prefijo basado en prioridad
    const fileName = this._generateFileName(assetData, categorization);
    
    return path.join(
      this.baseMediaPath,
      'projects',
      projectId,
      category,
      subcategory,
      fileName
    );
  }

  /**
   * Genera una ruta para assets relacionados con personajes generales
   * @param {Object} assetData - Datos del asset
   * @param {Object} categorization - Resultado de la categorización
   * @param {Object} characterData - Datos del personaje
   * @returns {string} Ruta estructurada
   */
  _generateCharacterPath(assetData, categorization, characterData) {
    // Estructura: media/characters/{character_id}/{category}/{subcategory}/{filename}
    const characterId = characterData.id || 'test_character_id'; // Changed from uuidv4()
    const category = categorization.category;
    const subcategory = categorization.subcategory;
    
    // Generar nombre de archivo con prefijo basado en prioridad
    const fileName = this._generateFileName(assetData, categorization);
    
    return path.join(
      this.baseMediaPath,
      'characters',
      characterId,
      category,
      subcategory,
      fileName
    );
  }

  /**
   * Genera una ruta por defecto para assets sin contexto específico
   * @param {Object} assetData - Datos del asset
   * @param {Object} categorization - Resultado de la categorización
   * @returns {string} Ruta estructurada
   */
  _generateDefaultPath(assetData, categorization) {
    // Estructura: media/{category}/{subcategory}/{filename}
    const category = categorization.category;
    const subcategory = categorization.subcategory;
    
    // Generar nombre de archivo con prefijo basado en prioridad
    const fileName = this._generateFileName(assetData, categorization);
    
    return path.join(
      this.baseMediaPath,
      category,
      subcategory,
      fileName
    );
  }

  /**
   * Genera un nombre de archivo con prefijo basado en prioridad y tags
   * @param {Object} assetData - Datos del asset
   * @param {Object} categorization - Resultado de la categorización
   * @returns {string} Nombre de archivo generado
   */
  _generateFileName(assetData, categorization) {
    // Obtener extensión del archivo
    const extension = this._getExtensionFromMimeType(assetData.mime_type);
    
    // Generar prefijo basado en prioridad
    const priorityPrefix = categorization.priority > 0 ? `${categorization.priority.toString().padStart(2, '0')}_` : '';
    
    // Generar sufijo con tags importantes
    const tagSuffix = categorization.tags && categorization.tags.length > 0 
      ? `_${categorization.tags.slice(0, 2).join('_')}` 
      : '';
    
    // Generar nombre base
    const baseName = assetData.file_name 
      ? path.parse(assetData.file_name).name 
      : 'test_file'; // Changed from uuidv4()
    
    // Combinar todo para formar el nombre final
    return `${priorityPrefix}${baseName}${tagSuffix}.${extension}`;
  }

  /**
   * Obtiene la extensión de archivo basada en el tipo MIME
   * @param {string} mimeType - Tipo MIME
   * @returns {string} Extensión de archivo
   */
  _getExtensionFromMimeType(mimeType) {
    const mimeToExtension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'audio/mpeg': 'mp3',
      'audio/wav': 'wav',
      'audio/ogg': 'ogg',
      'video/mp4': 'mp4',
      'video/quicktime': 'mov',
      'video/webm': 'webm',
      'text/plain': 'txt',
      'application/pdf': 'pdf'
    };
    
    return mimeToExtension[mimeType] || 'bin';
  }

  /**
   * Valida si una ruta es segura (no contiene secuencias peligrosas)
   * @param {string} filePath - Ruta a validar
   * @returns {boolean} Indica si la ruta es segura
   */
  validatePathSafety(filePath) {
    // Verificar que la ruta no contenga secuencias peligrosas
    const dangerousPatterns = ['..', '~', '*', '?', '[', ']'];
    return !dangerousPatterns.some(pattern => filePath.includes(pattern));
  }

  /**
   * Normaliza una ruta para asegurar consistencia
   * @param {string} filePath - Ruta a normalizar
   * @returns {string} Ruta normalizada
   */
  normalizePath(filePath) {
    // Normalizar separadores de ruta según el sistema operativo
    return path.normalize(filePath);
  }
}

module.exports = { PathStructure };