// src/core/text-processor.js
// Procesador de texto básico para preprocesamiento lingüístico

const natural = require('natural');
const compromise = require('compromise');

class TextProcessor {
  constructor() {
    this.tokenizer = null;
    this.tagger = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el procesador de texto
   */
  async initialize() {
    try {
      // Inicializar tokenizador
      this.tokenizer = new natural.WordTokenizer();
      
      console.log('TextProcessor initialized successfully');
      this.isInitialized = true;
    } catch (error) {
      console.error('Error initializing TextProcessor:', error);
      throw error;
    }
  }

  /**
   * Preprocesa el texto: normalización, limpieza y segmentación
   * @param {string} text - Texto a preprocesar
   * @returns {Promise<Object>} Texto preprocesado con metadatos
   */
  async preprocess(text) {
    if (!this.isInitialized) {
      throw new Error('TextProcessor not initialized');
    }

    try {
      // 1. Normalización básica
      let normalizedText = this.normalizeText(text);
      
      // 2. Segmentación en oraciones
      const sentences = this.segmentSentences(normalizedText);
      
      // 3. Segmentación en párrafos
      const paragraphs = this.segmentParagraphs(normalizedText);
      
      // 4. Detección de estructura narrativa
      const narrativeStructure = this.detectNarrativeStructure(normalizedText);
      
      // 5. Detección de diálogos
      const dialogues = this.detectDialogues(normalizedText);
      
      return {
        originalText: text,
        normalizedText: normalizedText,
        sentences: sentences,
        paragraphs: paragraphs,
        structure: narrativeStructure,
        dialogues: dialogues,
        metadata: {
          charCount: text.length,
          wordCount: this.tokenizer.tokenize(text).length,
          sentenceCount: sentences.length,
          paragraphCount: paragraphs.length,
          processedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error preprocessing text:', error);
      throw error;
    }
  }

  /**
   * Normaliza el texto: limpieza y estandarización
   * @param {string} text - Texto a normalizar
   * @returns {string} Texto normalizado
   */
  normalizeText(text) {
    return text
      // Reemplazar caracteres especiales problemáticos
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Normalizar espacios
      .replace(/\s+/g, ' ')
      // Eliminar espacios al inicio y final
      .trim();
  }

  /**
   * Segmenta el texto en oraciones
   * @param {string} text - Texto a segmentar
   * @returns {Array<string>} Array de oraciones
   */
  segmentSentences(text) {
    // Usar el segmentador de oraciones de natural
    return natural.SentenceTokenizer ? 
      natural.SentenceTokenizer.tokenize(text) : 
      text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  }

  /**
   * Segmenta el texto en párrafos
   * @param {string} text - Texto a segmentar
   * @returns {Array<string>} Array de párrafos
   */
  segmentParagraphs(text) {
    return text.split('\n\n').filter(p => p.trim().length > 0);
  }

  /**
   * Detecta la estructura narrativa básica
   * @param {string} text - Texto a analizar
   * @returns {Object} Información de estructura
   */
  detectNarrativeStructure(text) {
    // Usar compromise para análisis lingüístico básico
    const doc = compromise(text);
    
    // Detectar capítulos (patrones comunes)
    const chapterMatches = text.match(/(?:capítulo|chapter)\s+\d+/gi) || [];
    
    // Detectar secciones
    const sectionMatches = text.match(/(?:sección|section)\s+\d+/gi) || [];
    
    // Detectar escenas (patrones comunes)
    const sceneMatches = text.match(/(?:escena|scene)\s+\d+/gi) || [];
    
    return {
      chapters: chapterMatches.length,
      sections: sectionMatches.length,
      scenes: sceneMatches.length,
      hasDialogue: text.includes('"') || text.includes('“') || text.includes('\''),
      avgParagraphLength: this.segmentParagraphs(text)
        .map(p => p.length)
        .reduce((a, b) => a + b, 0) / Math.max(this.segmentParagraphs(text).length, 1)
    };
  }

  /**
   * Detecta diálogos en el texto
   * @param {string} text - Texto a analizar
   * @returns {Array<Object>} Array de diálogos detectados
   */
  detectDialogues(text) {
    const dialogues = [];
    // Patrones comunes de diálogos
    const dialoguePatterns = [
      /"([^"]*)"/g,  // Comillas dobles
      /“([^”]*)”/g, // Comillas tipográficas
      /'([^']*)'/g  // Comillas simples
    ];
    
    dialoguePatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        dialogues.push({
          content: match[1],
          position: match.index,
          length: match[1].length
        });
      }
    });
    
    return dialogues;
  }

  /**
   * Análisis morfológico básico
   * @param {string} text - Texto a analizar
   * @returns {Promise<Object>} Resultados del análisis
   */
  async linguisticAnalysis(text) {
    if (!this.isInitialized) {
      throw new Error('TextProcessor not initialized');
    }

    try {
      // Tokenización
      const tokens = this.tokenizer.tokenize(text);
      
      // Etiquetado POS (Part-of-Speech)
      // Nota: Esto puede requerir descarga de datos adicionales
      const posTags = tokens.map(token => ({
        token: token,
        // En una implementación real, aquí iría el etiquetado real
        pos: this.guessPOS(token)
      }));
      
      return {
        tokens: tokens,
        posTags: posTags,
        uniqueTokens: [...new Set(tokens)].length,
        lexicalDiversity: [...new Set(tokens)].length / tokens.length
      };
    } catch (error) {
      console.error('Error in linguistic analysis:', error);
      throw error;
    }
  }

  /**
   * Adivina la categoría gramatical de una palabra (simplificado)
   * @param {string} word - Palabra a analizar
   * @returns {string} Categoría gramatical estimada
   */
  guessPOS(word) {
    const lowerWord = word.toLowerCase();
    
    // Diccionarios simples para categorización básica
    const determiners = ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'este', 'esta', 'ese', 'esa'];
    const pronouns = ['yo', 'tú', 'él', 'ella', 'nosotros', 'vosotros', 'ellos', 'ellas', 'me', 'te', 'lo', 'la'];
    const prepositions = ['de', 'en', 'a', 'por', 'con', 'para', 'sin', 'sobre', 'bajo', 'entre'];
    const conjunctions = ['y', 'o', 'pero', 'aunque', 'porque', 'pues', 'así que'];
    
    if (determiners.includes(lowerWord)) return 'DETERMINER';
    if (pronouns.includes(lowerWord)) return 'PRONOUN';
    if (prepositions.includes(lowerWord)) return 'PREPOSITION';
    if (conjunctions.includes(lowerWord)) return 'CONJUNCTION';
    if (/\d+/.test(word)) return 'NUMBER';
    if (word.length <= 3) return 'FUNCTION_WORD';
    return 'CONTENT_WORD';
  }
}

module.exports = { TextProcessor };