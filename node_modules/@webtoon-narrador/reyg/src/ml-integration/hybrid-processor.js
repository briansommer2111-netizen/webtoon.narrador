// src/ml-integration/hybrid-processor.js
// Procesador híbrido que combina NLP local y LLM

const { LocalNLPProcessor } = require('./local-nlp');
const { LLMConnector } = require('./llm-connector');
const { mlConfig } = require('../config/ml-config');

class HybridProcessor {
  constructor() {
    this.localNLP = new LocalNLPProcessor();
    this.llmConnector = new LLMConnector();
    this.useLocalNLP = mlConfig.localNLP.useNatural || mlConfig.localNLP.useCompromise;
    this.useLLM = true; // Siempre intentar usar LLM si está disponible
    this.isInitialized = false;
  }

  /**
   * Inicializa el procesador híbrido
   */
  async initialize() {
    try {
      // Inicializar componentes
      if (this.useLocalNLP) {
        await this.localNLP.initialize();
      }
      
      // Inicializar LLM connector (puede fallar sin detener todo el sistema)
      try {
        await this.llmConnector.initialize();
      } catch (error) {
        console.warn('LLM initialization failed, continuing with local NLP only:', error.message);
      }
      
      this.isInitialized = true;
      console.log('Hybrid Processor initialized successfully');
    } catch (error) {
      console.error('Error initializing Hybrid Processor:', error);
      throw error;
    }
  }

  /**
   * Enriquecimiento híbrido de resultados
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Array} entities - Entidades extraídas
   * @param {Array} scenes - Escenas segmentadas
   * @param {Object} narrativeAnalysis - Análisis narrativo
   * @returns {Promise<Object>} Resultados enriquecidos
   */
  async enrich(preprocessedText, entities, scenes, narrativeAnalysis) {
    if (!this.isInitialized) {
      throw new Error('HybridProcessor not initialized');
    }

    try {
      const enrichedResults = {
        entities: [...entities],
        scenes: [...scenes],
        narrativeAnalysis: { ...narrativeAnalysis },
        processingMetadata: {
          localNLPUsed: this.useLocalNLP,
          llmUsed: this.llmConnector.isAvailable(),
          processedAt: new Date().toISOString()
        }
      };

      // 1. Enriquecimiento local de entidades
      if (this.useLocalNLP) {
        const localResults = await this.localNLP.process(preprocessedText.normalizedText);
        enrichedResults.localProcessing = localResults;
      }

      // 2. Enriquecimiento con LLM si está disponible
      if (this.llmConnector.isAvailable()) {
        // Enriquecer entidades con LLM
        try {
          enrichedResults.entities = await this.enrichEntitiesWithLLM(
            enrichedResults.entities,
            preprocessedText.normalizedText
          );
        } catch (error) {
          console.warn('Failed to enrich entities with LLM:', error.message);
        }

        // Mejorar segmentación de escenas con LLM
        try {
          enrichedResults.scenes = await this.enhanceSceneSegmentationWithLLM(
            preprocessedText.normalizedText,
            enrichedResults.scenes
          );
        } catch (error) {
          console.warn('Failed to enhance scene segmentation with LLM:', error.message);
        }

        // Análisis narrativo profundo con LLM
        try {
          enrichedResults.narrativeAnalysis.llmAnalysis = await this.deepNarrativeAnalysisWithLLM({
            entities: enrichedResults.entities,
            scenes: enrichedResults.scenes,
            text: preprocessedText.normalizedText
          });
        } catch (error) {
          console.warn('Failed to perform deep narrative analysis with LLM:', error.message);
        }
      }

      return enrichedResults;
    } catch (error) {
      console.error('Error in hybrid enrichment:', error);
      throw error;
    }
  }

  /**
   * Enriquece entidades utilizando el LLM
   * @param {Array} entities - Entidades a enriquecer
   * @param {string} textContext - Contexto de texto
   * @returns {Promise<Array>} Entidades enriquecidas
   */
  async enrichEntitiesWithLLM(entities, textContext) {
    try {
      // Solo enriquecer entidades con confianza moderada o alta
      const entitiesToEnrich = entities.filter(entity => entity.confidence >= 0.5);
      
      if (entitiesToEnrich.length === 0) {
        return entities;
      }

      const enrichedEntities = await this.llmConnector.enrichEntities(entitiesToEnrich, textContext);
      
      // Fusionar entidades enriquecidas con las originales
      const entityMap = new Map();
      enrichedEntities.forEach(entity => {
        entityMap.set(entity.id, entity);
      });
      
      return entities.map(entity => {
        const enriched = entityMap.get(entity.id);
        return enriched ? enriched : entity;
      });
    } catch (error) {
      console.warn('Entity enrichment with LLM failed:', error.message);
      return entities;
    }
  }

  /**
   * Mejora la segmentación de escenas utilizando el LLM
   * @param {string} text - Texto completo
   * @param {Array} scenes - Escenas actuales
   * @returns {Promise<Array>} Escenas mejoradas
   */
  async enhanceSceneSegmentationWithLLM(text, scenes) {
    try {
      const enhancedScenes = await this.llmConnector.segmentScenes(text, scenes);
      return enhancedScenes;
    } catch (error) {
      console.warn('Scene segmentation enhancement with LLM failed:', error.message);
      return scenes;
    }
  }

