// src/rules/scene-rules.js
// Reglas para segmentación y análisis de escenas

class SceneRules {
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
    
    // Tipos de escenas
    this.sceneTypes = {
      dialogue: {
        indicators: ['dijo', 'preguntó', 'exclamó', 'respondió', '"', '“'],
        weight: 0.8
      },
      action: {
        indicators: ['corrió', 'saltó', 'golpe', 'atacó', 'defendió', 'movió'],
        weight: 0.7
      },
      description: {
        indicators: ['brillante', 'oscuro', 'luminoso', 'sombra', 'luz', 'color'],
        weight: 0.6
      },
      transition: {
        indicators: ['más tarde', 'después', 'luego', 'entonces', 'finalmente'],
        weight: 0.5
      },
      narrative: {
        indicators: ['era', 'estaba', 'parecía', 'lucía', 'había'],
        weight: 0.4
      }
    };
    
    // Tonos emocionales
    this.emotionalTones = {
      happy: ['feliz', 'alegre', 'contento', 'sonrió', 'risa', 'celebrar'],
      sad: ['triste', 'llorar', 'llanto', 'dolor', 'pena', 'lamentar'],
      angry: ['enojado', 'furioso', 'rabia', 'gritar', 'enojar', 'ira'],
      scared: ['miedo', 'temor', 'asustado', 'susto', 'terror', 'pavor'],
      surprised: ['sorpresa', 'sorprendido', 'asombro', 'increíble'],
      neutral: ['entonces', 'después', 'luego', 'mientras']
    };
    
