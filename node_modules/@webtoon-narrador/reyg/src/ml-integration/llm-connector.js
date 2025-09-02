// src/ml-integration/llm-connector.js
// Conector para integración con modelos de lenguaje local (LMStudio)

const fetch = require('node-fetch');
const { mlConfig } = require('../config/ml-config');

class LLMConnector {
  constructor() {
    this.baseUrl = mlConfig.lmstudio.baseUrl;
    this.defaultModel = mlConfig.lmstudio.defaultModel;
    this.apiEndpoint = mlConfig.lmstudio.apiEndpoint;
    this.timeout = mlConfig.lmstudio.timeout;
    this.defaultTemperature = mlConfig.lmstudio.defaultTemperature;
    this.defaultMaxTokens = mlConfig.lmstudio.defaultMaxTokens;
    this.isInitialized = false;
  }

  /**
   * Inicializa el conector LLM
   */
  async initialize() {
    try {
      // Verificar que el servidor LMStudio esté disponible
      const healthCheck = await this.healthCheck();
      
      if (healthCheck.status === 'ok') {
        this.isInitialized = true;
        console.log('LLM Connector initialized successfully');
      } else {
        console.warn('LLM Connector initialization warning:', healthCheck.message);
        // Continuar con inicialización incluso si hay advertencias
        this.isInitialized = true;
      }
    } catch (error) {
      console.warn('LLM Connector initialization failed:', error.message);
      // Inicialización fallida, pero podemos continuar con procesamiento local
      this.isInitialized = false;
    }
  }

