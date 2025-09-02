// src/core/entity-extractor.js
// Extractor de entidades basado en reglas y enriquecimiento híbrido

const { v4: uuidv4 } = require('uuid');

class EntityExtractor {
  constructor() {
    // Diccionarios temáticos personalizados
    this.entityDictionaries = {
      characterRoles: [
        'protagonista', 'antagonista', 'secundario', 'aliado', 'enemigo',
        'mentor', 'amigo', 'compañero', 'rival', 'amante'
      ],
      characterAttributes: [
        'alto', 'bajo', 'fuerte', 'débil', 'joven', 'viejo', 'hermoso', 'feo',
        'inteligente', 'tonto', 'valiente', 'cobarde', 'amable', 'cruel'
      ],
      locationTypes: [
        'ciudad', 'pueblo', 'bosque', 'montaña', 'río', 'mar', 'casa', 'castillo',
        'palacio', 'cueva', 'templo', 'iglesia', 'hospital', 'escuela'
      ],
      objectCategories: [
        'arma', 'herramienta', 'joya', 'libro', 'carta', 'llave', 'poción',
        'ropa', 'comida', 'vehículo', 'animal', 'planta'
      ]
    };
    
    // Patrones lingüísticos para identificación
    this.patterns = {
      // Patrones para identificar personajes
      characterPatterns: [
        /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:el|la|los|las)\s+(?:protagonista|antagonista|personaje)/g,
        /\b(?:señor|señora|señorita|don|doña|profesor|doctor|capitán)\s+([A-Z][a-z]+)/g,
        /\b([A-Z][a-z]+)\s+(?:dijo|preguntó|exclamó|respondió|murmuró)/g
      ],
      
      // Patrones para identificar lugares
      locationPatterns: [
        /\b(?:en|a|de|desde|hacia)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g,
        /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:era|estaba|quedaba|se encontraba)/g
      ],
      
