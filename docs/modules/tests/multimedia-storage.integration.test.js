// tests/multimedia-storage.integration.test.js
// Pruebas de integración para el módulo extendido de almacenamiento multimedia

const path = require('path');
const fs = require('fs-extra');
const { MultimediaStorageModule } = require('../SPM/src/modules/multimedia-storage');

describe('Multimedia Storage Module - Extended Functionality', () => {
  let multimediaStorage;
  const testBasePath = path.join(__dirname, '..', 'test-media');
  
  // Datos de prueba
  const mockFileData = {
    project_id: 'test-project-001',
    scene_id: 'scene-001',
    file_name: 'test-image.jpg',
    mime_type: 'image/jpeg',
    description: 'A test image of a character in a scene'
  };
  
  const mockFileBuffer = Buffer.from('test image content', 'utf-8');
  
  const mockSceneContext = {
    id: 'scene-001',
    chapter_id: 'chapter-001',
    title: 'Test Scene',
    description: 'A scene with character dialogue'
  };
  
  const mockCharacterData = {
    id: 'character-001',
    name: 'Test Character',
    type: 'character',
    description: 'A test character for the scene'
  };

  beforeAll(async () => {
    // Crear directorio de prueba
    await fs.ensureDir(testBasePath);
    
    // Inicializar el módulo
    multimediaStorage = new MultimediaStorageModule();
    await multimediaStorage.initialize();
  });

  afterAll(async () => {
    // Limpiar directorio de prueba
    await fs.remove(testBasePath);
    
    // Cerrar el módulo
    await multimediaStorage.close();
  });

  test('should initialize all components correctly', () => {
    expect(multimediaStorage.getFileManager()).toBeDefined();
    expect(multimediaStorage.getMetadataManager()).toBeDefined();
    expect(multimediaStorage.getStorageOrganizer()).toBeDefined();
    expect(multimediaStorage.getAssetCategorizer()).toBeDefined();
    expect(multimediaStorage.getPathStructure()).toBeDefined();
    expect(multimediaStorage.getVersionManager()).toBeDefined();
  });

  test('should categorize assets correctly', () => {
    const assetCategorizer = multimediaStorage.getAssetCategorizer();
    const categorization = assetCategorizer.categorizeAsset(mockFileData, mockSceneContext, mockCharacterData);
    
    expect(categorization).toHaveProperty('category');
    expect(categorization).toHaveProperty('subcategory');
    expect(categorization).toHaveProperty('priority');
    expect(categorization).toHaveProperty('tags');
    expect(categorization).toHaveProperty('confidence');
  });

  test('should generate intelligent paths correctly', () => {
    const assetCategorizer = multimediaStorage.getAssetCategorizer();
    const pathStructure = multimediaStorage.getPathStructure();
    
    const categorization = assetCategorizer.categorizeAsset(mockFileData, mockSceneContext, mockCharacterData);
    const intelligentPath = pathStructure.generateIntelligentPath(mockFileData, categorization, mockSceneContext, mockCharacterData);
    
    expect(intelligentPath).toContain('media');
    expect(intelligentPath).toContain('projects');
    expect(intelligentPath).toContain(mockFileData.project_id);
    expect(intelligentPath).toContain('chapters');
    expect(intelligentPath).toContain(mockSceneContext.chapter_id);
  });

  test('should save intelligent media files correctly', async () => {
    const result = await multimediaStorage.saveIntelligentMediaFile(
      mockFileData,
      mockFileBuffer,
      mockSceneContext,
      mockCharacterData
    );
    
    expect(result).toHaveProperty('file_info');
    expect(result).toHaveProperty('metadata');
    expect(result.file_info).toHaveProperty('file_path');
    expect(result.file_info).toHaveProperty('file_id');
    expect(result.file_info).toHaveProperty('categorization');
    
    // Verificar que el archivo se haya guardado
    const fileExists = await fs.pathExists(result.file_info.file_path);
    expect(fileExists).toBe(true);
  });

  test('should organize file locations with context', async () => {
    const storageOrganizer = multimediaStorage.getStorageOrganizer();
    const filePath = await storageOrganizer.organizeFileLocation(mockFileData, mockSceneContext, mockCharacterData);
    
    expect(filePath).toContain('media');
    expect(filePath).toContain('projects');
    expect(filePath).toContain(mockFileData.project_id);
  });

  test('should manage file versions', async () => {
    // Primero guardar un archivo
    const result = await multimediaStorage.saveIntelligentMediaFile(
      { ...mockFileData, file_name: 'version-test.jpg' },
      mockFileBuffer,
      mockSceneContext,
      mockCharacterData
    );
    
    // Crear una nueva versión
    const versionInfo = {
      version_number: 2,
      created_by: 'test',
      change_description: 'Test version'
    };
    
    const newFileBuffer = Buffer.from('updated image content', 'utf-8');
    const versionResult = await multimediaStorage.createFileVersion(
      result.file_info.file_id,
      newFileBuffer,
      versionInfo
    );
    
    expect(versionResult).toHaveProperty('version_id');
    expect(versionResult).toHaveProperty('version_path');
    expect(versionResult.version_number).toBe(2);
  });
});