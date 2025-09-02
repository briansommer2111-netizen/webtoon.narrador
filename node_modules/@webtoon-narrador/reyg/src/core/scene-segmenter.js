// src/core/scene-segmenter.js
// Segmentador de escenas basado en cambios narrativos

const { v4: uuidv4 } = require('uuid');

class SceneSegmenter {
  constructor() {
    // Criterios de segmentación
    this.segmentationCriteria = {
      locationChange: [
        /\b(?:en|a|desde|hacia)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
        /\b(?:llegaron|llegó|entraron|entró|salieron|salió)\s+(?:al|a la|al lugar|a)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi
      ],
      timeChange: [
        /\b(?:al día siguiente|a la mañana siguiente|al día|a la noche|al atardecer|al amanecer)/gi,
        /\b(?:pasaron|transcurrieron)\s+(?:unos|algunos|varios)\s+(?:días|minutos|horas|años)/gi
      ],
      characterChange: [
        /\b(?:entonces apareció|de repente apareció|surgió|llegó)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
        /\b(?:se marchó|se fue|se alejó|desapareció)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi
      ],
      actionChange: [
        /\b(?:de repente|de pronto|entonces|de inmediato|inmediatamente)/gi,
        /\b(?:terminó|acabó|finalizó|concluyó)\s+(?:la|la escena|el acto|la conversación)/gi
      ]
    };
    
    // Indicadores de inicio de escena
    this.sceneStartIndicators = [
      /\b(?:escena|capítulo|sección)\s+\d+/gi,
      /\*{3,}|\-{3,}/g, // Separadores como ***
      /\b(?:más tarde|mientras tanto|al mismo tiempo)/gi
    ];
  }

  /**
   * Segmenta el texto en escenas basadas en cambios narrativos
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Array} entities - Entidades identificadas
   * @returns {Promise<Array>} Array de escenas segmentadas
   */
  async segmentScenes(preprocessedText, entities) {
    try {
      const text = preprocessedText.normalizedText;
      const paragraphs = preprocessedText.paragraphs;
      
      // 1. Identificar puntos potenciales de corte
      const cutPoints = this.identifyCutPoints(text, entities);
      
      // 2. Segmentar el texto en escenas
      const scenes = this.createScenes(text, paragraphs, cutPoints, entities);
      
      // 3. Enriquecer escenas con metadatos
      const enrichedScenes = await this.enrichScenes(scenes, preprocessedText, entities);
      
      return enrichedScenes;
    } catch (error) {
      console.error('Error segmenting scenes:', error);
      throw error;
    }
  }

