// tests/utils/validation.test.js
// Pruebas unitarias para las utilidades ValidationUtils

const { ValidationUtils } = require('../../src/utils/validation');

describe('ValidationUtils', () => {
  describe('validateRequiredFields', () => {
    it('should validate object with all required fields', () => {
      const obj = { name: 'Test', type: 'character', id: '123' };
      const requiredFields = ['name', 'type', 'id'];
      const result = ValidationUtils.validateRequiredFields(obj, requiredFields);
      expect(result).toBe(true);
    });

    it('should invalidate object with missing required fields', () => {
      const obj = { name: 'Test', type: 'character' };
      const requiredFields = ['name', 'type', 'id'];
      const result = ValidationUtils.validateRequiredFields(obj, requiredFields);
      expect(result).toBe(false);
    });

    it('should handle empty required fields array', () => {
      const obj = { name: 'Test' };
      const requiredFields = [];
      const result = ValidationUtils.validateRequiredFields(obj, requiredFields);
      expect(result).toBe(true);
    });

    it('should handle null object', () => {
      const result = ValidationUtils.validateRequiredFields(null, ['name']);
      expect(result).toBe(false);
    });
  });

  describe('isValidUUID', () => {
    it('should validate correct UUID format', () => {
      const validUUID = '123e4567-e89b-12d3-a456-426614174000';
      const result = ValidationUtils.isValidUUID(validUUID);
      expect(result).toBe(true);
    });

    it('should invalidate incorrect UUID format', () => {
      const invalidUUID = 'invalid-uuid';
      const result = ValidationUtils.isValidUUID(invalidUUID);
      expect(result).toBe(false);
    });

    it('should handle null input', () => {
      const result = ValidationUtils.isValidUUID(null);
      expect(result).toBe(false);
    });

    it('should handle empty string', () => {
      const result = ValidationUtils.isValidUUID('');
      expect(result).toBe(false);
    });
  });

  describe('isPositiveNumber', () => {
    it('should validate positive numbers', () => {
      expect(ValidationUtils.isPositiveNumber(5)).toBe(true);
      expect(ValidationUtils.isPositiveNumber(0.1)).toBe(true);
    });

    it('should invalidate non-positive numbers', () => {
      expect(ValidationUtils.isPositiveNumber(0)).toBe(false);
      expect(ValidationUtils.isPositiveNumber(-1)).toBe(false);
      expect(ValidationUtils.isPositiveNumber(-0.1)).toBe(false);
    });

    it('should invalidate non-numeric values', () => {
      expect(ValidationUtils.isPositiveNumber('5')).toBe(false);
      expect(ValidationUtils.isPositiveNumber(null)).toBe(false);
      expect(ValidationUtils.isPositiveNumber(undefined)).toBe(false);
      expect(ValidationUtils.isPositiveNumber(NaN)).toBe(false);
    });
  });

  describe('isNonEmptyArray', () => {
    it('should validate non-empty arrays', () => {
      expect(ValidationUtils.isNonEmptyArray([1, 2, 3])).toBe(true);
      expect(ValidationUtils.isNonEmptyArray(['test'])).toBe(true);
    });

    it('should invalidate empty arrays', () => {
      expect(ValidationUtils.isNonEmptyArray([])).toBe(false);
    });

    it('should invalidate non-array values', () => {
      expect(ValidationUtils.isNonEmptyArray(null)).toBe(false);
      expect(ValidationUtils.isNonEmptyArray(undefined)).toBe(false);
      expect(ValidationUtils.isNonEmptyArray('test')).toBe(false);
      expect(ValidationUtils.isNonEmptyArray({})).toBe(false);
    });
  });

  describe('isNonEmptyString', () => {
    it('should validate non-empty strings', () => {
      expect(ValidationUtils.isNonEmptyString('test')).toBe(true);
      expect(ValidationUtils.isNonEmptyString(' ')).toBe(true);
    });

    it('should invalidate empty strings', () => {
      expect(ValidationUtils.isNonEmptyString('')).toBe(false);
    });

    it('should invalidate non-string values', () => {
      expect(ValidationUtils.isNonEmptyString(null)).toBe(false);
      expect(ValidationUtils.isNonEmptyString(undefined)).toBe(false);
      expect(ValidationUtils.isNonEmptyString(123)).toBe(false);
      expect(ValidationUtils.isNonEmptyString([])).toBe(false);
    });
  });

  describe('validateEntityStructure', () => {
    it('should validate correct entity structure', () => {
      const entity = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Character',
        type: 'character'
      };
      const result = ValidationUtils.validateEntityStructure(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should invalidate entity with missing required fields', () => {
      const entity = {
        name: 'Test Character'
        // Missing id and type
      };
      const result = ValidationUtils.validateEntityStructure(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });

    it('should validate entity with invalid UUID but still be valid', () => {
      const entity = {
        id: 'invalid-uuid',
        name: 'Test Character',
        type: 'character'
      };
      const result = ValidationUtils.validateEntityStructure(entity);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true); // Still valid but with warning
      expect(result.warnings).toHaveLength(1);
    });
  });

  describe('validateSceneStructure', () => {
    it('should validate correct scene structure', () => {
      const scene = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        number: 1,
        content: 'Test scene content',
        start: 0,
        end: 100
      };
      const result = ValidationUtils.validateSceneStructure(scene);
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
      const result = ValidationUtils.validateSceneStructure(scene);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Scene start must be less than end');
    });
  });

  describe('validateResultsStructure', () => {
    it('should validate correct results structure', () => {
      const results = {
        entities: [
          { id: '1', name: 'Test', type: 'character' }
        ],
        scenes: [
          { id: 's1', number: 1, content: 'Test', start: 0, end: 100 }
        ]
      };
      const result = ValidationUtils.validateResultsStructure(results);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should invalidate results with incorrect entities structure', () => {
      const results = {
        entities: 'not-an-array', // Should be array
        scenes: []
      };
      const result = ValidationUtils.validateResultsStructure(results);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Results entities must be an array');
    });
  });

  describe('combineValidations', () => {
    it('should combine multiple validation results', () => {
      const validations = [
        { isValid: true, errors: [], warnings: [] },
        { isValid: false, errors: ['Error 1'], warnings: ['Warning 1'] },
        { isValid: true, errors: [], warnings: ['Warning 2'] }
      ];
      const result = ValidationUtils.combineValidations(validations);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(false); // Overall invalid if any is invalid
      expect(result.errors).toHaveLength(1);
      expect(result.warnings).toHaveLength(2);
    });

    it('should handle empty validations array', () => {
      const result = ValidationUtils.combineValidations([]);
      expect(result).toBeInstanceOf(Object);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.warnings).toHaveLength(0);
    });
  });

  describe('createValidationReport', () => {
    it('should create formatted validation report', () => {
      const validation = {
        isValid: false,
        errors: ['Error 1', 'Error 2'],
        warnings: ['Warning 1']
      };
      const result = ValidationUtils.createValidationReport(validation);
      expect(typeof result).toBe('string');
      expect(result).toContain('VALIDATION REPORT');
      expect(result).toContain('FAILED');
      expect(result).toContain('Error 1');
      expect(result).toContain('Warning 1');
    });

    it('should handle invalid validation object', () => {
      const result = ValidationUtils.createValidationReport(null);
      expect(typeof result).toBe('string');
      expect(result).toBe('Invalid validation object');
    });
  });
});