  /**
   * Verificación de salud del servidor LLM
   * @returns {Promise<Object>} Estado del servidor
   */
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        timeout: 5000
      });
      
      if (response.ok) {
        const data = await response.json();
        return { status: 'ok', data: data };
      } else {
        return { status: 'error', message: `HTTP ${response.status}: ${response.statusText}` };
      }
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }

  /**
   * Envía una solicitud de chat al modelo LLM
   * @param {Array} messages - Mensajes de conversación
   * @param {Object} options - Opciones de generación
   * @returns {Promise<Object>} Respuesta del modelo
   */
  async chatCompletion(messages, options = {}) {
    if (!this.isInitialized) {
      throw new Error('LLM Connector not initialized or not available');
    }

    try {
      const requestOptions = {
        model: options.model || this.defaultModel,
        messages: messages,
        temperature: options.temperature || this.defaultTemperature,
        max_tokens: options.maxTokens || this.defaultMaxTokens,
        stream: false
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseUrl}${this.apiEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestOptions),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`LLM API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('LLM request timeout');
      }
      throw error;
    }
  }

  /**
   * Enriquece entidades utilizando el modelo LLM
   * @param {Array} entities - Entidades a enriquecer
   * @param {string} context - Contexto adicional
   * @returns {Promise<Array>} Entidades enriquecidas
   */
  async enrichEntities(entities, context = '') {
    if (!this.isInitialized) {
      throw new Error('LLM Connector not available');
    }

    try {
      const enrichedEntities = [];
      
      for (const entity of entities) {
        const prompt = this.createEntityEnrichmentPrompt(entity, context);
        const messages = [
          { role: 'system', content: 'Eres un asistente especializado en análisis de texto narrativo. Proporciona descripciones detalladas y precisas.' },
          { role: 'user', content: prompt }
        ];
        
        const response = await this.chatCompletion(messages, {
          maxTokens: 300,
          temperature: 0.4
        });
        
        const enrichedEntity = {
          ...entity,
          llmEnriched: true,
          enrichedDescription: response.choices[0].message.content,
          enrichedAt: new Date().toISOString()
        };
        
        enrichedEntities.push(enrichedEntity);
      }
      
      return enrichedEntities;
    } catch (error) {
      console.error('Error enriching entities with LLM:', error);
      throw error;
    }
  }

  /**
   * Crea el prompt para enriquecimiento de entidades
   * @param {Object} entity - Entidad a enriquecer
   * @param {string} context - Contexto adicional
   * @returns {string} Prompt generado
   */
  createEntityEnrichmentPrompt(entity, context) {
    return `Analiza la siguiente entidad narrativa y proporciona una descripción detallada:

Entidad: ${entity.name}
Tipo: ${entity.type}
Subtipo: ${entity.subtype || 'no especificado'}

Contexto adicional:
${context.substring(0, 500)}...

Por favor, proporciona:
1. Una descripción física detallada (si aplica)
2. Características o propiedades importantes
3. Relación con otros elementos de la narrativa
4. Significado o importancia en el contexto de la historia

Responde de forma concisa y enfocada.`;
  }

  /**
   * Segmenta escenas utilizando el modelo LLM
   * @param {string} text - Texto a segmentar
   * @param {Array} existingScenes - Segmentación existente
   * @returns {Promise<Array>} Escenas segmentadas mejoradas
   */
  async segmentScenes(text, existingScenes = []) {
    if (!this.isInitialized) {
      throw new Error('LLM Connector not available');
    }

    try {
      const prompt = this.createSceneSegmentationPrompt(text, existingScenes);
      const messages = [
        { role: 'system', content: 'Eres un experto en análisis narrativo y segmentación de escenas. Identifica cambios significativos en la narrativa.' },
        { role: 'user', content: prompt }
      ];
      
      const response = await this.chatCompletion(messages, {
        maxTokens: 1000,
        temperature: 0.3
      });
      
      // Parsear la respuesta (debería ser JSON válido)
      try {
        const segmentedScenes = JSON.parse(response.choices[0].message.content);
        return segmentedScenes;
      } catch (parseError) {
        console.warn('Failed to parse LLM scene segmentation response, using existing segmentation');
        return existingScenes;
      }
    } catch (error) {
      console.error('Error segmenting scenes with LLM:', error);
      throw error;
    }
  }

  /**
   * Crea el prompt para segmentación de escenas
   * @param {string} text - Texto a segmentar
   * @param {Array} existingScenes - Segmentación existente
   * @returns {string} Prompt generado
   */
  createSceneSegmentationPrompt(text, existingScenes) {
    return `Analiza el siguiente texto narrativo y segmenta en escenas basadas en cambios significativos:

Texto:
${text.substring(0, 3000)}...

Segmentación actual:
${JSON.stringify(existingScenes.map(s => ({
  number: s.number,
  start: s.start,
  end: s.end,
  triggers: s.triggers
})), null, 2)}

Por favor, proporciona una segmentación mejorada en formato JSON con la siguiente estructura:
[
  {
    "number": 1,
    "start": 0,
    "end": 500,
    "triggers": ["cambio_de_ubicación", "entrada_de_personaje"],
    "reasoning": "Breve explicación del cambio"
  }
]

Identifica cambios en:
- Ubicación
- Tiempo
- Personajes
- Acciones importantes
- Tonos emocionales
- Temas

Responde solo con el JSON válido, sin texto adicional.`;
  }

  /**
   * Analiza la narrativa utilizando el modelo LLM
   * @param {Object} narrativeData - Datos narrativos a analizar
   * @returns {Promise<Object>} Análisis narrativo
   */
  async analyzeNarrative(narrativeData) {
    if (!this.isInitialized) {
      throw new Error('LLM Connector not available');
    }

    try {
      const prompt = this.createNarrativeAnalysisPrompt(narrativeData);
      const messages = [
        { role: 'system', content: 'Eres un crítico literario experto en análisis narrativo profundo.' },
        { role: 'user', content: prompt }
      ];
      
      const response = await this.chatCompletion(messages, {
        maxTokens: 1500,
        temperature: 0.2
      });
      
      // Parsear la respuesta (debería ser JSON válido)
      try {
        const narrativeAnalysis = JSON.parse(response.choices[0].message.content);
        return narrativeAnalysis;
      } catch (parseError) {
        console.warn('Failed to parse LLM narrative analysis response');
        return { error: 'Failed to parse response', rawResponse: response.choices[0].message.content };
      }
    } catch (error) {
      console.error('Error analyzing narrative with LLM:', error);
      throw error;
    }
  }

  /**
   * Crea el prompt para análisis narrativo
   * @param {Object} narrativeData - Datos narrativos
   * @returns {string} Prompt generado
   */
  createNarrativeAnalysisPrompt(narrativeData) {
    return `Analiza la siguiente narrativa y proporciona un análisis profundo:

Entidades identificadas:
${JSON.stringify(narrativeData.entities.slice(0, 20), null, 2)}

Escenas segmentadas:
${JSON.stringify(narrativeData.scenes.map(s => ({
  number: s.number,
  metadata: s.metadata,
  characters: s.characters.map(c => c.name)
})).slice(0, 10), null, 2)}

Por favor, proporciona un análisis en formato JSON con la siguiente estructura:
{
  "themes": ["tema1", "tema2"],
  "characterArcs": [
    {
      "character": "nombre",
      "development": "descripción del desarrollo"
    }
  ],
  "narrativeStructure": {
    "acts": ["acto1", "acto2"],
    "pacing": "ritmo",
    "conflictTypes": ["tipo1", "tipo2"]
  },
  "literaryDevices": ["dispositivo1", "dispositivo2"],
  "emotionalJourney": ["emoción1", "emoción2"],
  "symbolism": ["símbolo1", "símbolo2"]
}

Responde solo con el JSON válido, sin texto adicional.`;
  }

  /**
   * Verifica si el conector LLM está disponible
   * @returns {boolean} Disponibilidad del LLM
   */
  isAvailable() {
    return this.isInitialized;
  }
}

module.exports = { LLMConnector };