  /**
   * Análisis narrativo profundo utilizando el LLM
   * @param {Object} narrativeData - Datos narrativos
   * @returns {Promise<Object>} Análisis profundo
   */
  async deepNarrativeAnalysisWithLLM(narrativeData) {
    try {
      const deepAnalysis = await this.llmConnector.analyzeNarrative(narrativeData);
      return deepAnalysis;
    } catch (error) {
      console.warn('Deep narrative analysis with LLM failed:', error.message);
      return { error: 'LLM analysis failed', fallbackAnalysis: this.createFallbackAnalysis(narrativeData) };
    }
  }

  /**
   * Crea un análisis de respaldo cuando el LLM no está disponible
   * @param {Object} narrativeData - Datos narrativos
   * @returns {Object} Análisis de respaldo
   */
  createFallbackAnalysis(narrativeData) {
    // Análisis básico basado en los datos disponibles
    const themes = this.extractBasicThemes(narrativeData.text || '');
    const characterCount = narrativeData.entities ? 
      narrativeData.entities.filter(e => e.type === 'character').length : 0;
    const locationCount = narrativeData.entities ? 
      narrativeData.entities.filter(e => e.type === 'location').length : 0;
    
    return {
      basicThemes: themes,
      entitySummary: {
        characters: characterCount,
        locations: locationCount,
        totalEntities: narrativeData.entities ? narrativeData.entities.length : 0
      },
      sceneCount: narrativeData.scenes ? narrativeData.scenes.length : 0
    };
  }

  /**
   * Extrae temas básicos del texto
   * @param {string} text - Texto a analizar
   * @returns {Array} Temas identificados
   */
  extractBasicThemes(text) {
    const commonThemes = [
      'amor', 'odio', 'traición', 'redención', 'venganza', 'sacrificio',
      'poder', 'libertad', 'justicia', 'injusticia', 'esperanza', 'desesperación'
    ];
    
    const themes = [];
    const lowerText = text.toLowerCase();
    
    commonThemes.forEach(theme => {
      if (lowerText.includes(theme)) {
        themes.push(theme);
      }
    });
    
    return themes;
  }

  /**
   * Procesamiento específico para extracción de entidades
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Object} projectContext - Contexto del proyecto
   * @returns {Promise<Object>} Resultados de extracción
   */
  async extractEntities(preprocessedText, projectContext) {
    if (!this.isInitialized) {
      throw new Error('HybridProcessor not initialized');
    }

    try {
      const results = {
        localResults: null,
        llmResults: null,
        combinedEntities: [],
        processingMetadata: {
          processedAt: new Date().toISOString()
        }
      };

      // Procesamiento local
      if (this.useLocalNLP) {
        results.localResults = await this.localNLP.process(preprocessedText.normalizedText);
      }

      // Procesamiento con LLM si está disponible
      if (this.llmConnector.isAvailable()) {
        try {
          // Crear un prompt para extracción de entidades con LLM
          const prompt = this.createEntityExtractionPrompt(preprocessedText.normalizedText, projectContext);
          const messages = [
            { 
              role: 'system', 
              content: 'Eres un experto en identificación de entidades narrativas. Extrae personajes, lugares, objetos y conceptos importantes del texto.' 
            },
            { role: 'user', content: prompt }
          ];
          
          const response = await this.llmConnector.chatCompletion(messages, {
            maxTokens: 800,
            temperature: 0.3
          });
          
          // Intentar parsear la respuesta como JSON
          try {
            results.llmResults = JSON.parse(response.choices[0].message.content);
          } catch (parseError) {
            console.warn('Failed to parse LLM entity extraction response');
            results.llmResults = { error: 'Failed to parse response' };
          }
        } catch (error) {
          console.warn('LLM entity extraction failed:', error.message);
        }
      }

      return results;
    } catch (error) {
      console.error('Error in hybrid entity extraction:', error);
      throw error;
    }
  }

  /**
   * Crea el prompt para extracción de entidades
   * @param {string} text - Texto a analizar
   * @param {Object} context - Contexto del proyecto
   * @returns {string} Prompt generado
   */
  createEntityExtractionPrompt(text, context) {
    return `Extrae las entidades narrativas importantes del siguiente texto:

Texto:
${text.substring(0, 2000)}...

Contexto del proyecto (si existe):
${context ? JSON.stringify(context, null, 2) : 'No hay contexto disponible'}

Por favor, proporciona las entidades en formato JSON con la siguiente estructura:
{
  "entities": [
    {
      "name": "nombre de la entidad",
      "type": "character|location|object|concept",
      "description": "breve descripción",
      "confidence": 0.8
    }
  ]
}

Responde solo con el JSON válido, sin texto adicional.`;
  }

  /**
   * Procesamiento específico para segmentación de escenas
   * @param {Object} preprocessedText - Texto preprocesado
   * @param {Array} entities - Entidades identificadas
   * @returns {Promise<Object>} Resultados de segmentación
   */
  async segmentScenes(preprocessedText, entities) {
    if (!this.isInitialized) {
      throw new Error('HybridProcessor not initialized');
    }

    try {
      const results = {
        localResults: null,
        llmResults: null,
        combinedScenes: [],
        processingMetadata: {
          processedAt: new Date().toISOString()
        }
      };

      // Procesamiento con LLM si está disponible
      if (this.llmConnector.isAvailable()) {
        try {
          const scenes = await this.llmConnector.segmentScenes(
            preprocessedText.normalizedText, 
            []
          );
          results.llmResults = scenes;
        } catch (error) {
          console.warn('LLM scene segmentation failed:', error.message);
        }
      }

      return results;
    } catch (error) {
      console.error('Error in hybrid scene segmentation:', error);
      throw error;
    }
  }
}

module.exports = { HybridProcessor };