      // Patrones para identificar objetos
      objectPatterns: [
        /\b(?:el|la|los|las)\s+([a-z]+(?:\s+[a-z]+)*)\s+(?:brillaba|relucía|parecía)/g,
        /\b(?:sacó|tomó|usó|encontró|buscó)\s+(?:el|la|los|las)\s+([a-z]+(?:\s+[a-z]+)*)/g
      ]
    };
    
    // Sistema de puntuación para confianza en extracciones
    this.confidenceScoring = {
      capitalizedName: 0.3,
      appearsInDialogue: 0.4,
      hasDescriptor: 0.2,
      repeatedMention: 0.1
    };
  }

  /**
   * Extrae entidades del texto utilizando reglas y enriquecimiento
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Object} projectContext - Contexto del proyecto existente
   * @returns {Promise<Array>} Array de entidades extraídas
   */
  async extractEntities(preprocessedText, projectContext = {}) {
    try {
      const entities = [];
      
      // 1. Extracción básica con reglas
      const basicEntities = this.extractWithRules(preprocessedText);
      
      // 2. Enriquecimiento con contexto existente
      const enrichedEntities = this.enrichWithContext(basicEntities, projectContext);
      
      // 3. Consolidación y eliminación de duplicados
      const consolidatedEntities = this.consolidateEntities(enrichedEntities);
      
      // 4. Cálculo de confianza
      const entitiesWithConfidence = this.calculateConfidence(consolidatedEntities, preprocessedText);
      
      return entitiesWithConfidence;
    } catch (error) {
      console.error('Error extracting entities:', error);
      throw error;
    }
  }

  /**
   * Extracción básica con reglas
   * @param {Object} preprocessedText - Texto preprocesado
   * @returns {Array} Entidades extraídas con reglas
   */
  extractWithRules(preprocessedText) {
    const entities = [];
    const text = preprocessedText.normalizedText;
    
    // Extraer personajes
    const characters = this.extractCharacters(text);
    entities.push(...characters);
    
    // Extraer lugares
    const locations = this.extractLocations(text);
    entities.push(...locations);
    
    // Extraer objetos
    const objects = this.extractObjects(text);
    entities.push(...objects);
    
    return entities;
  }

  /**
   * Extrae personajes del texto
   * @param {string} text - Texto a analizar
   * @returns {Array} Array de personajes
   */
  extractCharacters(text) {
    const characters = [];
    const foundNames = new Set();
    
    // Aplicar patrones para identificar personajes
    this.patterns.characterPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const name = match[1].trim();
        if (name.length > 1 && !foundNames.has(name)) {
          foundNames.add(name);
          characters.push({
            id: uuidv4(),
            name: name,
            type: 'character',
            subtype: this.determineCharacterRole(name, text),
            attributes: this.extractCharacterAttributes(name, text),
            confidence: 0.0, // Se calculará después
            source: 'pattern_matching',
            position: match.index
          });
        }
      }
    });
    
    // Identificar nombres propios que aparecen con frecuencia
    const frequentNames = this.findFrequentProperNames(text);
    frequentNames.forEach(nameObj => {
      if (!foundNames.has(nameObj.name)) {
        characters.push({
          id: uuidv4(),
          name: nameObj.name,
          type: 'character',
          subtype: 'unknown',
          attributes: {},
          confidence: Math.min(nameObj.frequency / 10, 0.8), // Normalizar confianza
          source: 'frequency_analysis',
          position: nameObj.firstPosition
        });
      }
    });
    
    return characters;
  }

  /**
   * Extrae lugares del texto
   * @param {string} text - Texto a analizar
   * @returns {Array} Array de lugares
   */
  extractLocations(text) {
    const locations = [];
    const foundLocations = new Set();
    
    // Aplicar patrones para identificar lugares
    this.patterns.locationPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const location = match[1].trim();
        if (location.length > 1 && !foundLocations.has(location)) {
          foundLocations.add(location);
          locations.push({
            id: uuidv4(),
            name: location,
            type: 'location',
            subtype: this.determineLocationType(location),
            attributes: this.extractLocationAttributes(location, text),
            confidence: 0.0, // Se calculará después
            source: 'pattern_matching',
            position: match.index
          });
        }
      }
    });
    
    return locations;
  }

  /**
   * Extrae objetos del texto
   * @param {string} text - Texto a analizar
   * @returns {Array} Array de objetos
   */
  extractObjects(text) {
    const objects = [];
    const foundObjects = new Set();
    
    // Aplicar patrones para identificar objetos
    this.patterns.objectPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const object = match[1].trim();
        if (object.length > 1 && !foundObjects.has(object)) {
          foundObjects.add(object);
          objects.push({
            id: uuidv4(),
            name: object,
            type: 'object',
            subtype: this.determineObjectType(object),
            attributes: this.extractObjectAttributes(object, text),
            confidence: 0.0, // Se calculará después
            source: 'pattern_matching',
            position: match.index
          });
        }
      }
    });
    
    return objects;
  }

  /**
   * Enriquece entidades con contexto existente
   * @param {Array} entities - Entidades a enriquecer
   * @param {Object} projectContext - Contexto del proyecto
   * @returns {Array} Entidades enriquecidas
   */
  enrichWithContext(entities, projectContext) {
    if (!projectContext || !projectContext.entities) {
      return entities;
    }
    
    // Mapear entidades existentes por nombre para búsqueda rápida
    const existingEntitiesMap = new Map();
    projectContext.entities.forEach(entity => {
      existingEntitiesMap.set(entity.name.toLowerCase(), entity);
    });
    
    // Enriquecer entidades encontradas con información existente
    return entities.map(entity => {
      const existingEntity = existingEntitiesMap.get(entity.name.toLowerCase());
      if (existingEntity) {
        // Fusionar información existente con la nueva
        return {
          ...entity,
          id: existingEntity.id, // Mantener el ID existente
          subtype: existingEntity.subtype || entity.subtype,
          attributes: { ...existingEntity.attributes, ...entity.attributes },
          confidence: Math.max(entity.confidence, 0.7), // Alta confianza para entidades conocidas
          source: `${entity.source},context_enrichment`
        };
      }
      return entity;
    });
  }

  /**
   * Consolida entidades eliminando duplicados
   * @param {Array} entities - Entidades a consolidar
   * @returns {Array} Entidades consolidadas
   */
  consolidateEntities(entities) {
    const consolidated = [];
    const entityMap = new Map();
    
    // Agrupar entidades por nombre (case-insensitive)
    entities.forEach(entity => {
      const key = entity.name.toLowerCase();
      if (!entityMap.has(key)) {
        entityMap.set(key, []);
      }
      entityMap.get(key).push(entity);
    });
    
    // Para cada grupo, seleccionar la entidad con mayor confianza
    entityMap.forEach((entityGroup, key) => {
      if (entityGroup.length === 1) {
        consolidated.push(entityGroup[0]);
      } else {
        // Seleccionar la entidad con mayor confianza
        const bestEntity = entityGroup.reduce((best, current) => 
          current.confidence > best.confidence ? current : best
        );
        consolidated.push(bestEntity);
      }
    });
    
    return consolidated;
  }

  /**
   * Calcula la confianza de las entidades
   * @param {Array} entities - Entidades a puntuar
   * @param {Object} preprocessedText - Texto preprocesado
   * @returns {Array} Entidades con confianza calculada
   */
  calculateConfidence(entities, preprocessedText) {
    return entities.map(entity => {
      let confidence = entity.confidence || 0;
      
      // Ajustar confianza basada en diferentes factores
      if (entity.name.match(/^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*$/)) {
        confidence += this.confidenceScoring.capitalizedName;
      }
      
      // Verificar si aparece en diálogos
      if (preprocessedText.dialogues && 
          preprocessedText.dialogues.some(d => d.content.includes(entity.name))) {
        confidence += this.confidenceScoring.appearsInDialogue;
      }
      
      // Verificar si tiene descriptores
      if (Object.keys(entity.attributes).length > 0) {
        confidence += this.confidenceScoring.hasDescriptor;
      }
      
      // Limitar la confianza al rango 0-1
      confidence = Math.min(confidence, 1.0);
      
      return { ...entity, confidence };
    });
  }

  /**
   * Determina el rol de un personaje
   * @param {string} name - Nombre del personaje
   * @param {string} text - Texto de contexto
   * @returns {string} Rol del personaje
   */
  determineCharacterRole(name, text) {
    // Buscar indicadores de rol en el texto
    const lowerText = text.toLowerCase();
    const nameLower = name.toLowerCase();
    
    if (lowerText.includes(`${nameLower} era el protagonista`) || 
        lowerText.includes(`${nameLower} era la protagonista`)) {
      return 'protagonista';
    }
    
    if (lowerText.includes(`${nameLower} era el antagonista`) || 
        lowerText.includes(`${nameLower} era la antagonista`)) {
      return 'antagonista';
    }
    
    return 'desconocido';
  }

  /**
   * Extrae atributos de un personaje
   * @param {string} name - Nombre del personaje
   * @param {string} text - Texto de contexto
   * @returns {Object} Atributos del personaje
   */
  extractCharacterAttributes(name, text) {
    const attributes = {};
    const lowerText = text.toLowerCase();
    const nameLower = name.toLowerCase();
    
    // Buscar descripciones físicas
    const physicalDescPattern = new RegExp(`${nameLower} (?:era|tenía|lucía|parecía) ([^.]+)`, 'gi');
    let match;
    while ((match = physicalDescPattern.exec(text)) !== null) {
      const description = match[1].trim();
      // Simplificación: tomar las primeras palabras como atributos
      const words = description.split(' ').slice(0, 3);
      words.forEach(word => {
        if (this.entityDictionaries.characterAttributes.includes(word.toLowerCase())) {
          attributes[word.toLowerCase()] = true;
        }
      });
    }
    
    return attributes;
  }

  /**
   * Determina el tipo de lugar
   * @param {string} location - Nombre del lugar
   * @returns {string} Tipo de lugar
   */
  determineLocationType(location) {
    const locationLower = location.toLowerCase();
    
    // Verificar contra diccionarios
    for (const [type, keywords] of Object.entries(this.entityDictionaries)) {
      if (type.includes('location') && 
          keywords.some(keyword => locationLower.includes(keyword))) {
        return type.replace('Types', '');
      }
    }
    
    return 'desconocido';
  }

  /**
   * Extrae atributos de un lugar
   * @param {string} location - Nombre del lugar
   * @param {string} text - Texto de contexto
   * @returns {Object} Atributos del lugar
   */
  extractLocationAttributes(location, text) {
    const attributes = {};
    const lowerText = text.toLowerCase();
    const locationLower = location.toLowerCase();
    
    // Buscar descripciones del lugar
    const locationDescPattern = new RegExp(`(?:el|la) ${locationLower} (?:era|estaba|parecía) ([^.]+)`, 'gi');
    let match;
    while ((match = locationDescPattern.exec(text)) !== null) {
      const description = match[1].trim();
      attributes.description = description;
    }
    
    return attributes;
  }

  /**
   * Determina el tipo de objeto
   * @param {string} object - Nombre del objeto
   * @returns {string} Tipo de objeto
   */
  determineObjectType(object) {
    const objectLower = object.toLowerCase();
    
    // Verificar contra diccionarios
    for (const [type, keywords] of Object.entries(this.entityDictionaries)) {
      if (type.includes('object') && 
          keywords.some(keyword => objectLower.includes(keyword))) {
        return type.replace('Categories', '');
      }
    }
    
    return 'desconocido';
  }

  /**
   * Extrae atributos de un objeto
   * @param {string} object - Nombre del objeto
   * @param {string} text - Texto de contexto
   * @returns {Object} Atributos del objeto
   */
  extractObjectAttributes(object, text) {
    const attributes = {};
    const lowerText = text.toLowerCase();
    const objectLower = object.toLowerCase();
    
    // Buscar descripciones del objeto
    const objectDescPattern = new RegExp(`(?:el|la) ${objectLower} (?:era|estaba|parecía|lucía) ([^.]+)`, 'gi');
    let match;
    while ((match = objectDescPattern.exec(text)) !== null) {
      const description = match[1].trim();
      attributes.description = description;
    }
    
    return attributes;
  }

  /**
   * Encuentra nombres propios que aparecen con frecuencia
   * @param {string} text - Texto a analizar
   * @returns {Array} Array de nombres frecuentes
   */
  findFrequentProperNames(text) {
    // Encontrar todas las palabras que comienzan con mayúscula
    const properNamePattern = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g;
    const matches = text.match(properNamePattern) || [];
    
    // Contar frecuencias
    const nameCounts = {};
    const firstPositions = {};
    
    matches.forEach((name, index) => {
      const position = text.indexOf(name, index > 0 ? firstPositions[name] + 1 : 0);
      if (!firstPositions[name]) {
        firstPositions[name] = position;
      }
      
      nameCounts[name] = (nameCounts[name] || 0) + 1;
    });
    
    // Filtrar nombres que aparecen más de una vez
    return Object.entries(nameCounts)
      .filter(([name, count]) => count > 1 && name.length > 1)
      .map(([name, count]) => ({
        name: name,
        frequency: count,
        firstPosition: firstPositions[name]
      }))
      .sort((a, b) => b.frequency - a.frequency);
  }
}

module.exports = { EntityExtractor };