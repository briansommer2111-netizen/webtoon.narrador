// src/core/narrative-analyzer.js
// Analizador narrativo para comprensión profunda del texto

class NarrativeAnalyzer {
  constructor() {
    // Tipos de relaciones narrativas
    this.relationTypes = {
      spatial: ['ubicado_en', 'cerca_de', 'lejos_de', 'dentro_de', 'fuera_de'],
      temporal: ['antes_que', 'después_que', 'mientras', 'durante', 'simultáneo_con'],
      social: ['amigo_de', 'enemigo_de', 'familiar_de', 'aliado_de', 'rival_de'],
      causal: ['causa', 'consecuencia_de', 'motivado_por', 'resultado_de']
    };
    
    // Indicadores de estructura narrativa
    this.narrativeIndicators = {
      plotPoints: ['entonces', 'de repente', 'de pronto', 'inesperadamente', 'finalmente'],
      emotionalMarkers: ['feliz', 'triste', 'enojado', 'asustado', 'sorprendido'],
      conflictIndicators: ['pero', 'sin embargo', 'aunque', 'a pesar de', 'contrario a']
    };
  }

  /**
   * Analiza el texto narrativo para comprensión profunda
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Array} entities - Entidades identificadas
   * @param {Array} scenes - Escenas segmentadas
   * @returns {Promise<Object>} Análisis narrativo completo
   */
  async analyze(preprocessedText, entities, scenes) {
    try {
      // 1. Análisis de relaciones entre entidades
      const entityRelations = this.analyzeEntityRelations(entities, preprocessedText.normalizedText);
      
      // 2. Análisis de estructura narrativa
      const narrativeStructure = this.analyzeNarrativeStructure(scenes, preprocessedText);
      
      // 3. Análisis de evolución de personajes
      const characterDevelopment = this.analyzeCharacterDevelopment(entities, scenes);
      
      // 4. Análisis de temas y motivos
      const themesAndMotifs = this.analyzeThemesAndMotifs(preprocessedText.normalizedText);
      
      // 5. Análisis de consistencia narrativa
      const consistencyAnalysis = this.analyzeConsistency(entities, scenes);
      
      return {
        entityRelations: entityRelations,
        narrativeStructure: narrativeStructure,
        characterDevelopment: characterDevelopment,
        themesAndMotifs: themesAndMotifs,
        consistency: consistencyAnalysis,
        analyzedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error in narrative analysis:', error);
      throw error;
    }
  }

  /**
   * Analiza las relaciones entre entidades
   * @param {Array} entities - Entidades identificadas
   * @param {string} text - Texto completo
   * @returns {Array} Relaciones identificadas
   */
  analyzeEntityRelations(entities, text) {
    const relations = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    // Crear mapa de entidades para búsqueda rápida
    const entityMap = new Map();
    entities.forEach(entity => {
      entityMap.set(entity.name.toLowerCase(), entity);
    });
    
    // Analizar cada oración en busca de relaciones
    sentences.forEach((sentence, sentenceIndex) => {
      const lowerSentence = sentence.toLowerCase();
      
      // Buscar menciones de múltiples entidades en la misma oración
      const mentionedEntities = [];
      entityMap.forEach((entity, name) => {
        if (lowerSentence.includes(name)) {
          mentionedEntities.push(entity);
        }
      });
      
      // Si hay más de una entidad mencionada, buscar relaciones
      if (mentionedEntities.length > 1) {
        // Analizar relaciones basadas en palabras clave
        const sentenceRelations = this.extractRelationsFromSentence(
          sentence, 
          mentionedEntities, 
          sentenceIndex
        );
        relations.push(...sentenceRelations);
      }
    });
    
    return relations;
  }

  /**
   * Extrae relaciones de una oración específica
   * @param {string} sentence - Oración a analizar
   * @param {Array} entities - Entidades mencionadas
   * @param {number} sentenceIndex - Índice de la oración
   * @returns {Array} Relaciones encontradas
   */
  extractRelationsFromSentence(sentence, entities, sentenceIndex) {
    const relations = [];
    const lowerSentence = sentence.toLowerCase();
    
    // Buscar indicadores de relaciones espaciales
    this.relationTypes.spatial.forEach(relationType => {
      if (lowerSentence.includes(relationType)) {
        // Crear relaciones entre todas las entidades mencionadas
        for (let i = 0; i < entities.length - 1; i++) {
          for (let j = i + 1; j < entities.length; j++) {
            relations.push({
              id: `rel_${Date.now()}_${i}_${j}`,
              from: entities[i].id,
              to: entities[j].id,
              type: 'spatial',
              subtype: relationType,
              sentenceIndex: sentenceIndex,
              confidence: 0.7,
              context: sentence.trim()
            });
          }
        }
      }
    });
    
    // Buscar indicadores de relaciones sociales
    this.relationTypes.social.forEach(relationType => {
      if (lowerSentence.includes(relationType)) {
        // Crear relaciones entre todas las entidades mencionadas
        for (let i = 0; i < entities.length - 1; i++) {
          for (let j = i + 1; j < entities.length; j++) {
            relations.push({
              id: `rel_${Date.now()}_${i}_${j}`,
              from: entities[i].id,
              to: entities[j].id,
              type: 'social',
              subtype: relationType,
              sentenceIndex: sentenceIndex,
              confidence: 0.8,
              context: sentence.trim()
            });
          }
        }
      }
    });
    
    // Buscar indicadores de relaciones causales
    this.relationTypes.causal.forEach(relationType => {
      if (lowerSentence.includes(relationType)) {
        // Crear relaciones entre todas las entidades mencionadas
        for (let i = 0; i < entities.length - 1; i++) {
          for (let j = i + 1; j < entities.length; j++) {
            relations.push({
              id: `rel_${Date.now()}_${i}_${j}`,
              from: entities[i].id,
              to: entities[j].id,
              type: 'causal',
              subtype: relationType,
              sentenceIndex: sentenceIndex,
              confidence: 0.6,
              context: sentence.trim()
            });
          }
        }
      }
    });
    
    return relations;
  }

  /**
   * Analiza la estructura narrativa general
   * @param {Array} scenes - Escenas segmentadas
   * @param {Object} preprocessedText - Texto preprocesado
   * @returns {Object} Análisis de estructura narrativa
   */
  analyzeNarrativeStructure(scenes, preprocessedText) {
    // Calcular ritmo narrativo
    const sceneDurations = scenes.map(scene => scene.metadata?.estimatedDuration || 0);
    const avgDuration = sceneDurations.reduce((a, b) => a + b, 0) / Math.max(sceneDurations.length, 1);
    
    // Identificar puntos de inflexión emocional
    const emotionalArc = scenes.map(scene => ({
      sceneNumber: scene.number,
      emotionalTone: scene.metadata?.emotionalTone || 'neutral',
      duration: scene.metadata?.estimatedDuration || 0
    }));
    
    // Analizar distribución de tipos de escena
    const sceneTypeDistribution = {};
    scenes.forEach(scene => {
      const type = scene.metadata?.sceneType || 'unknown';
      sceneTypeDistribution[type] = (sceneTypeDistribution[type] || 0) + 1;
    });
    
    // Identificar escenas clave (más largas, con más personajes, cambios importantes)
    const keyScenes = scenes
      .filter(scene => 
        scene.metadata?.estimatedDuration > avgDuration * 1.5 || // Escenas más largas
        scene.characters?.length > 3 || // Escenas con muchos personajes
        scene.triggers?.length > 0 // Escenas con cambios importantes
      )
      .map(scene => scene.number);
    
    return {
      totalScenes: scenes.length,
      avgSceneDuration: avgDuration,
      emotionalArc: emotionalArc,
      sceneTypeDistribution: sceneTypeDistribution,
      keyScenes: keyScenes,
      narrativePace: this.calculateNarrativePace(sceneDurations),
      structureAnalysis: this.analyzeTextStructure(preprocessedText)
    };
  }

  /**
   * Calcula el ritmo narrativo
   * @param {Array} durations - Duraciones de escenas
   * @returns {string} Categoría de ritmo
   */
  calculateNarrativePace(durations) {
    const avgDuration = durations.reduce((a, b) => a + b, 0) / Math.max(durations.length, 1);
    
    if (avgDuration < 30) return 'rápido';
    if (avgDuration < 60) return 'moderado';
    if (avgDuration < 120) return 'lento';
    return 'muy_lento';
  }

  /**
   * Analiza la estructura del texto
   * @param {Object} preprocessedText - Texto preprocesado
   * @returns {Object} Análisis de estructura
   */
  analyzeTextStructure(preprocessedText) {
    const structure = {
      paragraphLengthVariation: 0,
      sentenceComplexity: 0,
      dialogueRatio: 0
    };
    
    // Variación en longitud de párrafos
    if (preprocessedText.paragraphs && preprocessedText.paragraphs.length > 0) {
      const paragraphLengths = preprocessedText.paragraphs.map(p => p.length);
      const avgLength = paragraphLengths.reduce((a, b) => a + b, 0) / paragraphLengths.length;
      const variance = paragraphLengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / paragraphLengths.length;
      structure.paragraphLengthVariation = Math.sqrt(variance);
    }
    
    // Ratio de diálogos
    if (preprocessedText.dialogues) {
      const dialogueChars = preprocessedText.dialogues.reduce((sum, d) => sum + d.content.length, 0);
      const totalChars = preprocessedText.normalizedText.length;
      structure.dialogueRatio = totalChars > 0 ? dialogueChars / totalChars : 0;
    }
    
    return structure;
  }

  /**
   * Analiza el desarrollo de personajes
   * @param {Array} entities - Entidades (personajes)
   * @param {Array} scenes - Escenas
   * @returns {Array} Análisis de desarrollo por personaje
   */
  analyzeCharacterDevelopment(entities, scenes) {
    const characterAnalysis = [];
    
    // Filtrar solo personajes
    const characters = entities.filter(entity => entity.type === 'character');
    
    characters.forEach(character => {
      // Contar apariciones en escenas
      const sceneAppearances = scenes.filter(scene => 
        scene.characters && scene.characters.some(c => c.id === character.id)
      ).length;
      
      // Calcular importancia relativa
      const importance = scenes.length > 0 ? sceneAppearances / scenes.length : 0;
      
      // Analizar evolución de atributos (simplificado)
      const attributeChanges = this.analyzeAttributeChanges(character, scenes);
      
      characterAnalysis.push({
        characterId: character.id,
        characterName: character.name,
        sceneAppearances: sceneAppearances,
        importance: importance,
        attributeChanges: attributeChanges,
        developmentScore: this.calculateDevelopmentScore(importance, attributeChanges)
      });
    });
    
    return characterAnalysis;
  }

  /**
   * Analiza cambios en atributos de un personaje
   * @param {Object} character - Personaje a analizar
   * @param {Array} scenes - Escenas
   * @returns {Array} Cambios en atributos
   */
  analyzeAttributeChanges(character, scenes) {
    // Esta es una implementación simplificada
    // En una implementación real, se analizaría el texto en busca de cambios
    // en la descripción del personaje a lo largo de las escenas
    return [];
  }

  /**
   * Calcula puntuación de desarrollo
   * @param {number} importance - Importancia del personaje
   * @param {Array} attributeChanges - Cambios en atributos
   * @returns {number} Puntuación de desarrollo
   */
  calculateDevelopmentScore(importance, attributeChanges) {
    // Fórmula simplificada
    return Math.min(importance + (attributeChanges.length * 0.1), 1.0);
  }

  /**
   * Analiza temas y motivos recurrentes
   * @param {string} text - Texto completo
   * @returns {Object} Análisis de temas y motivos
   */
  analyzeThemesAndMotifs(text) {
    const themes = {};
    const motifs = {};
    const lowerText = text.toLowerCase();
    
    // Temas comunes en narrativa
    const commonThemes = [
      'amor', 'odio', 'traición', 'redención', 'venganza', 'sacrificio',
      'poder', 'libertad', 'justicia', 'injusticia', 'esperanza', 'desesperación'
    ];
    
    // Motivos recurrentes
    const commonMotifs = [
      'luz', 'oscuridad', 'agua', 'fuego', 'viaje', 'retorno',
      'muerte', 'nacimiento', 'transformación', 'identidad'
    ];
    
    // Contar menciones de temas
    commonThemes.forEach(theme => {
      const count = (lowerText.match(new RegExp(`\\b${theme}\\b`, 'g')) || []).length;
      if (count > 0) {
        themes[theme] = count;
      }
    });
    
    // Contar menciones de motivos
    commonMotifs.forEach(motif => {
      const count = (lowerText.match(new RegExp(`\\b${motif}\\b`, 'g')) || []).length;
      if (count > 0) {
        motifs[motif] = count;
      }
    });
    
    return {
      themes: themes,
      motifs: motifs,
      dominantTheme: this.getDominantItem(themes),
      dominantMotif: this.getDominantItem(motifs)
    };
  }

  /**
   * Obtiene el elemento dominante de un objeto
   * @param {Object} items - Objeto con conteos
   * @returns {string|null} Elemento dominante
   */
  getDominantItem(items) {
    let maxCount = 0;
    let dominantItem = null;
    
    Object.entries(items).forEach(([item, count]) => {
      if (count > maxCount) {
        maxCount = count;
        dominantItem = item;
      }
    });
    
    return dominantItem;
  }

  /**
   * Analiza la consistencia narrativa
   * @param {Array} entities - Entidades
   * @param {Array} scenes - Escenas
   * @returns {Object} Análisis de consistencia
   */
  analyzeConsistency(entities, scenes) {
    const consistencyIssues = [];
    
    // Verificar consistencia de personajes
    const characterConsistency = this.checkCharacterConsistency(entities, scenes);
    if (characterConsistency.issues.length > 0) {
      consistencyIssues.push(...characterConsistency.issues);
    }
    
    // Verificar consistencia de lugares
    const locationConsistency = this.checkLocationConsistency(entities, scenes);
    if (locationConsistency.issues.length > 0) {
      consistencyIssues.push(...locationConsistency.issues);
    }
    
    // Verificar consistencia temporal
    const temporalConsistency = this.checkTemporalConsistency(scenes);
    if (temporalConsistency.issues.length > 0) {
      consistencyIssues.push(...temporalConsistency.issues);
    }
    
    return {
      totalIssues: consistencyIssues.length,
      issues: consistencyIssues,
      characterConsistency: characterConsistency,
      locationConsistency: locationConsistency,
      temporalConsistency: temporalConsistency
    };
  }

  /**
   * Verifica consistencia de personajes
   * @param {Array} entities - Entidades
   * @param {Array} scenes - Escenas
   * @returns {Object} Resultados de verificación
   */
  checkCharacterConsistency(entities, scenes) {
    const issues = [];
    const characters = entities.filter(entity => entity.type === 'character');
    
    // Verificar que personajes importantes aparezcan consistentemente
    characters.forEach(character => {
      const scenesWithCharacter = scenes.filter(scene => 
        scene.characters && scene.characters.some(c => c.id === character.id)
      );
      
      // Si un personaje importante desaparece por muchas escenas, puede ser inconsistente
      // Esta es una verificación simplificada
    });
    
    return {
      issues: issues,
      checked: characters.length
    };
  }

  /**
   * Verifica consistencia de lugares
   * @param {Array} entities - Entidades
   * @param {Array} scenes - Escenas
   * @returns {Object} Resultados de verificación
   */
  checkLocationConsistency(entities, scenes) {
    const issues = [];
    const locations = entities.filter(entity => entity.type === 'location');
    
    // Verificar que las descripciones de lugares sean consistentes
    // Esta es una verificación simplificada
    return {
      issues: issues,
      checked: locations.length
    };
  }

  /**
   * Verifica consistencia temporal
   * @param {Array} scenes - Escenas
   * @returns {Object} Resultados de verificación
   */
  checkTemporalConsistency(scenes) {
    const issues = [];
    
    // Verificar que la secuencia temporal sea lógica
    // Esta es una verificación simplificada
    return {
      issues: issues,
      checked: scenes.length - 1
    };
  }
}

module.exports = { NarrativeAnalyzer };