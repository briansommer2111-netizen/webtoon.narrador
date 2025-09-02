// src/rules/entity-rules.js
// Reglas para extracción y validación de entidades

class EntityRules {
  constructor() {
    // Reglas para diferentes tipos de entidades
    this.characterRules = {
      // Patrones para identificar personajes
      namePatterns: [
        /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:el|la|los|las)\s+(?:protagonista|antagonista|personaje)/gi,
        /\b(?:señor|señora|señorita|don|doña|profesor|doctor|capitán)\s+([A-Z][a-z]+)/gi,
        /\b([A-Z][a-z]+)\s+(?:dijo|preguntó|exclamó|respondió|murmuró)/gi
      ],
      
      // Indicadores de roles
      roleIndicators: {
        protagonist: ['protagonista', 'principal', 'héroe', 'heroína'],
        antagonist: ['antagonista', 'villano', 'enemigo'],
        secondary: ['secundario', 'coadjuvante', 'amigo', 'aliado'],
        mentor: ['mentor', 'maestro', 'guía', 'anciano'],
        loveInterest: ['amor', 'amada', 'amante', 'novio', 'novia']
      },
      
      // Atributos físicos comunes
      physicalAttributes: [
        'alto', 'bajo', 'fuerte', 'débil', 'joven', 'viejo', 'hermoso', 'feo',
        'inteligente', 'tonto', 'valiente', 'cobarde', 'amable', 'cruel',
        'rubio', 'moreno', 'pelirrojo', 'calvo', 'gordo', 'flaco'
      ]
    };
    
    this.locationRules = {
      // Tipos de lugares
      locationTypes: {
        urban: ['ciudad', 'pueblo', 'aldea', 'metrópolis', 'urbe'],
        natural: ['bosque', 'montaña', 'río', 'mar', 'lago', 'desierto'],
        building: ['casa', 'castillo', 'palacio', 'cueva', 'templo', 'iglesia'],
        abstract: ['infierno', 'cielo', 'paraíso', 'mundo', 'reino']
      },
      
      // Descriptores de lugares
      locationDescriptors: [
        'grande', 'pequeño', 'oscuro', 'luminoso', 'antiguo', 'moderno',
        'misterioso', 'peligroso', 'seguro', 'hermoso', 'feo', 'raro'
      ]
    };
    
    this.objectRules = {
      // Categorías de objetos
      objectCategories: {
        weapon: ['espada', 'cuchillo', 'pistola', 'arco', 'lanza', 'hacha'],
        tool: ['herramienta', 'martillo', 'sierra', 'destornillador'],
        magical: ['varita', 'poción', 'hechizo', 'encantamiento', 'amuleto'],
        clothing: ['ropa', 'vestido', 'camisa', 'pantalón', 'sombrero'],
        food: ['comida', 'pan', 'fruta', 'carne', 'agua', 'vino']
      },
      
      // Calificadores de objetos
      objectQualifiers: [
        'mágico', 'antiguo', 'nuevo', 'brillante', 'oscuro', 'poderoso',
        'débil', 'roto', 'perfecto', 'raro', 'común', 'legendario'
      ]
    };
    
