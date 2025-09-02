// src/core/prompt-generator.js
// Generador de prompts inteligentes para contenido multimedia

const nlp = require('compromise');

class PromptGenerator {
  constructor() {
    // Configuración para diferentes tipos de contenido
    this.contentTypes = {
      tts: {
        name: 'Texto a Voz',
        description: 'Generación de prompts para narración y diálogos'
      },
      image: {
        name: 'Generación de Imágenes',
        description: 'Generación de prompts para creación de imágenes'
      }
    };
  }

  /**
   * Genera prompts para un tipo de contenido específico
   * @param {Object} sceneData - Datos de la escena
   * @param {Object} characterData - Datos del personaje
   * @param {string} contentType - Tipo de contenido (tts, image)
   * @returns {Promise<Object>} Prompts generados
   */
  async generatePrompts(sceneData, characterData, contentType) {
    try {
      console.log(`Generando prompts para ${contentType}`);
      
      let prompts;
      
      switch (contentType) {
        case 'tts':
          prompts = await this._generateTTSPrompts(sceneData, characterData);
          break;
        case 'image':
          prompts = await this._generateImagePrompts(sceneData, characterData);
          break;
        default:
          throw new Error(`Tipo de contenido no soportado: ${contentType}`);
      }
      
      return prompts;
    } catch (error) {
      console.error(`Error generando prompts para ${contentType}:`, error);
      throw error;
    }
  }

