// tests/utils/text-helpers.test.js
// Pruebas unitarias para las utilidades TextHelpers

const { TextHelpers } = require('../../src/utils/text-helpers');

describe('TextHelpers', () => {
  describe('normalizeText', () => {
    it('should normalize text by trimming and standardizing whitespace', () => {
      const input = '  Hello\tWorld\n\n  ';
      const result = TextHelpers.normalizeText(input);
      expect(result).toBe('Hello World');
    });

    it('should handle empty string', () => {
      const result = TextHelpers.normalizeText('');
      expect(result).toBe('');
    });

    it('should handle null input', () => {
      const result = TextHelpers.normalizeText(null);
      expect(result).toBe('');
    });
  });

  describe('segmentSentences', () => {
    it('should segment text into sentences', () => {
      const input = 'Hello world. How are you? I am fine!';
      const result = TextHelpers.segmentSentences(input);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(3);
      expect(result[0]).toBe('Hello world');
      expect(result[1]).toBe('How are you');
      expect(result[2]).toBe('I am fine');
    });

    it('should handle empty string', () => {
      const result = TextHelpers.segmentSentences('');
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('segmentParagraphs', () => {
    it('should segment text into paragraphs', () => {
      const input = 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.';
      const result = TextHelpers.segmentParagraphs(input);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(3);
      expect(result[0]).toBe('First paragraph.');
      expect(result[1]).toBe('Second paragraph.');
      expect(result[2]).toBe('Third paragraph.');
    });

    it('should handle single paragraph', () => {
      const input = 'Single paragraph.';
      const result = TextHelpers.segmentParagraphs(input);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(1);
      expect(result[0]).toBe('Single paragraph.');
    });
  });

  describe('extractUniqueWords', () => {
    it('should extract unique words from text', () => {
      const input = 'the quick brown fox jumps over the lazy dog';
      const result = TextHelpers.extractUniqueWords(input);
      expect(result).toBeInstanceOf(Array);
      expect(result).toContain('the');
      expect(result).toContain('quick');
      expect(result).toContain('brown');
      // Should not have duplicates
      const theCount = result.filter(word => word === 'the').length;
      expect(theCount).toBe(1);
    });

    it('should handle empty string', () => {
      const result = TextHelpers.extractUniqueWords('');
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('countWordFrequency', () => {
    it('should count word frequency', () => {
      const input = 'the quick brown fox the brown fox';
      const result = TextHelpers.countWordFrequency(input);
      expect(result).toBeInstanceOf(Object);
      expect(result['the']).toBe(2);
      expect(result['brown']).toBe(2);
      expect(result['fox']).toBe(2);
      expect(result['quick']).toBe(1);
    });

    it('should handle empty string', () => {
      const result = TextHelpers.countWordFrequency('');
      expect(result).toBeInstanceOf(Object);
      expect(Object.keys(result)).toHaveLength(0);
    });
  });

  describe('findProperNames', () => {
    it('should find proper names in text', () => {
      const input = 'María went to Paris with Juan and they met Professor Smith.';
      const result = TextHelpers.findProperNames(input);
      expect(result).toBeInstanceOf(Array);
      expect(result).toContain('María');
      expect(result).toContain('Paris');
      expect(result).toContain('Juan');
      expect(result).toContain('Professor');
      expect(result).toContain('Smith');
    });

    it('should handle text without proper names', () => {
      const input = 'the quick brown fox jumps over the lazy dog';
      const result = TextHelpers.findProperNames(input);
      expect(result).toBeInstanceOf(Array);
      // Should not include common words
      expect(result).not.toContain('the');
      expect(result).not.toContain('quick');
    });
  });

  describe('getTextLength', () => {
    it('should calculate text length in different units', () => {
      const input = 'Hello world. How are you?';
      const result = TextHelpers.getTextLength(input);
      expect(result).toBeInstanceOf(Object);
      expect(result.characters).toBe(26);
      expect(result.words).toBe(6);
      expect(result.sentences).toBe(2);
      expect(result.paragraphs).toBe(1);
    });

    it('should handle empty string', () => {
      const result = TextHelpers.getTextLength('');
      expect(result).toBeInstanceOf(Object);
      expect(result.characters).toBe(0);
      expect(result.words).toBe(0);
      expect(result.sentences).toBe(0);
      expect(result.paragraphs).toBe(0);
    });
  });

  describe('extractWithContext', () => {
    it('should extract text with context around position', () => {
      const input = 'This is a long text with many words for testing purposes.';
      const position = 20;
      const result = TextHelpers.extractWithContext(input, position, 10);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
      // Should contain text around position 20
      expect(input).toContain(result);
    });

    it('should handle invalid position', () => {
      const input = 'Test text';
      const result = TextHelpers.extractWithContext(input, 100);
      expect(result).toBe('');
    });
  });

  describe('chunkText', () => {
    it('should divide text into chunks', () => {
      const input = 'This is a long text that should be divided into chunks of specified size.';
      const result = TextHelpers.chunkText(input, 20);
      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBeGreaterThan(1);
      // Each chunk should be <= 20 characters
      result.forEach(chunk => {
        expect(chunk.length).toBeLessThanOrEqual(20);
      });
    });

    it('should handle chunk size larger than text', () => {
      const input = 'Short text';
      const result = TextHelpers.chunkText(input, 100);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(1);
      expect(result[0]).toBe('Short text');
    });
  });

  describe('cleanText', () => {
    it('should clean text according to options', () => {
      const input = 'Hello, 123 World! How are you?';
      const result = TextHelpers.cleanText(input, { 
        removeNumbers: true, 
        removePunctuation: true 
      });
      expect(result).toBe('Hello World How are you');
    });

    it('should handle empty options', () => {
      const input = 'Hello, World!';
      const result = TextHelpers.cleanText(input);
      expect(result).toBe('Hello, World!');
    });
  });

  describe('detectLanguage', () => {
    it('should detect language (simplified)', () => {
      const input = 'the quick brown fox jumps';
      const result = TextHelpers.detectLanguage(input);
      expect(typeof result).toBe('string');
      // Should be 'en' or 'unknown'
      expect(['en', 'unknown']).toContain(result);
    });
  });

  describe('calculateSimilarity', () => {
    it('should calculate similarity between texts', () => {
      const text1 = 'the quick brown fox';
      const text2 = 'the quick brown dog';
      const result = TextHelpers.calculateSimilarity(text1, text2);
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(1);
    });

    it('should handle identical texts', () => {
      const text1 = 'identical text';
      const text2 = 'identical text';
      const result = TextHelpers.calculateSimilarity(text1, text2);
      expect(result).toBe(1);
    });

    it('should handle completely different texts', () => {
      const text1 = 'abc def';
      const text2 = 'xyz uvw';
      const result = TextHelpers.calculateSimilarity(text1, text2);
      expect(result).toBe(0);
    });
  });
});