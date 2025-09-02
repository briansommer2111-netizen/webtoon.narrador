// tests/core/text-processor.test.js
// Pruebas unitarias para el componente TextProcessor

const { TextProcessor } = require('../../src/core/text-processor');

describe('TextProcessor', () => {
  let textProcessor;

  beforeEach(() => {
    textProcessor = new TextProcessor();
  });

  describe('Initialization', () => {
    it('should create an instance of TextProcessor', () => {
      expect(textProcessor).toBeInstanceOf(TextProcessor);
    });

    it('should initialize successfully', async () => {
      await expect(textProcessor.initialize()).resolves.toBeUndefined();
      expect(textProcessor.isInitialized).toBe(true);
    });
  });

  describe('preprocess', () => {
    beforeEach(async () => {
      await textProcessor.initialize();
    });

    it('should normalize text correctly', async () => {
      const input = '  Hello\tWorld\n\n  ';
      const result = await textProcessor.preprocess(input);
      expect(result.normalizedText).toBe('Hello World');
    });

    it('should segment sentences correctly', async () => {
      const input = 'Hello world. How are you? I am fine!';
      const result = await textProcessor.preprocess(input);
      expect(result.sentences).toHaveLength(3);
      expect(result.sentences[0]).toBe('Hello world');
      expect(result.sentences[1]).toBe('How are you');
      expect(result.sentences[2]).toBe('I am fine');
    });

    it('should segment paragraphs correctly', async () => {
      const input = 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.';
      const result = await textProcessor.preprocess(input);
      expect(result.paragraphs).toHaveLength(3);
      expect(result.paragraphs[0]).toBe('First paragraph.');
      expect(result.paragraphs[1]).toBe('Second paragraph.');
      expect(result.paragraphs[2]).toBe('Third paragraph.');
    });

    it('should handle empty text', async () => {
      const input = '';
      const result = await textProcessor.preprocess(input);
      expect(result.normalizedText).toBe('');
      expect(result.sentences).toHaveLength(0);
      expect(result.paragraphs).toHaveLength(0);
    });

    it('should handle null input', async () => {
      const result = await textProcessor.preprocess(null);
      expect(result.normalizedText).toBe('');
    });

    it('should generate metadata', async () => {
      const input = 'Hello world. This is a test.';
      const result = await textProcessor.preprocess(input);
      expect(result.metadata).toBeDefined();
      expect(result.metadata.charCount).toBe(input.length);
      expect(result.metadata.wordCount).toBe(6);
      expect(result.metadata.sentenceCount).toBe(2);
      expect(result.metadata.processedAt).toBeDefined();
    });
  });

  describe('linguisticAnalysis', () => {
    beforeEach(async () => {
      await textProcessor.initialize();
    });

    it('should perform basic linguistic analysis', async () => {
      const input = 'The quick brown fox jumps over the lazy dog';
      const result = await textProcessor.linguisticAnalysis(input);
      
      expect(result).toBeDefined();
      expect(result.tokens).toBeInstanceOf(Array);
      expect(result.posTags).toBeInstanceOf(Array);
      expect(result.uniqueTokens).toBeGreaterThanOrEqual(0);
      expect(result.lexicalDiversity).toBeGreaterThanOrEqual(0);
    });

    it('should handle empty text in linguistic analysis', async () => {
      const input = '';
      const result = await textProcessor.linguisticAnalysis(input);
      
      expect(result.tokens).toHaveLength(0);
      expect(result.posTags).toHaveLength(0);
      expect(result.uniqueTokens).toBe(0);
      expect(result.lexicalDiversity).toBe(0);
    });
  });

  describe('Error Handling', () => {
    it('should throw error when preprocess is called before initialization', async () => {
      const textProcessor = new TextProcessor();
      await expect(textProcessor.preprocess('test')).rejects.toThrow('TextProcessor not initialized');
    });

    it('should throw error when linguisticAnalysis is called before initialization', async () => {
      const textProcessor = new TextProcessor();
      await expect(textProcessor.linguisticAnalysis('test')).rejects.toThrow('TextProcessor not initialized');
    });
  });
});