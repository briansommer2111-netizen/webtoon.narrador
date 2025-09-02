// tests/image-enhancer.test.js
// Tests for the ImageEnhancer service

const { ImageEnhancer } = require('../src/services/image-enhancer');
const fs = require('fs-extra');

describe('ImageEnhancer', () => {
  let imageEnhancer;
  
  beforeEach(() => {
    // Create ImageEnhancer instance
    imageEnhancer = new ImageEnhancer({
      enableEnhancement: true,
      tempDir: './temp/test/enhancement'
    });
  });
  
  test('should create ImageEnhancer instance', () => {
    expect(imageEnhancer).toBeInstanceOf(ImageEnhancer);
    expect(imageEnhancer.config).toBeDefined();
    expect(imageEnhancer.config.enableEnhancement).toBe(true);
    expect(imageEnhancer.config.tempDir).toBe('./temp/test/enhancement');
    expect(imageEnhancer.isInitialized).toBe(false);
  });
  
  test('should initialize correctly', async () => {
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await imageEnhancer.initialize();
    
    // Verify initialization
    expect(imageEnhancer.isInitialized).toBe(true);
    expect(consoleSpy).toHaveBeenCalledWith('Inicializando mejorador de imágenes...');
    expect(consoleSpy).toHaveBeenCalledWith('Modelo de mejora de imágenes cargado (simulado)');
    expect(consoleSpy).toHaveBeenCalledWith('Mejorador de imágenes inicializado correctamente');
    
    consoleSpy.mockRestore();
  });
  
  test('should close correctly', async () => {
    // First initialize
    await imageEnhancer.initialize();
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await imageEnhancer.close();
    
    // Verify closing
    expect(imageEnhancer.isInitialized).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith('Cerrando mejorador de imágenes...');
    expect(consoleSpy).toHaveBeenCalledWith('Mejorador de imágenes cerrado correctamente');
    
    consoleSpy.mockRestore();
  });
  
  test('should enhance image when enabled', async () => {
    // Initialize the enhancer
    await imageEnhancer.initialize();
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // Create a mock image buffer
    const mockImageBuffer = Buffer.from('test image data');
    
    const enhancedBuffer = await imageEnhancer.enhanceImage(mockImageBuffer);
    
    // Verify the result
    expect(enhancedBuffer).toBeInstanceOf(Buffer);
    expect(enhancedBuffer.length).toBeGreaterThan(0);
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith('Mejorando imagen con IA ligera');
    
    consoleSpy.mockRestore();
  });
  
  test('should return original image when enhancement is disabled', async () => {
    // Create a new instance with enhancement disabled
    const disabledEnhancer = new ImageEnhancer({
      enableEnhancement: false
    });
    
    await disabledEnhancer.initialize();
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // Create a mock image buffer
    const mockImageBuffer = Buffer.from('test image data');
    
    const resultBuffer = await disabledEnhancer.enhanceImage(mockImageBuffer);
    
    // Should return the original buffer unchanged
    expect(resultBuffer).toBe(mockImageBuffer);
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith('Mejora de imágenes deshabilitada, retornando imagen original');
    
    consoleSpy.mockRestore();
  });
  
  test('should enhance image batch', async () => {
    // Initialize the enhancer
    await imageEnhancer.initialize();
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // Create mock image buffers
    const mockImageBuffers = [
      Buffer.from('test image data 1'),
      Buffer.from('test image data 2'),
      Buffer.from('test image data 3')
    ];
    
    const enhancedBuffers = await imageEnhancer.enhanceImageBatch(mockImageBuffers, {
      batchSize: 2
    });
    
    // Verify the result
    expect(Array.isArray(enhancedBuffers)).toBe(true);
    expect(enhancedBuffers.length).toBe(3);
    enhancedBuffers.forEach(buffer => {
      expect(buffer).toBeInstanceOf(Buffer);
      expect(buffer.length).toBeGreaterThan(0);
    });
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith('Mejorando lote de 3 imágenes');
    
    consoleSpy.mockRestore();
  });
  
  test('should save enhanced image', async () => {
    // Mock fs.writeFile
    const writeFileSpy = jest.spyOn(fs, 'writeFile').mockResolvedValue();
    
    // Create a mock enhanced image buffer
    const enhancedBuffer = Buffer.from('enhanced image data');
    const outputPath = '/path/to/enhanced/image.jpg';
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const resultPath = await imageEnhancer.saveEnhancedImage(enhancedBuffer, outputPath);
    
    // Verify the result
    expect(resultPath).toBe(outputPath);
    
    // Verify that fs.writeFile was called correctly
    expect(writeFileSpy).toHaveBeenCalledWith(outputPath, enhancedBuffer);
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith(`Guardando imagen mejorada en: ${outputPath}`);
    
    // Restore mocks
    writeFileSpy.mockRestore();
    consoleSpy.mockRestore();
  });
  
  test('should check if ready', async () => {
    // Before initialization
    expect(imageEnhancer.isReady()).toBe(false);
    
    // After initialization
    await imageEnhancer.initialize();
    expect(imageEnhancer.isReady()).toBe(true);
    
    // After closing
    await imageEnhancer.close();
    expect(imageEnhancer.isReady()).toBe(false);
  });
  
  test('should get model info', () => {
    const modelInfo = imageEnhancer.getModelInfo();
    
    // Verify the returned data structure
    expect(modelInfo).toBeDefined();
    expect(modelInfo).toHaveProperty('name');
    expect(modelInfo).toHaveProperty('version');
    expect(modelInfo).toHaveProperty('scale');
    expect(modelInfo).toHaveProperty('description');
    
    // Verify specific values
    expect(modelInfo.name).toBe('Real-ESRGAN Compact');
    expect(modelInfo.scale).toBe(2); // Default scale
  });
});