// src/modules/multimedia-storage/asset-categorizer.js
// Categorizador inteligente de assets multimedia para el SPM

class AssetCategorizer {
  constructor() {
    // Definir categorías y tipos de assets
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
      },
      video: {
        scene_video: ['scene', 'clip', 'segment'],
        compilation: ['compilation', 'final', 'complete'],
        transition: ['transition', 'effect', 'mix']
      }
    };
    
    // Definir prioridades para la categorización
    this.priorityKeywords = {
      character: 10,
      scene: 8,
      dialogue: 9,
      narration: 7,
      effect: 6,
      object: 5,
      concept: 4
    };
  }

  /**
   * Categoriza un asset basado en sus metadatos y contexto
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena (opcional)
   * @param {Object} characterData - Datos del personaje (opcional)
   * @returns {Object} Información de categorización
   */
  categorizeAsset(assetData, sceneContext = null, characterData = null) {
    try {
      const category = this._determineCategory(assetData, sceneContext, characterData);
      const subcategory = this._determineSubcategory(assetData, sceneContext, characterData);
      const priority = this._calculatePriority(subcategory);
      const tags = this._extractTags(assetData, sceneContext, characterData);
      
      return {
        category: category,
        subcategory: subcategory,
        priority: priority,
        tags: tags,
        confidence: this._calculateConfidence(assetData, sceneContext, characterData)
      };
    } catch (error) {
      console.error('Error categorizing asset:', error);
      // Retornar categorización por defecto
      return {
        category: 'unknown',
        subcategory: 'unknown',
        priority: 0,
        tags: [],
        confidence: 0.0
      };
    }
  }

  /**
   * Determina la categoría principal del asset
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {string} Categoría principal
   */
  _determineCategory(assetData, sceneContext, characterData) {
    // Primero verificar el tipo MIME si está disponible
    if (assetData.mime_type) {
      if (assetData.mime_type.startsWith('audio/')) return 'audio';
      if (assetData.mime_type.startsWith('image/')) return 'image';
      if (assetData.mime_type.startsWith('video/')) return 'video';
    }
    
    // Si no, verificar el tipo de media especificado
    if (assetData.media_type) {
      const lowerMediaType = assetData.media_type.toLowerCase();
      if (lowerMediaType.includes('audio') || lowerMediaType.includes('voice')) return 'audio';
      if (lowerMediaType.includes('image') || lowerMediaType.includes('picture')) return 'image';
      if (lowerMediaType.includes('video') || lowerMediaType.includes('clip')) return 'video';
    }
    
    // Como fallback, usar la extensión del archivo
    if (assetData.file_name) {
      const extension = assetData.file_name.split('.').pop().toLowerCase();
      if (['mp3', 'wav', 'ogg', 'aac'].includes(extension)) return 'audio';
      if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension)) return 'image';
      if (['mp4', 'avi', 'mov', 'wmv'].includes(extension)) return 'video';
    }
    
    return 'unknown';
  }

  /**
   * Determina la subcategoría del asset
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {string} Subcategoría
   */
  _determineSubcategory(assetData, sceneContext, characterData) {
    const content = this._getAssetContent(assetData, sceneContext, characterData);
    const lowerContent = content.toLowerCase();
    
    // Verificar si hay datos de personaje
    if (characterData && characterData.name) {
      return 'character';
    }
    
    // Verificar si hay contexto de escena
    if (sceneContext) {
      if (sceneContext.type === 'dialogue' || lowerContent.includes('dialogue') || lowerContent.includes('said')) {
        return 'dialogue';
      }
      if (sceneContext.type === 'narration' || lowerContent.includes('narrator') || lowerContent.includes('told')) {
        return 'narration';
      }
    }
    
    // Buscar keywords en el contenido
    for (const [category, subcategories] of Object.entries(this.assetCategories)) {
      for (const [subcategory, keywords] of Object.entries(subcategories)) {
        if (keywords.some(keyword => lowerContent.includes(keyword))) {
          return subcategory;
        }
      }
    }
    
    // Por defecto, usar el tipo de media
    if (assetData.media_type) {
      return assetData.media_type.toLowerCase();
    }
    
    return 'unknown';
  }

  /**
   * Calcula la prioridad del asset
   * @param {string} subcategory - Subcategoría del asset
   * @returns {number} Prioridad (0-10)
   */
  _calculatePriority(subcategory) {
    return this.priorityKeywords[subcategory] || 5;
  }

  /**
   * Extrae tags del asset
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {Array} Array de tags
   */
  _extractTags(assetData, sceneContext, characterData) {
    const tags = new Set();
    
    // Tags desde datos del asset
    if (assetData.tags && Array.isArray(assetData.tags)) {
      assetData.tags.forEach(tag => tags.add(tag.toLowerCase()));
    }
    
    // Tags desde metadatos
    if (assetData.metadata) {
      Object.keys(assetData.metadata).forEach(key => {
        if (typeof assetData.metadata[key] === 'string') {
          tags.add(assetData.metadata[key].toLowerCase());
        }
      });
    }
    
    // Tags desde contexto de escena
    if (sceneContext) {
      if (sceneContext.emotional_tone) tags.add(sceneContext.emotional_tone.toLowerCase());
      if (sceneContext.scene_type) tags.add(sceneContext.scene_type.toLowerCase());
      if (sceneContext.location) tags.add(sceneContext.location.toLowerCase());
    }
    
    // Tags desde datos de personaje
    if (characterData) {
      if (characterData.name) tags.add(characterData.name.toLowerCase());
      if (characterData.role) tags.add(characterData.role.toLowerCase());
      if (characterData.attributes) {
        Object.keys(characterData.attributes).forEach(attr => {
          tags.add(attr.toLowerCase());
        });
      }
    }
    
    return Array.from(tags);
  }

  /**
   * Calcula la confianza en la categorización
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {number} Confianza (0.0-1.0)
   */
  _calculateConfidence(assetData, sceneContext, characterData) {
    let confidence = 0.5; // Confianza base
    
    // Aumentar confianza basada en información disponible
    if (assetData.mime_type) confidence += 0.2;
    if (assetData.media_type) confidence += 0.1;
    if (sceneContext) confidence += 0.1;
    if (characterData) confidence += 0.1;
    
    // Limitar a 1.0
    return Math.min(confidence, 1.0);
  }

  /**
   * Obtiene el contenido del asset para análisis
   * @param {Object} assetData - Datos del asset
   * @param {Object} sceneContext - Contexto de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {string} Contenido del asset
   */
  _getAssetContent(assetData, sceneContext, characterData) {
    let content = '';
    
    // Construir contenido desde diferentes fuentes
    if (assetData.description) content += assetData.description + ' ';
    if (assetData.file_name) content += assetData.file_name + ' ';
    if (sceneContext && sceneContext.content) content += sceneContext.content + ' ';
    if (characterData && characterData.name) content += characterData.name + ' ';
    
    return content.trim();
  }

  /**
   * Obtiene todas las categorías disponibles
   * @returns {Object} Categorías y subcategorías
   */
  getAvailableCategories() {
    return { ...this.assetCategories };
  }

  /**
   * Agrega una nueva categoría
   * @param {string} category - Categoría principal
   * @param {string} subcategory - Subcategoría
   * @param {Array} keywords - Keywords asociadas
   */
  addCategory(category, subcategory, keywords) {
    if (!this.assetCategories[category]) {
      this.assetCategories[category] = {};
    }
    
    this.assetCategories[category][subcategory] = keywords;
  }
}

module.exports = { AssetCategorizer };