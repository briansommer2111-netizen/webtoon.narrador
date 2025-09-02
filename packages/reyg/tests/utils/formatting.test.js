// tests/utils/formatting.test.js
// Pruebas unitarias para las utilidades FormattingUtils

const { FormattingUtils } = require('../../src/utils/formatting');

describe('FormattingUtils', () => {
  describe('toJsonString', () => {
    it('should convert object to formatted JSON string', () => {
      const obj = { name: 'Test', value: 42 };
      const result = FormattingUtils.toJsonString(obj);
      expect(typeof result).toBe('string');
      expect(result).toContain('"name": "Test"');
      expect(result).toContain('"value": 42');
      
      // Should be valid JSON
      expect(() => JSON.parse(result)).not.toThrow();
    });

    it('should handle null input', () => {
      const result = FormattingUtils.toJsonString(null);
      expect(result).toBe('null');
    });

    it('should handle custom indentation', () => {
      const obj = { a: 1, b: 2 };
      const result = FormattingUtils.toJsonString(obj, 4);
      // Should have 4-space indentation
      expect(result).toContain('    "a"');
    });
  });

  describe('deepClone', () => {
    it('should clone primitive values', () => {
      expect(FormattingUtils.deepClone(42)).toBe(42);
      expect(FormattingUtils.deepClone('test')).toBe('test');
      expect(FormattingUtils.deepClone(true)).toBe(true);
      expect(FormattingUtils.deepClone(null)).toBe(null);
      expect(FormattingUtils.deepClone(undefined)).toBe(undefined);
    });

    it('should clone objects deeply', () => {
      const obj = {
        name: 'Test',
        nested: {
          value: 42,
          array: [1, 2, { deep: 'value' }]
        }
      };
      const cloned = FormattingUtils.deepClone(obj);
      
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj); // Different reference
      expect(cloned.nested).not.toBe(obj.nested); // Different nested reference
      expect(cloned.nested.array).not.toBe(obj.nested.array); // Different array reference
    });

    it('should clone arrays', () => {
      const arr = [1, 2, { nested: 'value' }, [3, 4]];
      const cloned = FormattingUtils.deepClone(arr);
      
      expect(cloned).toEqual(arr);
      expect(cloned).not.toBe(arr); // Different reference
      expect(cloned[2]).not.toBe(arr[2]); // Different object reference
      expect(cloned[3]).not.toBe(arr[3]); // Different array reference
    });

    it('should handle Date objects', () => {
      const date = new Date('2023-01-01T00:00:00Z');
      const cloned = FormattingUtils.deepClone(date);
      
      expect(cloned).toEqual(date);
      expect(cloned).toBeInstanceOf(Date);
      expect(cloned).not.toBe(date); // Different reference
    });
  });

  describe('deepMerge', () => {
    it('should merge objects deeply', () => {
      const target = {
        a: 1,
        b: {
          c: 2,
          d: [1, 2]
        }
      };
      
      const source = {
        b: {
          c: 3,
          e: 4
        },
        f: 5
      };
      
      const merged = FormattingUtils.deepMerge(target, source);
      
      expect(merged).toEqual({
        a: 1,
        b: {
          c: 3,
          d: [1, 2],
          e: 4
        },
        f: 5
      });
      
      // Should not modify original objects
      expect(target.b.c).toBe(2);
      expect(source.b.d).toBeUndefined();
    });

    it('should handle empty objects', () => {
      const result = FormattingUtils.deepMerge({}, { a: 1 });
      expect(result).toEqual({ a: 1 });
    });
  });

  describe('isObject', () => {
    it('should identify objects correctly', () => {
      expect(FormattingUtils.isObject({})).toBe(true);
      expect(FormattingUtils.isObject([])).toBe(false);
      expect(FormattingUtils.isObject(null)).toBe(false);
      expect(FormattingUtils.isObject(undefined)).toBe(false);
      expect(FormattingUtils.isObject('string')).toBe(false);
      expect(FormattingUtils.isObject(42)).toBe(false);
    });
  });

  describe('formatBytes', () => {
    it('should format bytes to human readable format', () => {
      expect(FormattingUtils.formatBytes(0)).toBe('0 Bytes');
      expect(FormattingUtils.formatBytes(1023)).toBe('1023 Bytes');
      expect(FormattingUtils.formatBytes(1024)).toBe('1 KB');
      expect(FormattingUtils.formatBytes(1048576)).toBe('1 MB');
      expect(FormattingUtils.formatBytes(1073741824)).toBe('1 GB');
    });
  });

  describe('generateSlug', () => {
    it('should generate slug from string', () => {
      expect(FormattingUtils.generateSlug('Hello World')).toBe('hello-world');
      expect(FormattingUtils.generateSlug('Test String with Spaces')).toBe('test-string-with-spaces');
      expect(FormattingUtils.generateSlug('Special!@#$%Characters')).toBe('specialcharacters');
      expect(FormattingUtils.generateSlug('')).toBe('');
      expect(FormattingUtils.generateSlug(null)).toBe('');
    });
  });

  describe('toISODateString', () => {
    it('should convert date to ISO string without milliseconds', () => {
      const date = new Date('2023-01-01T12:34:56.789Z');
      const result = FormattingUtils.toISODateString(date);
      expect(result).toBe('2023-01-01T12:34:56Z');
    });

    it('should handle invalid date', () => {
      const result = FormattingUtils.toISODateString(null);
      // Should return current date in ISO format
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    });
  });

  describe('dateDiffInDays', () => {
    it('should calculate difference in days between dates', () => {
      const date1 = new Date('2023-01-01');
      const date2 = new Date('2023-01-05');
      const result = FormattingUtils.dateDiffInDays(date1, date2);
      expect(result).toBe(4);
    });

    it('should handle negative difference', () => {
      const date1 = new Date('2023-01-05');
      const date2 = new Date('2023-01-01');
      const result = FormattingUtils.dateDiffInDays(date1, date2);
      expect(result).toBe(-4);
    });

    it('should handle same dates', () => {
      const date = new Date('2023-01-01');
      const result = FormattingUtils.dateDiffInDays(date, date);
      expect(result).toBe(0);
    });
  });

  describe('formatPercentage', () => {
    it('should format number as percentage', () => {
      expect(FormattingUtils.formatPercentage(0.5)).toBe('50.00%');
      expect(FormattingUtils.formatPercentage(0.123456, 3)).toBe('12.346%');
      expect(FormattingUtils.formatPercentage(1)).toBe('100.00%');
      expect(FormattingUtils.formatPercentage(0)).toBe('0.00%');
    });

    it('should handle invalid input', () => {
      expect(FormattingUtils.formatPercentage(null)).toBe('0%');
      expect(FormattingUtils.formatPercentage(NaN)).toBe('0%');
      expect(FormattingUtils.formatPercentage('invalid')).toBe('0%');
    });
  });

  describe('truncateString', () => {
    it('should truncate string to specified length', () => {
      expect(FormattingUtils.truncateString('This is a long string', 10)).toBe('This is...');
      expect(FormattingUtils.truncateString('Short', 10)).toBe('Short');
      expect(FormattingUtils.truncateString('Exact length', 12)).toBe('Exact length');
    });

    it('should handle custom suffix', () => {
      expect(FormattingUtils.truncateString('This is a long string', 10, '***')).toBe('This is***');
    });

    it('should handle empty string', () => {
      expect(FormattingUtils.truncateString('', 10)).toBe('');
      expect(FormattingUtils.truncateString(null, 10)).toBe('');
    });
  });

  describe('capitalizeFirst', () => {
    it('should capitalize first letter of string', () => {
      expect(FormattingUtils.capitalizeFirst('hello')).toBe('Hello');
      expect(FormattingUtils.capitalizeFirst('WORLD')).toBe('World');
      expect(FormattingUtils.capitalizeFirst('')).toBe('');
      expect(FormattingUtils.capitalizeFirst(null)).toBe('');
    });
  });

  describe('formatList', () => {
    it('should format array as readable list', () => {
      expect(FormattingUtils.formatList(['a'])).toBe('a');
      expect(FormattingUtils.formatList(['a', 'b'])).toBe('a and b');
      expect(FormattingUtils.formatList(['a', 'b', 'c'])).toBe('a, b and c');
      expect(FormattingUtils.formatList(['a', 'b', 'c', 'd'])).toBe('a, b, c and d');
    });

    it('should handle empty array', () => {
      expect(FormattingUtils.formatList([])).toBe('');
    });

    it('should handle custom separators', () => {
      expect(FormattingUtils.formatList(['a', 'b', 'c'], '; ', ' or ')).toBe('a; b or c');
    });
  });

  describe('formatForConsole', () => {
    it('should format values for console display', () => {
      expect(FormattingUtils.formatForConsole('test')).toBe('"test"');
      expect(FormattingUtils.formatForConsole(42)).toBe('42');
      expect(FormattingUtils.formatForConsole(true)).toBe('true');
      expect(FormattingUtils.formatForConsole(null)).toBe('null');
      expect(FormattingUtils.formatForConsole(undefined)).toBe('undefined');
    });

    it('should format arrays', () => {
      const result = FormattingUtils.formatForConsole([1, 2, 3]);
      expect(result).toBe('[1, 2, 3]');
    });

    it('should format objects', () => {
      const result = FormattingUtils.formatForConsole({ a: 1, b: 'test' });
      expect(result).toContain('a: 1');
      expect(result).toContain('b: "test"');
    });

    it('should handle nested structures with depth limit', () => {
      const nested = { a: { b: { c: 'deep' } } };
      const result = FormattingUtils.formatForConsole(nested, 2);
      expect(result).toContain('[Object]');
    });
  });
});