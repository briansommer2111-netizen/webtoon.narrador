// src/ml-integration/local-nlp.js
// Integración con bibliotecas NLP locales

const natural = require('natural');
const compromise = require('compromise');
const { mlConfig } = require('../config/ml-config');

class LocalNLPProcessor {
  constructor() {
    this.useNatural = mlConfig.localNLP.useNatural;
    this.useCompromise = mlConfig.localNLP.useCompromise;
    this.tokenizer = null;
    this.tagger = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa los procesadores NLP locales
   */
  async initialize() {
    try {
      if (this.useNatural) {
        // Inicializar tokenizador de natural
        this.tokenizer = new natural.WordTokenizer();
        
        // Inicializar etiquetador POS si está disponible
        try {
          // Esto puede requerir descarga de datos adicionales
          // this.tagger = new natural.BrillPOSTagger();
        } catch (error) {
          console.warn('Could not initialize BrillPOSTagger, using basic tagging');
        }
      }
      
      this.isInitialized = true;
      console.log('Local NLP Processor initialized successfully');
    } catch (error) {
      console.error('Error initializing Local NLP Processor:', error);
      throw error;
    }
  }

  /**
   * Procesamiento NLP básico con bibliotecas locales
   * @param {string} text - Texto a procesar
   * @returns {Promise<Object>} Resultados del procesamiento
   */
  async process(text) {
    if (!this.isInitialized) {
      throw new Error('LocalNLPProcessor not initialized');
    }

    try {
      const results = {
        tokens: [],
        posTags: [],
        entities: [],
        sentiment: null,
        keywords: []
      };

      if (this.useNatural) {
        // Tokenización
        results.tokens = this.tokenizer.tokenize(text);
        
        // Etiquetado POS básico
        if (this.tagger) {
          results.posTags = this.tagger.tag(results.tokens);
        } else {
          // Etiquetado básico con reglas simples
          results.posTags = this.basicPOSTagging(results.tokens);
        }
        
        // Extracción de palabras clave con TF-IDF
        results.keywords = this.extractKeywordsWithTFIDF(text, results.tokens);
      }

      if (this.useCompromise) {
        // Análisis con compromise
        const doc = compromise(text);
        
        // Extracción de entidades con compromise
        results.entities = this.extractEntitiesWithCompromise(doc);
        
        // Análisis de sentimiento básico
        results.sentiment = this.analyzeSentimentWithCompromise(doc);
      }

      return results;
    } catch (error) {
      console.error('Error in local NLP processing:', error);
      throw error;
    }
  }

  /**
   * Etiquetado POS básico con reglas
   * @param {Array} tokens - Tokens a etiquetar
   * @returns {Array} Tokens etiquetados
   */
  basicPOSTagging(tokens) {
    return tokens.map(token => {
      const lowerToken = token.toLowerCase();
      
      // Diccionarios simples para categorización
      const determiners = ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'];
      const pronouns = ['yo', 'tú', 'él', 'ella', 'nosotros', 'vosotros', 'ellos', 'ellas'];
      const prepositions = ['de', 'en', 'a', 'por', 'con', 'para', 'sin', 'sobre'];
      const conjunctions = ['y', 'o', 'pero', 'aunque', 'porque', 'pues'];
      
      let pos = 'WORD';
      if (determiners.includes(lowerToken)) pos = 'DETERMINER';
      else if (pronouns.includes(lowerToken)) pos = 'PRONOUN';
      else if (prepositions.includes(lowerToken)) pos = 'PREPOSITION';
      else if (conjunctions.includes(lowerToken)) pos = 'CONJUNCTION';
      else if (/\d+/.test(token)) pos = 'NUMBER';
      else if (token.length <= 3) pos = 'FUNCTION_WORD';
      
      return [token, pos];
    });
  }

  /**
   * Extracción de palabras clave con TF-IDF
   * @param {string} text - Texto a analizar
   * @param {Array} tokens - Tokens del texto
   * @returns {Array} Palabras clave
   */
  extractKeywordsWithTFIDF(text, tokens) {
    // Esta es una implementación simplificada
    // En una implementación real, se usaría natural.TfIdf
    
    // Contar frecuencias de tokens
    const freq = {};
    tokens.forEach(token => {
      const lowerToken = token.toLowerCase();
      freq[lowerToken] = (freq[lowerToken] || 0) + 1;
    });
    
    // Convertir a array y ordenar por frecuencia
    const sorted = Object.entries(freq)
      .filter(([word]) => word.length > 3) // Filtrar palabras cortas
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10); // Tomar las 10 más frecuentes
    
    return sorted.map(([word, count]) => ({ word, count }));
  }

  /**
   * Extracción de entidades con compromise
   * @param {Object} doc - Documento de compromise
   * @returns {Array} Entidades extraídas
   */
  extractEntitiesWithCompromise(doc) {
    const entities = [];
    
    // Personas
    doc.people().forEach(person => {
      entities.push({
        text: person.text(),
        type: 'PERSON',
        confidence: 0.8
      });
    });
    
    // Lugares
    doc.places().forEach(place => {
      entities.push({
        text: place.text(),
        type: 'LOCATION',
        confidence: 0.7
      });
    });
    
    // Organizaciones
    doc.organizations().forEach(org => {
      entities.push({
        text: org.text(),
        type: 'ORGANIZATION',
        confidence: 0.75
      });
    });
    
    return entities;
  }

  /**
   * Análisis de sentimiento con compromise
   * @param {Object} doc - Documento de compromise
   * @returns {Object} Análisis de sentimiento
   */
  analyzeSentimentWithCompromise(doc) {
    const sentiment = doc.sentiment();
    return {
      score: sentiment.score || 0,
      comparative: sentiment.comparative || 0,
      positive: doc.match('#Positive').out('array'),
      negative: doc.match('#Negative').out('array')
    };
  }
}

module.exports = { LocalNLPProcessor };