    // Umbrales de confianza
    this.confidenceThresholds = {
      minimum: 0.3,
      moderate: 0.5,
      high: 0.7,
      veryHigh: 0.9
    };
  }

  /**
   * Valida una entidad según las reglas
   * @param {Object} entity - Entidad a validar
   * @returns {Object} Resultado de validación
   */
  validateEntity(entity) {
    const validationResult = {
      isValid: false,
      confidence: entity.confidence || 0,
      issues: [],
      suggestions: []
    };
    
    // Verificar confianza mínima
    if (validationResult.confidence < this.confidenceThresholds.minimum) {
      validationResult.issues.push('Confianza por debajo del umbral mínimo');
    }
    
    // Validación específica por tipo
    switch (entity.type) {
      case 'character':
        this.validateCharacter(entity, validationResult);
        break;
      case 'location':
        this.validateLocation(entity, validationResult);
        break;
      case 'object':
        this.validateObject(entity, validationResult);
        break;
      default:
        validationResult.issues.push(`Tipo de entidad desconocido: ${entity.type}`);
    }
    
    // Determinar si es válida
    validationResult.isValid = validationResult.issues.length === 0 && 
                             validationResult.confidence >= this.confidenceThresholds.minimum;
    
    return validationResult;
  }

  /**
   * Valida un personaje
   * @param {Object} character - Personaje a validar
   * @param {Object} result - Resultado de validación
   */
  validateCharacter(character, result) {
    // Verificar nombre
    if (!character.name || character.name.trim().length === 0) {
      result.issues.push('Personaje sin nombre');
    } else if (character.name.length < 2) {
      result.issues.push('Nombre de personaje demasiado corto');
    }
    
    // Verificar nombre propio (debería comenzar con mayúscula)
    if (character.name && !/^[A-Z]/.test(character.name)) {
      result.suggestions.push('El nombre debería comenzar con mayúscula');
    }
    
    // Verificar subtipo
    if (!character.subtype || character.subtype === 'desconocido') {
      result.suggestions.push('Considerar asignar un rol específico al personaje');
    }
  }

  /**
   * Valida un lugar
   * @param {Object} location - Lugar a validar
   * @param {Object} result - Resultado de validación
   */
  validateLocation(location, result) {
    // Verificar nombre
    if (!location.name || location.name.trim().length === 0) {
      result.issues.push('Lugar sin nombre');
    } else if (location.name.length < 2) {
      result.issues.push('Nombre de lugar demasiado corto');
    }
    
    // Verificar nombre propio
    if (location.name && !/^[A-Z]/.test(location.name)) {
      result.suggestions.push('El nombre debería comenzar con mayúscula');
    }
  }

  /**
   * Valida un objeto
   * @param {Object} object - Objeto a validar
   * @param {Object} result - Resultado de validación
   */
  validateObject(object, result) {
    // Verificar nombre
    if (!object.name || object.name.trim().length === 0) {
      result.issues.push('Objeto sin nombre');
    } else if (object.name.length < 2) {
      result.issues.push('Nombre de objeto demasiado corto');
    }
  }

  /**
   * Aplica reglas para mejorar una entidad
   * @param {Object} entity - Entidad a mejorar
   * @returns {Object} Entidad mejorada
   */
  enhanceEntity(entity) {
    const enhancedEntity = { ...entity };
    
    // Mejorar según el tipo
    switch (entity.type) {
      case 'character':
        return this.enhanceCharacter(enhancedEntity);
      case 'location':
        return this.enhanceLocation(enhancedEntity);
      case 'object':
        return this.enhanceObject(enhancedEntity);
      default:
        return enhancedEntity;
    }
  }

  /**
   * Mejora un personaje
   * @param {Object} character - Personaje a mejorar
   * @returns {Object} Personaje mejorado
   */
  enhanceCharacter(character) {
    // Si no tiene subtipo, intentar determinarlo
    if (!character.subtype || character.subtype === 'desconocido') {
      character.subtype = this.inferCharacterRole(character);
    }
    
    // Si no tiene atributos, intentar extraerlos
    if (!character.attributes || Object.keys(character.attributes).length === 0) {
      character.attributes = this.extractCharacterAttributes(character);
    }
    
    return character;
  }

  /**
   * Mejora un lugar
   * @param {Object} location - Lugar a mejorar
   * @returns {Object} Lugar mejorado
   */
  enhanceLocation(location) {
    // Si no tiene subtipo, intentar determinarlo
    if (!location.subtype || location.subtype === 'desconocido') {
      location.subtype = this.inferLocationType(location);
    }
    
    return location;
  }

  /**
   * Mejora un objeto
   * @param {Object} object - Objeto a mejorar
   * @returns {Object} Objeto mejorado
   */
  enhanceObject(object) {
    // Si no tiene subtipo, intentar determinarlo
    if (!object.subtype || object.subtype === 'desconocido') {
      object.subtype = this.inferObjectType(object);
    }
    
    return object;
  }

  /**
   * Infiere el rol de un personaje
   * @param {Object} character - Personaje
   * @returns {string} Rol inferido
   */
  inferCharacterRole(character) {
    const name = character.name.toLowerCase();
    
    // Verificar contra indicadores de roles
    for (const [role, indicators] of Object.entries(this.characterRules.roleIndicators)) {
      if (indicators.some(indicator => name.includes(indicator))) {
        return role;
      }
    }
    
    return 'desconocido';
  }

  /**
   * Infiere el tipo de lugar
   * @param {Object} location - Lugar
   * @returns {string} Tipo inferido
   */
  inferLocationType(location) {
    const name = location.name.toLowerCase();
    
    // Verificar contra tipos de lugares
    for (const [type, keywords] of Object.entries(this.locationRules.locationTypes)) {
      if (keywords.some(keyword => name.includes(keyword))) {
        return type;
      }
    }
    
    return 'desconocido';
  }

  /**
   * Infiere el tipo de objeto
   * @param {Object} object - Objeto
   * @returns {string} Tipo inferido
   */
  inferObjectType(object) {
    const name = object.name.toLowerCase();
    
    // Verificar contra categorías de objetos
    for (const [category, keywords] of Object.entries(this.objectRules.objectCategories)) {
      if (keywords.some(keyword => name.includes(keyword))) {
        return category;
      }
    }
    
    return 'desconocido';
  }

  /**
   * Extrae atributos de un personaje
   * @param {Object} character - Personaje
   * @returns {Object} Atributos extraídos
   */
  extractCharacterAttributes(character) {
    const attributes = {};
    // Esta función se implementaría con más detalle en una versión completa
    return attributes;
  }

  /**
   * Obtiene las reglas de confianza para una entidad
   * @param {Object} entity - Entidad
   * @returns {Object} Reglas de confianza
   */
  getConfidenceRules(entity) {
    // Reglas específicas por tipo de entidad
    const baseRules = {
      character: {
        nameCapitalized: 0.3,
        appearsInDialogue: 0.4,
        hasDescriptor: 0.2,
        repeatedMention: 0.1
      },
      location: {
        nameCapitalized: 0.3,
        spatialIndicator: 0.3,
        descriptiveContext: 0.2,
        repeatedMention: 0.2
      },
      object: {
        nameCapitalized: 0.2,
        actionContext: 0.4,
        descriptiveContext: 0.2,
        repeatedMention: 0.2
      }
    };
    
    return baseRules[entity.type] || {};
  }
}

module.exports = { EntityRules };