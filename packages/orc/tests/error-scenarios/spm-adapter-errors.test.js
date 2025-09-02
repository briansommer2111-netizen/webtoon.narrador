// tests/error-scenarios/spm-adapter-errors.test.js
// Pruebas de escenarios de error para el adaptador SPM

const SPMAdapter = require('../../src/adapters/spm-adapter');

// Mock del módulo TSPM
jest.mock('@webtoon-narrador/tspm');

describe('SPM Adapter Error Scenarios', () => {
  let spmAdapter;
  let mockTspmModule;

  beforeEach(() => {
    // Crear mock del módulo TSPM
    mockTspmModule = {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isModuleInitialized: jest.fn().mockReturnValue(true),
      createElement: jest.fn(),
      getElement: jest.fn(),
      updateElement: jest.fn(),
      deleteElement: jest.fn(),
      findElements: jest.fn(),
      getSceneData: jest.fn(),
      getCharacterData: jest.fn(),
      storeMediaFile: jest.fn(),
      getStorageConfig: jest.fn(),
      getProjectContext: jest.fn(),
      validateAndSync: jest.fn(),
      getSceneImages: jest.fn(),
      getSceneAudio: jest.fn(),
      getSceneVideos: jest.fn(),
      storeVideo: jest.fn(),
      createVersion: jest.fn(),
      getVersionHistory: jest.fn(),
      restoreVersion: jest.fn()
    };

    spmAdapter = new SPMAdapter({ tspmModule: mockTspmModule });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization Errors', () => {
    test('debería manejar errores durante la inicialización del módulo TSPM', async () => {
      const failingTspmModule = { ...mockTspmModule };
      failingTspmModule.initialize = jest.fn()
        .mockRejectedValue(new Error('TSPM initialization failed'));

      const failingAdapter = new SPMAdapter({ tspmModule: failingTspmModule });

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Failed to initialize SPM adapter: TSPM initialization failed');
    });

    test('debería manejar errores de configuración inválida', async () => {
      const invalidAdapter = new SPMAdapter(null);

      await expect(invalidAdapter.initialize())
        .rejects.toThrow('Invalid configuration for SPM adapter');
    });
  });

  describe('Project Creation Errors', () => {
    test('debería manejar errores de datos de proyecto inválidos', async () => {
      await expect(spmAdapter.createProject(null))
        .rejects.toThrow('Invalid project data');

      await expect(spmAdapter.createProject({}))
        .rejects.toThrow('Project name is required');
    });

    test('debería manejar errores durante la creación de proyecto en TSPM', async () => {
      mockTspmModule.createElement = jest.fn()
        .mockRejectedValue(new Error('TSPM create element failed'));

      const projectData = {
        name: 'Test Project',
        description: 'Test description'
      };

      await expect(spmAdapter.createProject(projectData))
        .rejects.toThrow('Failed to create project in SPM: TSPM create element failed');
    });

    test('debería manejar errores de proyecto duplicado', async () => {
      mockTspmModule.createElement = jest.fn()
        .mockRejectedValue(new Error('duplicate key value violates unique constraint'));

      const projectData = {
        name: 'Test Project',
        description: 'Test description'
      };

      await expect(spmAdapter.createProject(projectData))
        .rejects.toThrow('Project already exists: duplicate key value violates unique constraint');
    });
  });

  describe('Project Retrieval Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await expect(spmAdapter.getProject('invalid-id'))
        .rejects.toThrow('Invalid project ID');

      await expect(spmAdapter.getProject(''))
        .rejects.toThrow('Project ID is required');
    });

    test('debería manejar errores cuando el proyecto no se encuentra', async () => {
      mockTspmModule.getElement = jest.fn()
        .mockResolvedValue(null); // Proyecto no encontrado

      await expect(spmAdapter.getProject(projectId))
        .rejects.toThrow(`Project ${projectId} not found`);
    });

    test('debería manejar errores durante la obtención de proyecto de TSPM', async () => {
      mockTspmModule.getElement = jest.fn()
        .mockRejectedValue(new Error('TSPM get element failed'));

      await expect(spmAdapter.getProject(projectId))
        .rejects.toThrow('Failed to get project from SPM: TSPM get element failed');
    });
  });

  describe('Text Content Saving Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const textContent = {
      content: 'María caminaba por el bosque.',
      entities: [{ id: 'e1', name: 'María', type: 'character' }],
      scenes: [{ id: 's1', content: 'Scene content', number: 1 }]
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await expect(spmAdapter.saveTextContent('invalid-id', textContent))
        .rejects.toThrow('Invalid project ID');

      await expect(spmAdapter.saveTextContent('', textContent))
        .rejects.toThrow('Project ID is required');
    });

    test('debería manejar errores de contenido de texto inválido', async () => {
      await expect(spmAdapter.saveTextContent(projectId, null))
        .rejects.toThrow('Invalid text content');

      await expect(spmAdapter.saveTextContent(projectId, {}))
        .rejects.toThrow('Text content is required');
    });

    test('debería manejar errores durante el guardado de contenido en TSPM', async () => {
      // Configurar contenido existente para que se llame a updateElement
      mockTspmModule.findElements = jest.fn().mockResolvedValue([
        { id: 'existing-content-id', projectId, type: 'textContent' }
      ]);
      
      mockTspmModule.updateElement = jest.fn()
        .mockRejectedValue(new Error('TSPM update element failed'));

      await expect(spmAdapter.saveTextContent(projectId, textContent))
        .rejects.toThrow('Failed to save text content in SPM: TSPM update element failed');
    });
  });

  describe('Generated Content Saving Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const generatedContent = {
      mediaAssets: [
        { id: 'm1', type: 'image', path: '/generated/image1.jpg' },
        { id: 'm2', type: 'audio', path: '/generated/audio1.mp3' }
      ]
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await expect(spmAdapter.saveGeneratedContent('invalid-id', generatedContent))
        .rejects.toThrow('Invalid project ID');

      await expect(spmAdapter.saveGeneratedContent('', generatedContent))
        .rejects.toThrow('Project ID is required');
    });

    test('debería manejar errores de contenido generado inválido', async () => {
      await expect(spmAdapter.saveGeneratedContent(projectId, null))
        .rejects.toThrow('Invalid generated content');

      await expect(spmAdapter.saveGeneratedContent(projectId, {}))
        .rejects.toThrow('Generated content is required');
    });

    test('debería manejar errores durante el guardado de contenido generado en TSPM', async () => {
      // Configurar contenido existente para que se llame a updateElement
      mockTspmModule.findElements = jest.fn().mockResolvedValue([
        { id: 'existing-content-id', projectId, type: 'generatedContent' }
      ]);
      
      mockTspmModule.updateElement = jest.fn()
        .mockRejectedValue(new Error('TSPM update element failed'));

      await expect(spmAdapter.saveGeneratedContent(projectId, generatedContent))
        .rejects.toThrow('Failed to save generated content in SPM: TSPM update element failed');
    });
  });

  describe('Video Content Saving Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const videoContent = {
      chapterVideos: [
        { id: 'c1', path: '/assembled/chapter1.mp4', duration: 120 }
      ]
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await expect(spmAdapter.saveVideoContent('invalid-id', videoContent))
        .rejects.toThrow('Invalid project ID');

      await expect(spmAdapter.saveVideoContent('', videoContent))
        .rejects.toThrow('Project ID is required');
    });

    test('debería manejar errores de contenido de video inválido', async () => {
      await expect(spmAdapter.saveVideoContent(projectId, null))
        .rejects.toThrow('Invalid video content');

      await expect(spmAdapter.saveVideoContent(projectId, {}))
        .rejects.toThrow('Video content is required');
    });

    test('debería manejar errores durante el guardado de contenido de video en TSPM', async () => {
      // Configurar contenido existente para que se llame a updateElement
      mockTspmModule.findElements = jest.fn().mockResolvedValue([
        { id: 'existing-content-id', projectId, type: 'videoContent' }
      ]);
      
      mockTspmModule.updateElement = jest.fn()
        .mockRejectedValue(new Error('TSPM update element failed'));

      await expect(spmAdapter.saveVideoContent(projectId, videoContent))
        .rejects.toThrow('Failed to save video content in SPM: TSPM update element failed');
    });
  });

  describe('Edited Content Saving Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const editedContent = {
      editType: 'video',
      edited: true,
      outputPath: '/edited/final-chapter1.mp4'
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await expect(spmAdapter.saveEditedContent('invalid-id', editedContent))
        .rejects.toThrow('Invalid project ID');

      await expect(spmAdapter.saveEditedContent('', editedContent))
        .rejects.toThrow('Project ID is required');
    });

    test('debería manejar errores de contenido editado inválido', async () => {
      await expect(spmAdapter.saveEditedContent(projectId, null))
        .rejects.toThrow('Invalid edited content');

      await expect(spmAdapter.saveEditedContent(projectId, {}))
        .rejects.toThrow('Edited content is required');
    });

    test('debería manejar errores durante el guardado de contenido editado en TSPM', async () => {
      // Configurar contenido existente para que se llame a updateElement
      mockTspmModule.findElements = jest.fn().mockResolvedValue([
        { id: 'existing-content-id', projectId, type: 'editedContent' }
      ]);
      
      mockTspmModule.updateElement = jest.fn()
        .mockRejectedValue(new Error('TSPM update element failed'));

      await expect(spmAdapter.saveEditedContent(projectId, editedContent))
        .rejects.toThrow('Failed to save edited content in SPM: TSPM update element failed');
    });
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre del módulo TSPM', async () => {
      // Inicializar el adaptador primero
      await spmAdapter.initialize();
      
      mockTspmModule.close = jest.fn()
        .mockRejectedValue(new Error('TSPM close failed'));

      await expect(spmAdapter.close())
        .rejects.toThrow('Failed to close SPM adapter: TSPM close failed');
    });

    test('debería manejar errores cuando se intenta cerrar sin inicializar', async () => {
      const uninitializedAdapter = new SPMAdapter({ tspmModule: mockTspmModule });
      
      await expect(uninitializedAdapter.close())
        .rejects.toThrow('SPM adapter is not initialized');
    });
  });

  describe('Utility Method Errors', () => {
    test('debería manejar errores en métodos de utilidad', async () => {
      // Probar varios métodos de utilidad con errores
      mockTspmModule.getSceneData = jest.fn()
        .mockRejectedValue(new Error('Scene data retrieval failed'));

      await expect(spmAdapter.getSceneData('scene-123'))
        .rejects.toThrow('Failed to get scene data: Scene data retrieval failed');

      mockTspmModule.getCharacterData = jest.fn()
        .mockRejectedValue(new Error('Character data retrieval failed'));

      await expect(spmAdapter.getCharacterData('character-123'))
        .rejects.toThrow('Failed to get character data: Character data retrieval failed');

      mockTspmModule.getProjectContext = jest.fn()
        .mockRejectedValue(new Error('Project context retrieval failed'));

      await expect(spmAdapter.getProjectContext('project-123'))
        .rejects.toThrow('Failed to get project context: Project context retrieval failed');
    });
  });
});