// src/utils/text-helpers.js
// Utilidades auxiliares para procesamiento de texto

class TextHelpers {
  /**
   * Normaliza el texto eliminando caracteres especiales y estandarizando formato
   * @param {string} text - Texto a normalizar
   * @returns {string} Texto normalizado
   */
  static normalizeText(text) {
    if (!text) return '';
    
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
  static segmentSentences(text) {
    if (!text) return [];
    
    // Usar separadores comunes de oraciones
    return text
      .split(/[.!?]+/)
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length > 0);
  }

  /**
   * Segmenta el texto en párrafos
   * @param {string} text - Texto a segmentar
   * @returns {Array<string>} Array de párrafos
   */
  static segmentParagraphs(text) {
    if (!text) return [];
    
    return text
      .split('\n\n')
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0);
  }

  /**
   * Extrae palabras únicas del texto
   * @param {string} text - Texto a analizar
   * @returns {Array<string>} Array de palabras únicas
   */
  static extractUniqueWords(text) {
    if (!text) return [];
    
    // Tokenizar y obtener palabras únicas
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, '') // Eliminar puntuación
      .split(/\s+/)
      .filter(word => word.length > 0);
    
    return [...new Set(words)];
  }

  /**
   * Cuenta la frecuencia de palabras en el texto
   * @param {string} text - Texto a analizar
   * @returns {Object} Objeto con palabras y sus frecuencias
   */
  static countWordFrequency(text) {
    if (!text) return {};
    
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 0);
    
    const frequency = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });
    
    return frequency;
  }

  /**
   * Encuentra nombres propios en el texto
   * @param {string} text - Texto a analizar
   * @returns {Array<string>} Array de nombres propios
   */
  static findProperNames(text) {
    if (!text) return [];
    
    // Encontrar palabras que comienzan con mayúscula
    const properNamePattern = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g;
    const matches = text.match(properNamePattern) || [];
    
    // Filtrar nombres que parecen ser nombres propios reales
    return matches.filter(name => {
      // Excluir palabras comunes que comienzan con mayúscula
      const commonWords = ['El', 'La', 'Los', 'Las', 'Un', 'Una', 'Unos', 'Unas'];
      return !commonWords.includes(name) && name.length > 1;
    });
  }

  /**
   * Calcula la longitud del texto en diferentes unidades
   * @param {string} text - Texto a medir
   * @returns {Object} Objeto con diferentes medidas de longitud
   */
  static getTextLength(text) {
    if (!text) return { characters: 0, words: 0, sentences: 0, paragraphs: 0 };
    
    return {
      characters: text.length,
      charactersNoSpaces: text.replace(/\s/g, '').length,
      words: text.trim().split(/\s+/).length,
      sentences: this.segmentSentences(text).length,
      paragraphs: this.segmentParagraphs(text).length
    };
  }

  /**
   * Extrae fragmentos de texto alrededor de una posición
   * @param {string} text - Texto completo
   * @param {number} position - Posición central
   * @param {number} contextLength - Longitud del contexto a cada lado
   * @returns {string} Fragmento de texto con contexto
   */
  static extractWithContext(text, position, contextLength = 50) {
    if (!text || position < 0 || position >= text.length) return '';
    
    const start = Math.max(0, position - contextLength);
    const end = Math.min(text.length, position + contextLength);
    
    return text.substring(start, end);
  }

  /**
   * Divide el texto en chunks de tamaño especificado
   * @param {string} text - Texto a dividir
   * @param {number} chunkSize - Tamaño de cada chunk
   * @returns {Array<string>} Array de chunks
   */
  static chunkText(text, chunkSize = 1000) {
    if (!text) return [];
    if (chunkSize <= 0) return [text];
    
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.substring(i, i + chunkSize));
    }
    
    return chunks;
  }

  /**
   * Limpia el texto eliminando elementos no deseados
   * @param {string} text - Texto a limpiar
   * @param {Object} options - Opciones de limpieza
   * @returns {string} Texto limpio
   */
  static cleanText(text, options = {}) {
    if (!text) return '';
    
    let cleanedText = text;
    
    // Eliminar números si se especifica
    if (options.removeNumbers) {
      cleanedText = cleanedText.replace(/\d+/g, '');
    }
    
    // Eliminar puntuación si se especifica
    if (options.removePunctuation) {
      cleanedText = cleanedText.replace(/[^\w\s]/g, '');
    }
    
    // Eliminar espacios extra
    cleanedText = cleanedText.replace(/\s+/g, ' ').trim();
    
    return cleanedText;
  }

  /**
   * Detecta el idioma del texto (simplificado)
   * @param {string} text - Texto a analizar
   * @returns {string} Código de idioma detectado
   */
  static detectLanguage(text) {
    if (!text) return 'unknown';
    
    // Esta es una implementación muy simplificada
    // En una implementación real, se usaría una biblioteca especializada
    
    const spanishIndicators = ['el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se'];
    const englishIndicators = ['the', 'and', 'of', 'to', 'in', 'is', 'you', 'that', 'it', 'he'];
    
    const lowerText = text.toLowerCase();
    let spanishScore = 0;
    let englishScore = 0;
    
    spanishIndicators.forEach(word => {
      if (lowerText.includes(word)) spanishScore++;
    });
    
    englishIndicators.forEach(word => {
      if (lowerText.includes(word)) englishScore++;
    });
    
    if (spanishScore > englishScore) return 'es';
    if (englishScore > spanishScore) return 'en';
    return 'unknown';
  }

  /**
   * Calcula la similitud entre dos textos
   * @param {string} text1 - Primer texto
   * @param {string} text2 - Segundo texto
   * @returns {number} Puntuación de similitud (0-1)
   */
  static calculateSimilarity(text1, text2) {
    if (!text1 || !text2) return 0;
    
    // Esta es una implementación simplificada usando palabras comunes
    const words1 = new Set(this.extractUniqueWords(text1));
    const words2 = new Set(this.extractUniqueWords(text2));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  }
}

module.exports = { TextHelpers };