  /**
   * Genera prompts específicos para TTS
   * @param {Object} sceneData - Datos de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {Object} Prompts para TTS
   */
  async _generateTTSPrompts(sceneData, characterData) {
    try {
      // Extraer información relevante de la escena
      const sceneDescription = sceneData.description || '';
      const emotionalTone = sceneData.metadata?.emotionalTone || 'neutral';
      const characters = sceneData.characters || [];
      
      // Generar prompt principal para narración
      const narrationPrompt = this._generateNarrationPrompt(sceneDescription, emotionalTone);
      
      // Generar prompts para diálogos de personajes
      const dialoguePrompts = [];
      for (const character of characters) {
        const dialoguePrompt = this._generateDialoguePrompt(character, sceneDescription, emotionalTone);
        dialoguePrompts.push(dialoguePrompt);
      }
      
      return {
        type: 'tts',
        scene_id: sceneData.id,
        narration: narrationPrompt,
        dialogues: dialoguePrompts,
        metadata: {
          emotional_tone: emotionalTone,
          characters_count: characters.length,
          generated_at: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error generando prompts para TTS:', error);
      throw error;
    }
  }

  /**
   * Genera prompts específicos para imágenes
   * @param {Object} sceneData - Datos de la escena
   * @param {Object} characterData - Datos del personaje
   * @returns {Object} Prompts para imágenes
   */
  async _generateImagePrompts(sceneData, characterData) {
    try {
      // Extraer información relevante de la escena
      const sceneDescription = sceneData.description || '';
      const emotionalTone = sceneData.metadata?.emotionalTone || 'neutral';
      const characters = sceneData.characters || [];
      
      // Generar prompt principal para la escena
      const scenePrompt = this._generateScenePrompt(sceneDescription, emotionalTone, characters);
      
      // Generar prompts para personajes individuales
      const characterPrompts = [];
      for (const character of characters) {
        const characterPrompt = this._generateCharacterPrompt(character, sceneDescription);
        characterPrompts.push(characterPrompt);
      }
      
      return {
        type: 'image',
        scene_id: sceneData.id,
        scene_prompt: scenePrompt,
        character_prompts: characterPrompts,
        metadata: {
          emotional_tone: emotionalTone,
          characters_count: characters.length,
          generated_at: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error generando prompts para imágenes:', error);
      throw error;
    }
  }

  /**
   * Genera un prompt de narración
   * @param {string} sceneDescription - Descripción de la escena
   * @param {string} emotionalTone - Tono emocional
   * @returns {string} Prompt de narración
   */
  _generateNarrationPrompt(sceneDescription, emotionalTone) {
    // Usar NLP para analizar la descripción y extraer elementos relevantes
    const doc = nlp(sceneDescription);
    const nouns = doc.nouns().out('array');
    const adjectives = doc.adjectives().out('array');
    
    // Construir el prompt basado en el análisis
    let prompt = `Narración ${emotionalTone} de la siguiente escena: ${sceneDescription}`;
    
    if (nouns.length > 0) {
      prompt += ` Con énfasis en: ${nouns.slice(0, 3).join(', ')}.`;
    }
    
    if (adjectives.length > 0) {
      prompt += ` Tono: ${adjectives.slice(0, 3).join(', ')}.`;
    }
    
    prompt += ' Mantén un ritmo narrativo adecuado y usa pausas naturales.';
    
    return prompt;
  }

  /**
   * Genera un prompt de diálogo
   * @param {Object} character - Datos del personaje
   * @param {string} sceneDescription - Descripción de la escena
   * @param {string} emotionalTone - Tono emocional
   * @returns {string} Prompt de diálogo
   */
  _generateDialoguePrompt(character, sceneDescription, emotionalTone) {
    // Usar NLP para analizar la descripción del personaje
    const doc = nlp(character.description || '');
    const adjectives = doc.adjectives().out('array');
    
    let prompt = `Diálogo para ${character.name}: `;
    prompt += `"${character.description || 'Diálogo del personaje'}" `;
    prompt += `con tono ${emotionalTone}. `;
    
    if (adjectives.length > 0) {
      prompt += `Características: ${adjectives.slice(0, 2).join(', ')}. `;
    }
    
    prompt += `Contexto: ${sceneDescription}.`;
    
    return {
      character_id: character.id,
      character_name: character.name,
      prompt: prompt
    };
  }

  /**
   * Genera un prompt de escena para imágenes
   * @param {string} sceneDescription - Descripción de la escena
   * @param {string} emotionalTone - Tono emocional
   * @param {Array} characters - Lista de personajes
   * @returns {string} Prompt de escena
   */
  _generateScenePrompt(sceneDescription, emotionalTone, characters) {
    // Usar NLP para analizar la descripción
    const doc = nlp(sceneDescription);
    const nouns = doc.nouns().out('array');
    const adjectives = doc.adjectives().out('array');
    
    let prompt = `Ilustración ${emotionalTone} de: ${sceneDescription}. `;
    
    if (nouns.length > 0) {
      prompt += `Elementos principales: ${nouns.slice(0, 4).join(', ')}. `;
    }
    
    if (adjectives.length > 0) {
      prompt += `Estilo: ${adjectives.slice(0, 3).join(', ')}. `;
    }
    
    if (characters.length > 0) {
      const characterNames = characters.map(c => c.name).join(', ');
      prompt += `Personajes presentes: ${characterNames}. `;
    }
    
    prompt += 'Calidad cinematográfica, detalles realistas.';
    
    return prompt;
  }

  /**
   * Genera un prompt de personaje para imágenes
   * @param {Object} character - Datos del personaje
   * @param {string} sceneDescription - Descripción de la escena
   * @returns {string} Prompt de personaje
   */
  _generateCharacterPrompt(character, sceneDescription) {
    // Usar NLP para analizar la descripción del personaje
    const doc = nlp(character.description || '');
    const nouns = doc.nouns().out('array');
    const adjectives = doc.adjectives().out('array');
    
    let prompt = `Retrato detallado de ${character.name}: `;
    prompt += `${character.description || 'Personaje descrito'}. `;
    
    if (nouns.length > 0) {
      prompt += `Características: ${nouns.slice(0, 3).join(', ')}. `;
    }
    
    if (adjectives.length > 0) {
      prompt += `Atributos: ${adjectives.slice(0, 3).join(', ')}. `;
    }
    
    prompt += `Contexto: ${sceneDescription}. `;
    prompt += 'Estilo realista, alta resolución.';
    
    return {
      character_id: character.id,
      character_name: character.name,
      prompt: prompt
    };
  }

  /**
   * Enriquece un prompt con contexto adicional usando procesamiento de lenguaje natural
   * @param {string} basePrompt - Prompt base
   * @param {Object} context - Contexto adicional
   * @returns {string} Prompt enriquecido
   */
  _enrichPromptWithNLP(basePrompt, context) {
    try {
      // Analizar el prompt base
      const doc = nlp(basePrompt);
      
      // Extraer entidades nombradas
      const people = doc.people().out('array');
      const places = doc.places().out('array');
      const nouns = doc.nouns().out('array');
      
      // Construir prompt enriquecido
      let enrichedPrompt = basePrompt;
      
      // Agregar contexto si está disponible
      if (context && context.additionalContext) {
        enrichedPrompt += ` ${context.additionalContext}`;
      }
      
      return enrichedPrompt;
    } catch (error) {
      console.error('Error enriqueciendo prompt con NLP:', error);
      return basePrompt;
    }
  }
}

module.exports = { PromptGenerator };