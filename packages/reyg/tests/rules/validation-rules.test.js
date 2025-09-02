// tests/rules/validation-rules.test.js
// Pruebas unitarias para el componente ValidationRules

const { ValidationRules } = require('../../src/rules/validation-rules');

describe('ValidationRules', () => {
  let validationRules;

  beforeEach(() => {
    validationRules = new ValidationRules();
  });

  describe('Initialization', () => {
    it('should create an instance of ValidationRules', () => {
      expect(validationRules).toBeInstanceOf(ValidationRules);
    });
  });

  describe('validateEntity', () => {
    it('should validate a valid entity', () => {
      const entity = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Character',
        type: 'character'
      };

      const result = validationRules.validateEntity(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.score).toBe(1);
    });

    it('should invalidate entity with missing required fields', () => {
      const entity = {
        name: 'Test Character'
        // Missing id and type
      };

      const result = validationRules.validateEntity(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(2); // id and type are required
    });

    it('should validate entity with invalid ID format', () => {
      const entity = {
        id: 'invalid-id',
        name: 'Test Character',
        type: 'character'
      };

      const result = validationRules.validateEntity(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true); // Still valid but with warning
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0]).toContain('ID');
    });

    it('should invalidate entity with empty name', () => {
      const entity = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: '',
        type: 'character'
      };

      const result = validationRules.validateEntity(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Nombre demasiado corto');
    });

    it('should validate entity with low confidence', () => {
      const entity = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Character',
        type: 'character',
        confidence: 0.3 // Below threshold
      };

      const result = validationRules.validateEntity(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true); // Still valid but with warning
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0]).toContain('Confianza baja');
    });
  });

  describe('validateScene', () => {
    it('should validate a valid scene', () => {
      const scene = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        number: 1,
        content: 'Test scene content',
        start: 0,
        end: 100
      };

      const result = validationRules.validateScene(scene);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should invalidate scene with invalid position', () => {
      const scene = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        number: 1,
        content: 'Test scene content',
        start: 100,
        end: 50 // end < start
      };

      const result = validationRules.validateScene(scene);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Posición inválida (start debe ser menor que end)');
    });

    it('should validate scene with low quality score', () => {
      const scene = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        number: 1,
        content: 'Test scene content',
        start: 0,
        end: 100,
        metadata: {
          qualityScore: 0.3 // Below threshold
        }
      };

      const result = validationRules.validateScene(scene);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true); // Still valid but with warning
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0]).toContain('Calidad de escena baja');
    });
  });

  describe('validateNarrativeConsistency', () => {
    it('should validate narrative consistency', () => {
      const entities = [
        { id: '1', name: 'Character 1', type: 'character' },
        { id: '2', name: 'Character 2', type: 'character' }
      ];
      
      const scenes = [
        { 
          id: 's1', 
          characters: [{ id: '1' }] 
        },
        { 
          id: 's2', 
          characters: [{ id: '1' }, { id: '2' }] 
        }
      ];

      const result = validationRules.validateNarrativeConsistency(entities, scenes);
      expect(result).toBeInstanceOf(Object);
      expect(result.isConsistent).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(1);
    });
  });

  describe('validateDataIntegrity', () => {
    it('should validate data integrity', () => {
      const data = {
        entities: [
          { id: '1', name: 'Test', type: 'character' }
        ],
        scenes: [
          { id: 's1', number: 1, content: 'Test', start: 0, end: 100 }
        ]
      };

      const result = validationRules.validateDataIntegrity(data);
      expect(result).toBeInstanceOf(Object);
      expect(result.isIntegrityValid).toBe(true);
      expect(result.score).toBe(1);
    });

    it('should invalidate data with missing entities', () => {
      const data = {
        scenes: [
          { id: 's1', number: 1, content: 'Test', start: 0, end: 100 }
        ]
      };

      const result = validationRules.validateDataIntegrity(data);
      expect(result).toBeInstanceOf(Object);
      expect(result.isIntegrityValid).toBe(false);
      expect(result.issues).toContain('Estructura de entidades inválida');
    });
  });

  describe('validateSPMCompatibility', () => {
    it('should validate SPM compatibility', () => {
      const results = {
        entities: [
          { id: '1', name: 'Test', type: 'character' }
        ],
        scenes: [
          { id: 's1', number: 1, content: 'Test' }
        ],
        narrativeAnalysis: {
          themes: ['test']
        }
      };

      const result = validationRules.validateSPMCompatibility(results);
      expect(result).toBeInstanceOf(Object);
      expect(result.isCompatible).toBe(true);
      expect(result.recommendations).toBeInstanceOf(Array);
    });

    it('should identify missing required properties', () => {
      const results = {
        entities: [] // Missing scenes and narrativeAnalysis
      };

      const result = validationRules.validateSPMCompatibility(results);
      expect(result).toBeInstanceOf(Object);
      expect(result.isCompatible).toBe(false);
      expect(result.issues).toHaveLength(2);
    });
  });
});