  /**
   * Identifica puntos potenciales de corte en el texto
   * @param {string} text - Texto a analizar
   * @param {Array} entities - Entidades identificadas
   * @returns {Array} Array de puntos de corte con metadatos
   */
  identifyCutPoints(text, entities) {
    const cutPoints = [];
    
    // 1. Buscar cambios de ubicación
    this.segmentationCriteria.locationChange.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        cutPoints.push({
          position: match.index,
          type: 'location_change',
          value: match[1] || match[0],
          confidence: 0.8
        });
      }
    });
    
    // 2. Buscar cambios de tiempo
    this.segmentationCriteria.timeChange.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        cutPoints.push({
          position: match.index,
          type: 'time_change',
          value: match[0],
          confidence: 0.7
        });
      }
    });
    
    // 3. Buscar cambios de personajes
    this.segmentationCriteria.characterChange.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        cutPoints.push({
          position: match.index,
          type: 'character_change',
          value: match[1] || match[0],
          confidence: 0.75
        });
      }
    });
    
    // 4. Buscar indicadores de acción
    this.segmentationCriteria.actionChange.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        cutPoints.push({
          position: match.index,
          type: 'action_change',
          value: match[0],
          confidence: 0.6
        });
      }
    });
    
    // 5. Buscar indicadores de inicio de escena
    this.sceneStartIndicators.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        cutPoints.push({
          position: match.index,
          type: 'scene_start',
          value: match[0],
          confidence: 0.9
        });
      }
    });
    
    // 6. Ordenar puntos de corte por posición
    cutPoints.sort((a, b) => a.position - b.position);
    
    // 7. Eliminar puntos de corte muy cercanos (menos de 100 caracteres)
    const filteredCutPoints = [];
    let lastPosition = -100;
    
    cutPoints.forEach(point => {
      if (point.position - lastPosition >= 100) {
        filteredCutPoints.push(point);
        lastPosition = point.position;
      }
    });
    
    return filteredCutPoints;
  }

  /**
   * Crea escenas a partir de los puntos de corte
   * @param {string} text - Texto completo
   * @param {Array} paragraphs - Párrafos del texto
   * @param {Array} cutPoints - Puntos de corte identificados
   * @param {Array} entities - Entidades identificadas
   * @returns {Array} Array de escenas
   */
  createScenes(text, paragraphs, cutPoints, entities) {
    const scenes = [];
    
    // Si no hay puntos de corte, crear una escena con todo el texto
    if (cutPoints.length === 0) {
      return [{
        id: uuidv4(),
        number: 1,
        content: text,
        start: 0,
        end: text.length,
        triggers: [],
        characters: this.extractSceneCharacters(text, entities),
        locations: this.extractSceneLocations(text, entities)
      }];
    }
    
    // Crear la primera escena desde el inicio hasta el primer punto de corte
    const firstScene = {
      id: uuidv4(),
      number: 1,
      content: text.substring(0, cutPoints[0].position),
      start: 0,
      end: cutPoints[0].position,
      triggers: [cutPoints[0]],
      characters: this.extractSceneCharacters(text.substring(0, cutPoints[0].position), entities),
      locations: this.extractSceneLocations(text.substring(0, cutPoints[0].position), entities)
    };
    
    scenes.push(firstScene);
    
    // Crear escenas intermedias
    for (let i = 0; i < cutPoints.length - 1; i++) {
      const scene = {
        id: uuidv4(),
        number: i + 2,
        content: text.substring(cutPoints[i].position, cutPoints[i + 1].position),
        start: cutPoints[i].position,
        end: cutPoints[i + 1].position,
        triggers: [cutPoints[i + 1]],
        characters: this.extractSceneCharacters(
          text.substring(cutPoints[i].position, cutPoints[i + 1].position), 
          entities
        ),
        locations: this.extractSceneLocations(
          text.substring(cutPoints[i].position, cutPoints[i + 1].position), 
          entities
        )
      };
      scenes.push(scene);
    }
    
    // Crear la última escena desde el último punto de corte hasta el final
    const lastScene = {
      id: uuidv4(),
      number: cutPoints.length + 1,
      content: text.substring(cutPoints[cutPoints.length - 1].position),
      start: cutPoints[cutPoints.length - 1].position,
      end: text.length,
      triggers: [],
      characters: this.extractSceneCharacters(
        text.substring(cutPoints[cutPoints.length - 1].position), 
        entities
      ),
      locations: this.extractSceneLocations(
        text.substring(cutPoints[cutPoints.length - 1].position), 
        entities
      )
    };
    
    scenes.push(lastScene);
    
    return scenes;
  }

  /**
   * Enriquece las escenas con metadatos adicionales
   * @param {Array} scenes - Escenas a enriquecer
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Array} entities - Entidades identificadas
   * @returns {Promise<Array>} Escenas enriquecidas
   */
  async enrichScenes(scenes, preprocessedText, entities) {
    return scenes.map((scene, index) => {
      // Calcular duración estimada (basada en longitud del texto)
      const estimatedDuration = this.estimateDuration(scene.content);
      
      // Determinar tono emocional
      const emotionalTone = this.analyzeEmotionalTone(scene.content);
      
      // Identificar elementos visuales
      const visualElements = this.extractVisualElements(scene.content);
      
      // Determinar tipo de escena
      const sceneType = this.determineSceneType(scene, entities);
      
      return {
        ...scene,
        metadata: {
          estimatedDuration: estimatedDuration,
          emotionalTone: emotionalTone,
          visualElements: visualElements,
          sceneType: sceneType,
          wordCount: scene.content.split(/\s+/).length,
          paragraphCount: scene.content.split('\n\n').length,
          characterCount: scene.content.length
        }
      };
    });
  }

  /**
   * Estima la duración de una escena en segundos
   * @param {string} content - Contenido de la escena
   * @returns {number} Duración estimada en segundos
   */
  estimateDuration(content) {
    // Promedio de palabras por minuto en narración: ~150
    const wordsPerMinute = 150;
    const words = content.split(/\s+/).length;
    const minutes = words / wordsPerMinute;
    return Math.round(minutes * 60); // Convertir a segundos
  }

  /**
   * Analiza el tono emocional de una escena
   * @param {string} content - Contenido de la escena
   * @returns {string} Tono emocional predominante
   */
  analyzeEmotionalTone(content) {
    const lowerContent = content.toLowerCase();
    
    // Diccionarios de palabras por tono emocional
    const emotionalWords = {
      happy: ['feliz', 'alegre', 'contento', 'sonrió', 'risa', 'celebrar', 'felicidad'],
      sad: ['triste', 'llorar', 'llanto', 'dolor', 'pena', 'lamentar', 'melancolía'],
      angry: ['enojado', 'furioso', 'rabia', 'gritar', 'enojar', 'ira', 'odio'],
      scared: ['miedo', 'temor', 'asustado', 'susto', 'terror', 'pavor', 'horror'],
      surprised: ['sorpresa', 'sorprendido', 'asombro', 'increíble', 'increíblemente'],
      neutral: ['entonces', 'después', 'luego', 'mientras', 'durante']
    };
    
    // Contar palabras de cada tono
    const toneCounts = {};
    Object.keys(emotionalWords).forEach(tone => {
      toneCounts[tone] = emotionalWords[tone].reduce((count, word) => {
        return count + (lowerContent.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
      }, 0);
    });
    
    // Encontrar el tono con más palabras
    let maxTone = 'neutral';
    let maxCount = 0;
    
    Object.entries(toneCounts).forEach(([tone, count]) => {
      if (count > maxCount) {
        maxTone = tone;
        maxCount = count;
      }
    });
    
    return maxTone;
  }

  /**
   * Extrae elementos visuales de una escena
   * @param {string} content - Contenido de la escena
   * @returns {Array} Elementos visuales identificados
   */
  extractVisualElements(content) {
    const visualElements = [];
    const lowerContent = content.toLowerCase();
    
    // Palabras que indican elementos visuales
    const visualIndicators = [
      'brillante', 'oscuro', 'luminoso', 'sombra', 'luz', 'color', 'rojo', 'azul', 'verde',
      'grande', 'pequeño', 'alto', 'bajo', 'ancho', 'estrecho', 'profundo', 'superficial',
      'rápido', 'lento', 'silencioso', 'ruidoso', 'caliente', 'frío'
    ];
    
    visualIndicators.forEach(indicator => {
      const matches = content.match(new RegExp(`\\b${indicator}\\b`, 'gi'));
      if (matches) {
        matches.forEach(match => {
          if (!visualElements.includes(match.toLowerCase())) {
            visualElements.push(match.toLowerCase());
          }
        });
      }
    });
    
    return visualElements;
  }

  /**
   * Determina el tipo de escena
   * @param {Object} scene - Escena a analizar
   * @param {Array} entities - Entidades identificadas
   * @returns {string} Tipo de escena
   */
  determineSceneType(scene, entities) {
    const content = scene.content.toLowerCase();
    
    // Verificar si es una escena de diálogo
    if (content.includes('"') || content.includes('dijo') || content.includes('preguntó')) {
      return 'dialogue';
    }
    
    // Verificar si es una escena de acción
    if (content.includes('corrió') || content.includes('saltó') || content.includes('golpe')) {
      return 'action';
    }
    
    // Verificar si es una escena descriptiva
    if (scene.metadata.visualElements.length > 3) {
      return 'description';
    }
    
    // Verificar si es una escena de transición
    if (scene.triggers.length > 0 && 
        (scene.triggers[0].type === 'time_change' || scene.triggers[0].type === 'location_change')) {
      return 'transition';
    }
    
    return 'narrative';
  }

  /**
   * Extrae personajes presentes en una escena
   * @param {string} content - Contenido de la escena
   * @param {Array} entities - Entidades identificadas
   * @returns {Array} Personajes en la escena
   */
  extractSceneCharacters(content, entities) {
    const characters = [];
    const lowerContent = content.toLowerCase();
    
    entities
      .filter(entity => entity.type === 'character')
      .forEach(character => {
        const nameLower = character.name.toLowerCase();
        if (lowerContent.includes(nameLower)) {
          characters.push({
            ...character,
            mentions: (content.match(new RegExp(`\\b${nameLower}\\b`, 'gi')) || []).length
          });
        }
      });
    
    return characters;
  }

  /**
   * Extrae lugares presentes en una escena
   * @param {string} content - Contenido de la escena
   * @param {Array} entities - Entidades identificadas
   * @returns {Array} Lugares en la escena
   */
  extractSceneLocations(content, entities) {
    const locations = [];
    const lowerContent = content.toLowerCase();
    
    entities
      .filter(entity => entity.type === 'location')
      .forEach(location => {
        const nameLower = location.name.toLowerCase();
        if (lowerContent.includes(nameLower)) {
          locations.push({
            ...location,
            mentions: (content.match(new RegExp(`\\b${nameLower}\\b`, 'gi')) || []).length
          });
        }
      });
    
    return locations;
  }
}

module.exports = { SceneSegmenter };