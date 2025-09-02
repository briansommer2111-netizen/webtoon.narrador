// tests/ml-integration/hybrid-processor.test.js
// Pruebas unitarias para el componente HybridProcessor

const { HybridProcessor } = require('../../src/ml-integration/hybrid-processor');

// Mock para LocalNLPProcessor
jest.mock('../../src/ml-integration/local-nlp', () => {
  return {
    LocalNLPProcessor: jest.fn().mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(undefined),
        process: jest.fn().mockResolvedValue({
          tokens: ['mock', 'tokens'],
          posTags: [],
          entities: [],
          sentiment: null,
          keywords: []
        })
      };
    })
  };
});

// Mock para LLMConnector
jest.mock('../../src/ml-integration/llm-connector', () => {
  return {
    LLMConnector: jest.fn().mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(undefined),
        isAvailable: jest.fn().mockReturnValue(true),
        enrichEntities: jest.fn().mockResolvedValue([]),
        segmentScenes: jest.fn().mockResolvedValue([]),
        analyzeNarrative: jest.fn().mockResolvedValue({})
      };
    })
  };
});

describe('HybridProcessor', () => {
  let hybridProcessor;

  beforeEach(() => {
    hybridProcessor = new HybridProcessor();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should create an instance of HybridProcessor', () => {
      expect(hybridProcessor).toBeInstanceOf(HybridProcessor);
    });

    it('should initialize successfully', async () => {
      await expect(hybridProcessor.initialize()).resolves.toBeUndefined();
      expect(hybridProcessor.isInitialized).toBe(true);
    });
  });

  describe('enrich', () => {
    beforeEach(async () => {
      await hybridProcessor.initialize();
    });

    it('should enrich results with hybrid processing', async () => {
      const preprocessedText = {
        normalizedText: 'María caminaba por el bosque.'
      };

      const entities = [
        { id: '1', name: 'María', type: 'character', confidence: 0.8 }
      ];

      const scenes = [
        { id: 'scene-1', number: 1, content: 'María caminaba por el bosque.' }
      ];

      const narrativeAnalysis = {
        themes: ['aventura']
      };

      const result = await hybridProcessor.enrich(
        preprocessedText,
        entities,
        scenes,
        narrativeAnalysis
      );
      
      expect(result).toBeInstanceOf(Object);
      expect(result).toHaveProperty('entities');
      expect(result).toHaveProperty('scenes');
      expect(result).toHaveProperty('narrativeAnalysis');
      expect(result).toHaveProperty('processingMetadata');
    });

    it('should handle empty input', async () => {
      const preprocessedText = {
        normalizedText: ''
      };

      const entities = [];
      const scenes = [];
      const narrativeAnalysis = {};

      const result = await hybridProcessor.enrich(
        preprocessedText,
        entities,
        scenes,
        narrativeAnalysis
      );
      
      expect(result).toBeInstanceOf(Object);
      expect(result.entities).toBeInstanceOf(Array);
      expect(result.scenes).toBeInstanceOf(Array);
    });
  });

  describe('extractEntities', () => {
    beforeEach(async () => {
      await hybridProcessor.initialize();
    });

    it('should perform hybrid entity extraction', async () => {
      const preprocessedText = {
        normalizedText: 'María dijo hola.'
      };

      const projectContext = {};

      const result = await hybridProcessor.extractEntities(preprocessedText, projectContext);
      
      expect(result).toBeInstanceOf(Object);
      expect(result).toHaveProperty('processingMetadata');
    });
  });

  describe('segmentScenes', () => {
    beforeEach(async () => {
      await hybridProcessor.initialize();
    });

    it('should perform hybrid scene segmentation', async () => {
      const preprocessedText = {
        normalizedText: 'María caminaba. De repente apareció un lobo.'
      };

      const entities = [
        { id: '1', name: 'María', type: 'character' },
        { id: '2', name: 'lobo', type: 'character' }
      ];

      const result = await hybridProcessor.segmentScenes(preprocessedText, entities);
      
      expect(result).toBeInstanceOf(Object);
      expect(result).toHaveProperty('processingMetadata');
    });
  });

  describe('Error Handling', () => {
    it('should throw error when methods are called before initialization', async () => {
      const hybridProcessor = new HybridProcessor();
      
      await expect(hybridProcessor.enrich({}, [], [], {})).rejects.toThrow('HybridProcessor not initialized');
      await expect(hybridProcessor.extractEntities({}, {})).rejects.toThrow('HybridProcessor not initialized');
      await expect(hybridProcessor.segmentScenes({}, [])).rejects.toThrow('HybridProcessor not initialized');
    });
  });
});