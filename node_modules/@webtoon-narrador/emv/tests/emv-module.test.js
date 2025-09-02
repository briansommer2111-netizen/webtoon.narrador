// tests/emv-module.test.js
// Tests for the main EmVModule class

const { EmVModule } = require('../src/index');

// Mock the services to avoid actual initialization
jest.mock('../src/services/spm-adapter');
jest.mock('../src/services/ffmpeg-processor');
jest.mock('../src/services/image-enhancer');
jest.mock('../src/core/video-assembler');

const SPMAdapter = require('../src/services/spm-adapter');
const FFmpegProcessor = require('../src/services/ffmpeg-processor');
const ImageEnhancer = require('../src/services/image-enhancer');
const VideoAssembler = require('../src/core/video-assembler');

describe('EmVModule', () => {
  let emvModule;
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create EmVModule instance
    emvModule = new EmVModule();
  });
  
  test('should create EmVModule instance', () => {
    expect(emvModule).toBeInstanceOf(EmVModule);
    expect(emvModule.spmAdapter).toBeNull();
    expect(emvModule.ffmpegProcessor).toBeNull();
    expect(emvModule.imageEnhancer).toBeNull();
    expect(emvModule.videoAssembler).toBeNull();
  });
  
  test('should initialize all components correctly', async () => {
    // Mock the initialize methods to resolve
    SPMAdapter.mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue()
      };
    });
    
    FFmpegProcessor.mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue()
      };
    });
    
    ImageEnhancer.mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue(),
        isReady: jest.fn().mockReturnValue(true)
      };
    });
    
    VideoAssembler.mockImplementation(() => {
      return {};
    });
    
    // Initialize the module
    await emvModule.initialize({
      enableImageEnhancement: true
    });
    
    // Verify that all components were created
    expect(emvModule.spmAdapter).toBeDefined();
    expect(emvModule.ffmpegProcessor).toBeDefined();
    expect(emvModule.imageEnhancer).toBeDefined();
    expect(emvModule.videoAssembler).toBeDefined();
    
    // Verify that initialize methods were called
    expect(emvModule.spmAdapter.initialize).toHaveBeenCalled();
    expect(emvModule.ffmpegProcessor.initialize).toHaveBeenCalled();
    expect(emvModule.imageEnhancer.initialize).toHaveBeenCalled();
  });
  
  test('should close all components correctly', async () => {
    // First initialize the module
    SPMAdapter.mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue()
      };
    });
    
    FFmpegProcessor.mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue()
      };
    });
    
    ImageEnhancer.mockImplementation(() => {
      return {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue(),
        isReady: jest.fn().mockReturnValue(true)
      };
    });
    
    VideoAssembler.mockImplementation(() => {
      return {};
    });
    
    await emvModule.initialize({
      enableImageEnhancement: true
    });
    
    // Now test closing
    await emvModule.close();
    
    // Verify that close methods were called
    expect(emvModule.spmAdapter.close).toHaveBeenCalled();
    expect(emvModule.ffmpegProcessor.close).toHaveBeenCalled();
    expect(emvModule.imageEnhancer.close).toHaveBeenCalled();
  });
  
  test('should expose all service getters', async () => {
    // Initialize with mocks
    SPMAdapter.mockImplementation(() => ({ initialize: jest.fn().mockResolvedValue() }));
    FFmpegProcessor.mockImplementation(() => ({ initialize: jest.fn().mockResolvedValue() }));
    ImageEnhancer.mockImplementation(() => ({ 
      initialize: jest.fn().mockResolvedValue(),
      isReady: jest.fn().mockReturnValue(true)
    });
    VideoAssembler.mockImplementation(() => ({}));
    
    await emvModule.initialize();
    
    // Check that all getters exist and return the correct types
    expect(typeof emvModule.getVideoAssembler).toBe('function');
    expect(typeof emvModule.getSPMAdapter).toBe('function');
    expect(typeof emvModule.getFFmpegProcessor).toBe('function');
    expect(typeof emvModule.getImageEnhancer).toBe('function');
    
    // After initialization, these should return objects (our mocks)
    expect(emvModule.getVideoAssembler()).toBeDefined();
    expect(emvModule.getSPMAdapter()).toBeDefined();
    expect(emvModule.getFFmpegProcessor()).toBeDefined();
    expect(emvModule.getImageEnhancer()).toBeDefined();
  });
  
  test('should have all processing methods', () => {
    // Check that all processing methods exist
    expect(typeof emvModule.processScene).toBe('function');
    expect(typeof emvModule.createChapterVideo).toBe('function');
    expect(typeof emvModule.enhanceImage).toBe('function');
    expect(typeof emvModule.convertImagesToVideo).toBe('function');
    expect(typeof emvModule.concatenateVideos).toBe('function');
  });
});