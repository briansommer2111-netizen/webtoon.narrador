// tests/gcm-module.test.js
// Pruebas unitarias para el módulo GCM

const { GCMModule } = require('../src');

describe('GCM Module', () => {
  let gcm;
  
  beforeEach(() => {
    gcm = new GCMModule();
  });
  
  afterEach(async () => {
    if (gcm) {
      await gcm.close();
    }
  });
  
  test('should create GCM instance', () => {
    expect(gcm).toBeInstanceOf(GCMModule);
    expect(gcm.getSPMAdapter()).toBeNull();
    expect(gcm.getDriveService()).toBeNull();
    expect(gcm.getPromptGenerator()).toBeNull();
    expect(gcm.getFileManager()).toBeNull();
  });
  
  test('should initialize GCM module', async () => {
    await gcm.initialize({
      enableDriveIntegration: false
    });
    
    expect(gcm.getSPMAdapter()).toBeDefined();
    expect(gcm.getContentManager()).toBeDefined();
    expect(gcm.getPromptGenerator()).toBeDefined();
    expect(gcm.getFileManager()).toBeDefined();
  });
  
  test('should generate prompts', async () => {
    await gcm.initialize({
      enableDriveIntegration: false
    });
    
    // Mock de datos de escena
    const mockSceneData = {
      id: 'test-scene-001',
      description: 'Test scene description',
      characters: [
        {
          id: 'test-character-001',
          name: 'Test Character',
          description: 'A test character'
        }
      ]
    };
    
    // Espiar el método getSceneData del SPMAdapter
    const spmAdapter = gcm.getSPMAdapter();
    jest.spyOn(spmAdapter, 'getSceneData').mockResolvedValue(mockSceneData);
    
    const prompts = await gcm.generatePrompts('test-scene-001', 'tts');
    
    expect(prompts).toHaveProperty('type', 'tts');
    expect(prompts).toHaveProperty('scene_id', 'test-scene-001');
    expect(prompts).toHaveProperty('narration');
    expect(prompts).toHaveProperty('dialogues');
  });
  
  test('should process manual upload', async () => {
    await gcm.initialize({
      enableDriveIntegration: false
    });
    
    // Mock de datos
    const mockSceneData = {
      id: 'test-scene-001',
      project_id: 'test-project-001',
      description: 'Test scene description',
      characters: [
        {
          id: 'test-character-001',
          name: 'Test Character'
        }
      ]
    };
    
    const mockCharacterData = {
      id: 'test-character-001',
      name: 'Test Character',
      description: 'A test character'
    };
    
    // Espiar métodos del SPMAdapter
    const spmAdapter = gcm.getSPMAdapter();
    jest.spyOn(spmAdapter, 'getSceneData').mockResolvedValue(mockSceneData);
    jest.spyOn(spmAdapter, 'getCharacterData').mockResolvedValue(mockCharacterData);
    jest.spyOn(spmAdapter, 'storeMediaFile').mockResolvedValue({
      file_id: 'test-file-001',
      file_path: '/test/path/file.mp3',
      file_name: 'test_file.mp3',
      file_size: 1024
    });
    
    // Crear buffer de prueba
    const fileBuffer = Buffer.from('test audio content', 'utf-8');
    
    const result = await gcm.processManualUpload(
      fileBuffer,
      'test-scene-001',
      'tts',
      {
        originalName: 'test.mp3',
        mimeType: 'audio/mpeg',
        description: 'Test audio file'
      }
    );
    
    expect(result).toHaveProperty('success', true);
    expect(result).toHaveProperty('file_info');
    expect(result).toHaveProperty('categorization');
    expect(result.file_info).toHaveProperty('file_id', 'test-file-001');
  });
  
  test('should send automatic request', async () => {
    await gcm.initialize({
      enableDriveIntegration: false
    });
    
    // Mock de datos de escena
    const mockSceneData = {
      id: 'test-scene-001',
      project_id: 'test-project-001',
      description: 'Test scene description',
      characters: [
        {
          id: 'test-character-001',
          name: 'Test Character'
        }
      ]
    };
    
    // Espiar métodos del SPMAdapter
    const spmAdapter = gcm.getSPMAdapter();
    jest.spyOn(spmAdapter, 'getSceneData').mockResolvedValue(mockSceneData);
    
    const result = await gcm.sendAutomaticRequest('test-scene-001', 'image');
    
    expect(result).toHaveProperty('request_id');
    expect(result).toHaveProperty('request');
    expect(result.request).toHaveProperty('type', 'image');
    expect(result.request).toHaveProperty('scene_id', 'test-scene-001');
  });
});