    // Elementos visuales
    this.visualElements = [
      'brillante', 'oscuro', 'luminoso', 'sombra', 'luz', 'color', 'rojo', 'azul', 'verde',
      'grande', 'pequeño', 'alto', 'bajo', 'ancho', 'estrecho', 'profundo', 'superficial',
      'rápido', 'lento', 'silencioso', 'ruidoso', 'caliente', 'frío'
    ];
  }

  /**
   * Valida una escena según las reglas
   * @param {Object} scene - Escena a validar
   * @returns {Object} Resultado de validación
   */
  validateScene(scene) {
    const validationResult = {
      isValid: true,
      issues: [],
      suggestions: [],
      qualityScore: 0
    };
    
    // Verificar contenido
    if (!scene.content || scene.content.trim().length === 0) {
      validationResult.issues.push('Escena sin contenido');
      validationResult.isValid = false;
    }
    
    // Verificar posición
    if (typeof scene.start !== 'number' || typeof scene.end !== 'number') {
      validationResult.issues.push('Posición de escena inválida');
      validationResult.isValid = false;
    }
    
    // Verificar consistencia de posición
    if (scene.start >= scene.end) {
      validationResult.issues.push('Inconsistencia en posición de escena');
      validationResult.isValid = false;
    }
    
    // Calcular puntuación de calidad
    validationResult.qualityScore = this.calculateSceneQuality(scene);
    
    return validationResult;
  }

  /**
   * Calcula la puntuación de calidad de una escena
   * @param {Object} scene - Escena
   * @returns {number} Puntuación de calidad
   */
  calculateSceneQuality(scene) {
    let score = 0;
    const maxScore = 10;
    
    // Longitud adecuada (no demasiado corta ni demasiado larga)
    const length = scene.content ? scene.content.length : 0;
    if (length > 50 && length < 5000) {
      score += 2;
    } else if (length > 0) {
      score += 1;
    }
    
    // Presencia de metadatos
    if (scene.characters && scene.characters.length > 0) score += 1;
    if (scene.locations && scene.locations.length > 0) score += 1;
    if (scene.triggers && scene.triggers.length > 0) score += 1;
    
    // Metadatos de escena
    if (scene.metadata) {
      if (scene.metadata.emotionalTone) score += 1;
      if (scene.metadata.sceneType) score += 1;
      if (scene.metadata.visualElements && scene.metadata.visualElements.length > 0) score += 1;
      if (scene.metadata.estimatedDuration) score += 1;
    }
    
    // Normalizar puntuación
    return Math.min(score / maxScore, 1);
  }

  /**
   * Determina el tipo de escena
   * @param {Object} scene - Escena
   * @returns {string} Tipo de escena
   */
  determineSceneType(scene) {
    const content = scene.content ? scene.content.toLowerCase() : '';
    let bestType = 'narrative';
    let bestScore = 0;
    
    // Evaluar cada tipo de escena
    for (const [type, rules] of Object.entries(this.sceneTypes)) {
      let score = 0;
      
      // Contar indicadores presentes
      rules.indicators.forEach(indicator => {
        const matches = content.match(new RegExp(`\\b${indicator}\\b`, 'g'));
        if (matches) {
          score += matches.length * rules.weight;
        }
      });
      
      // Actualizar mejor tipo si la puntuación es mayor
      if (score > bestScore) {
        bestScore = score;
        bestType = type;
      }
    }
    
    return bestType;
  }

  /**
   * Analiza el tono emocional de una escena
   * @param {Object} scene - Escena
   * @returns {string} Tono emocional
   */
  analyzeEmotionalTone(scene) {
    const content = scene.content ? scene.content.toLowerCase() : '';
    let bestTone = 'neutral';
    let bestCount = 0;
    
    // Contar palabras de cada tono emocional
    for (const [tone, words] of Object.entries(this.emotionalTones)) {
      let count = 0;
      words.forEach(word => {
        const matches = content.match(new RegExp(`\\b${word}\\b`, 'g'));
        if (matches) {
          count += matches.length;
        }
      });
      
      // Actualizar mejor tono si el conteo es mayor
      if (count > bestCount) {
        bestCount = count;
        bestTone = tone;
      }
    }
    
    return bestTone;
  }

  /**
   * Extrae elementos visuales de una escena
   * @param {Object} scene - Escena
   * @returns {Array} Elementos visuales
   */
  extractVisualElements(scene) {
    const elements = [];
    const content = scene.content ? scene.content.toLowerCase() : '';
    
    this.visualElements.forEach(element => {
      const matches = content.match(new RegExp(`\\b${element}\\b`, 'g'));
      if (matches) {
        matches.forEach(match => {
          if (!elements.includes(match.toLowerCase())) {
            elements.push(match.toLowerCase());
          }
        });
      }
    });
    
    return elements;
  }

  /**
   * Estima la duración de una escena
   * @param {Object} scene - Escena
   * @returns {number} Duración estimada en segundos
   */
  estimateDuration(scene) {
    if (!scene.content) return 0;
    
    // Promedio de palabras por minuto en narración: ~150
    const wordsPerMinute = 150;
    const words = scene.content.split(/\s+/).length;
    const minutes = words / wordsPerMinute;
    return Math.round(minutes * 60); // Convertir a segundos
  }

  /**
   * Obtiene los criterios de segmentación
   * @returns {Object} Criterios de segmentación
   */
  getSegmentationCriteria() {
    return { ...this.segmentationCriteria };
  }

  /**
   * Obtiene los indicadores de inicio de escena
   * @returns {Array} Indicadores de inicio
   */
  getSceneStartIndicators() {
    return [...this.sceneStartIndicators];
  }

  /**
   * Valida una transición entre escenas
   * @param {Object} scene1 - Escena anterior
   * @param {Object} scene2 - Escena siguiente
   * @returns {Object} Resultado de validación de transición
   */
  validateSceneTransition(scene1, scene2) {
    const validationResult = {
      isValid: true,
      issues: [],
      suggestions: []
    };
    
    // Verificar continuidad de personajes importantes
    if (scene1.characters && scene2.characters) {
      const importantChars1 = scene1.characters.filter(c => c.mentions > 2);
      const importantChars2 = scene2.characters.filter(c => c.mentions > 2);
      
      // Verificar si personajes importantes desaparecen sin explicación
      importantChars1.forEach(char1 => {
        const stillPresent = importantChars2.some(char2 => char2.id === char1.id);
        if (!stillPresent) {
          // Verificar si hay explicación en los triggers
          const hasExplanation = scene2.triggers && scene2.triggers.some(trigger => 
            trigger.type === 'character_change' && trigger.value.includes(char1.name)
          );
          
          if (!hasExplanation) {
            validationResult.suggestions.push(`Personaje importante "${char1.name}" desaparece sin explicación`);
          }
        }
      });
    }
    
    return validationResult;
  }
}

module.exports = { SceneRules };