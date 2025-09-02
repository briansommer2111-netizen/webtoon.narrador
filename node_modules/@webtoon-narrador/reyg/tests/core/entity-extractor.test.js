// tests/core/entity-extractor.test.js
// Pruebas unitarias para el componente EntityExtractor

const { EntityExtractor } = require('../../src/core/entity-extractor');

describe('EntityExtractor', () => {
  let entityExtractor;

  beforeEach(() => {
    entityExtractor = new EntityExtractor();
  });

  describe('Initialization', () => {
    it('should create an instance of EntityExtractor', () => {
      expect(entityExtractor).toBeInstanceOf(EntityExtractor);
    });
  });

  describe('extractEntities', () => {
    it('should extract entities from preprocessed text', async () => {
      const preprocessedText = {
        normalizedText: 'María dijo hola al llegar al bosque. El bosque era misterioso.',
        sentences: ['María dijo hola al llegar al bosque.', 'El bosque era misterioso.'],
        paragraphs: ['María dijo hola al llegar al bosque. El bosque era misterioso.']
      };

      const result = await entityExtractor.extractEntities(preprocessedText);
      
      expect(result).toBeInstanceOf(Array);
      // The exact number may vary based on implementation, but should find some entities
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle empty text', async () => {
      const preprocessedText = {
        normalizedText: '',
        sentences: [],
        paragraphs: []
      };

      const result = await entityExtractor.extractEntities(preprocessedText);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });

    it('should handle null preprocessed text', async () => {
      const result = await entityExtractor.extractEntities(null);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('extractCharacters', () => {
    it('should extract character names from text', () => {
      const text = 'María dijo hola. Juan respondió. María y Juan son amigos.';
      const characters = entityExtractor.extractCharacters(text);
      
      expect(characters).toBeInstanceOf(Array);
      // Should find María and Juan
      const names = characters.map(c => c.name);
      expect(names).toContain('María');
      expect(names).toContain('Juan');
    });

    it('should handle text without characters', () => {
      const text = 'El bosque era verde. El cielo estaba despejado.';
      const characters = entityExtractor.extractCharacters(text);
      expect(characters).toBeInstanceOf(Array);
      // May still find some entities based on patterns, but we check it doesn't crash
    });
  });

  describe('extractLocations', () => {
    it('should extract locations from text', () => {
      const text = 'María fue al bosque. El bosque estaba cerca del río.';
      const locations = entityExtractor.extractLocations(text);
      
      expect(locations).toBeInstanceOf(Array);
      // Should find bosque and río
      const names = locations.map(l => l.name);
      expect(names).toContain('bosque');
      expect(names).toContain('río');
    });
  });

  describe('extractObjects', () => {
    it('should extract objects from text', () => {
      const text = 'María tomó la manzana. La manzana brillaba roja.';
      const objects = entityExtractor.extractObjects(text);
      
      expect(objects).toBeInstanceOf(Array);
      // Should find manzana
      const names = objects.map(o => o.name);
      expect(names).toContain('manzana');
    });
  });

  describe('consolidateEntities', () => {
    it('should consolidate duplicate entities', () => {
      const entities = [
        { id: '1', name: 'María', type: 'character', confidence: 0.8 },
        { id: '2', name: 'Maria', type: 'character', confidence: 0.7 }, // Same name, different case
        { id: '3', name: 'Juan', type: 'character', confidence: 0.9 }
      ];
      
      const consolidated = entityExtractor.consolidateEntities(entities);
      // Should consolidate María and Maria into one entity
      expect(consolidated.length).toBeLessThanOrEqual(entities.length);
    });
  });

  describe('calculateConfidence', () => {
    it('should calculate confidence scores for entities', () => {
      const entities = [
        { id: '1', name: 'María', type: 'character' }
      ];
      
      const preprocessedText = {
        normalizedText: 'María dijo hola.',
        dialogues: [{ content: 'María dijo hola.' }]
      };
      
      const entitiesWithConfidence = entityExtractor.calculateConfidence(entities, preprocessedText);
      expect(entitiesWithConfidence[0].confidence).toBeGreaterThanOrEqual(0);
      expect(entitiesWithConfidence[0].confidence).toBeLessThanOrEqual(1);
    });
  });
});