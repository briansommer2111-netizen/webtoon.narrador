// tests/services/output-formatter.test.js
// Pruebas unitarias para el componente OutputFormatter

const { OutputFormatter } = require('../../src/services/output-formatter');

describe('OutputFormatter', () => {
  let outputFormatter;

  beforeEach(() => {
    outputFormatter = new OutputFormatter();
  });

  describe('Initialization', () => {
    it('should create an instance of OutputFormatter', () => {
      expect(outputFormatter).toBeInstanceOf(OutputFormatter);
    });
  });

  describe('format', () => {
    const testResults = {
      entities: [
        { id: 'entity-1', name: 'Test Entity', type: 'character', confidence: 0.8 }
      ],
      scenes: [
        { id: 'scene-1', number: 1, content: 'Test scene content', start: 0, end: 100 }
      ],
      narrativeAnalysis: {
        themes: ['test-theme']
      }
    };

    it('should format results as JSON by default', () => {
      const result = outputFormatter.format(testResults);
      expect(typeof result).toBe('string');
      expect(result).toContain('"entities"');
      expect(result).toContain('"scenes"');
      expect(result).toContain('"narrativeAnalysis"');
      
      // Should be valid JSON
      expect(() => JSON.parse(result)).not.toThrow();
    });

    it('should format results as JSON when specified', () => {
      const result = outputFormatter.format(testResults, 'json');
      expect(typeof result).toBe('string');
      expect(result).toContain('"entities"');
      expect(result).toContain('"scenes"');
      
      // Should be valid JSON
      expect(() => JSON.parse(result)).not.toThrow();
    });

    it('should format results as XML when specified', () => {
      const result = outputFormatter.format(testResults, 'xml');
      expect(typeof result).toBe('string');
      expect(result).toContain('<results>');
      expect(result).toContain('<entities>');
      expect(result).toContain('<scenes>');
    });

    it('should format results as CSV when specified', () => {
      const result = outputFormatter.format(testResults, 'csv');
      expect(typeof result).toBe('string');
      expect(result).toContain('ENTITIES');
      expect(result).toContain('SCENES');
    });

    it('should handle empty results', () => {
      const emptyResults = { entities: [], scenes: [], narrativeAnalysis: {} };
      const result = outputFormatter.format(emptyResults);
      expect(typeof result).toBe('string');
      
      // Should be valid JSON
      expect(() => JSON.parse(result)).not.toThrow();
    });

    it('should handle null input', () => {
      const result = outputFormatter.format(null);
      expect(result).toBeNull();
    });
  });

  describe('formatAsJSON', () => {
    it('should format results as JSON with metadata', () => {
      const testResults = { entities: [], scenes: [] };
      const result = outputFormatter.formatAsJSON(testResults);
      
      expect(typeof result).toBe('string');
      
      const parsed = JSON.parse(result);
      expect(parsed).toHaveProperty('metadata');
      expect(parsed.metadata).toHaveProperty('formattedAt');
      expect(parsed.metadata).toHaveProperty('format', 'json');
    });
  });

  describe('formatAsFlatObject', () => {
    it('should format results as flat object', () => {
      const testResults = {
        entities: [
          { id: 'entity-1', name: 'Test', type: 'character', confidence: 0.8, position: 10 }
        ],
        scenes: [
          { 
            id: 'scene-1', 
            number: 1, 
            start: 0, 
            end: 100, 
            metadata: { 
              sceneType: 'narrative', 
              emotionalTone: 'neutral', 
              estimatedDuration: 45 
            } 
          }
        ],
        narrativeAnalysis: {
          themes: { 'test-theme': 1 },
          narrativeStructure: { keyScenes: [1] },
          themesAndMotifs: { dominantTheme: 'test-theme' }
        }
      };

      const result = outputFormatter.formatAsFlatObject(testResults);
      
      expect(result).toBeInstanceOf(Object);
      expect(result).toHaveProperty('entities');
      expect(result).toHaveProperty('scenes');
      expect(result).toHaveProperty('narrativeAnalysis');
      expect(result).toHaveProperty('metadata');
      
      // Check entities format
      expect(result.entities).toBeInstanceOf(Array);
      if (result.entities.length > 0) {
        expect(result.entities[0]).toHaveProperty('id');
        expect(result.entities[0]).toHaveProperty('name');
        expect(result.entities[0]).toHaveProperty('type');
        expect(result.entities[0]).toHaveProperty('confidence');
      }
      
      // Check scenes format
      expect(result.scenes).toBeInstanceOf(Array);
      if (result.scenes.length > 0) {
        expect(result.scenes[0]).toHaveProperty('id');
        expect(result.scenes[0]).toHaveProperty('number');
        expect(result.scenes[0]).toHaveProperty('sceneType');
        expect(result.scenes[0]).toHaveProperty('duration');
      }
    });
  });

  describe('formatForConsole', () => {
    it('should format results for console display', () => {
      const testResults = {
        entities: [
          { id: 'entity-1', name: 'Test', type: 'character' },
          { id: 'entity-2', name: 'Place', type: 'location' }
        ],
        scenes: [
          { 
            id: 'scene-1', 
            number: 1, 
            metadata: { sceneType: 'narrative', emotionalTone: 'neutral' } 
          }
        ],
        narrativeAnalysis: {
          themes: { 'adventure': 1 },
          characterDevelopment: [{ characterName: 'Test' }]
        }
      };

      const result = outputFormatter.formatForConsole(testResults);
      expect(typeof result).toBe('string');
      expect(result).toContain('ENTITIES');
      expect(result).toContain('SCENES');
      expect(result).toContain('NARRATIVE ANALYSIS');
    });
  });
});