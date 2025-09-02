// tests/spm-adapter.test.js
// Tests for the SPMAdapter service

const { SPMAdapter } = require('../src/services/spm-adapter');
const path = require('path');

describe('SPMAdapter', () => {
  let spmAdapter;
  
  beforeEach(() => {
    // Create SPMAdapter instance
    spmAdapter = new SPMAdapter();
  });
  
  test('should create SPMAdapter instance', () => {
    expect(spmAdapter).toBeInstanceOf(SPMAdapter);
    expect(spmAdapter.config).toBeDefined();
  });
  
  test('should initialize correctly', async () => {
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await spmAdapter.initialize();
    
    // Verify initialization
    expect(consoleSpy).toHaveBeenCalledWith('Conectando con SPM...');
    expect(consoleSpy).toHaveBeenCalledWith('Conexión con SPM establecida');
    
    consoleSpy.mockRestore();
  });
  
  test('should close correctly', async () => {
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await spmAdapter.close();
    
    // Verify closing
    expect(consoleSpy).toHaveBeenCalledWith('Conexión con SPM cerrada');
    
    consoleSpy.mockRestore();
  });
  
  test('should get scene data', async () => {
    const sceneId = 'test-scene-001';
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const sceneData = await spmAdapter.getSceneData(sceneId);
    
    // Verify the returned data structure
    expect(sceneData).toBeDefined();
    expect(sceneData).toHaveProperty('id', sceneId);
    expect(sceneData).toHaveProperty('title');
    expect(sceneData).toHaveProperty('description');
    expect(sceneData).toHaveProperty('duration');
    expect(sceneData).toHaveProperty('characters');
    expect(sceneData).toHaveProperty('chapter_id');
    expect(sceneData).toHaveProperty('project_id');
    expect(sceneData).toHaveProperty('metadata');
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith(`Obteniendo datos de escena ${sceneId} desde SPM`);
    
    consoleSpy.mockRestore();
  });
  
  test('should get scene images', async () => {
    const sceneId = 'test-scene-001';
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const images = await spmAdapter.getSceneImages(sceneId);
    
    // Verify the returned data
    expect(Array.isArray(images)).toBe(true);
    expect(images.length).toBeGreaterThan(0);
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith(`Obteniendo imágenes de escena ${sceneId} desde SPM`);
    
    consoleSpy.mockRestore();
  });
  
  test('should get scene audio', async () => {
    const sceneId = 'test-scene-001';
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const audioPath = await spmAdapter.getSceneAudio(sceneId);
    
    // Verify the returned data
    expect(typeof audioPath).toBe('string');
    expect(audioPath.length).toBeGreaterThan(0);
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith(`Obteniendo audio de escena ${sceneId} desde SPM`);
    
    consoleSpy.mockRestore();
  });
  
  test('should get scene videos', async () => {
    const sceneIds = ['scene-001', 'scene-002'];
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const videos = await spmAdapter.getSceneVideos(sceneIds);
    
    // Verify the returned data
    expect(Array.isArray(videos)).toBe(true);
    expect(videos.length).toBe(2);
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith(`Obteniendo videos de escenas ${sceneIds.join(', ')} desde SPM`);
    
    consoleSpy.mockRestore();
  });
  
  test('should store video', async () => {
    const videoData = {
      scene_id: 'test-scene-001',
      chapter_id: 'chapter-01'
    };
    const videoPath = '/path/to/video.mp4';
    
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const result = await spmAdapter.storeVideo(videoData, videoPath);
    
    // Verify the returned data structure
    expect(result).toBeDefined();
    expect(result).toHaveProperty('video_id');
    expect(result).toHaveProperty('video_path', videoPath);
    expect(result).toHaveProperty('stored_at');
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith('Almacenando video en SPM');
    
    consoleSpy.mockRestore();
  });
  
  test('should get storage config', async () => {
    // Mock console.log to avoid output during tests
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    const config = await spmAdapter.getStorageConfig();
    
    // Verify the returned data structure
    expect(config).toBeDefined();
    expect(config).toHaveProperty('baseMediaPath');
    expect(config).toHaveProperty('projectsPath');
    expect(config).toHaveProperty('temporaryPath');
    
    // Verify all paths are strings
    expect(typeof config.baseMediaPath).toBe('string');
    expect(typeof config.projectsPath).toBe('string');
    expect(typeof config.temporaryPath).toBe('string');
    
    // Verify console output
    expect(consoleSpy).toHaveBeenCalledWith('Obteniendo configuración de almacenamiento de SPM');
    
    consoleSpy.mockRestore();
  });
});