// tests/integration/module-interactions.test.js
// Pruebas de integración para verificar las interacciones entre módulos

const { OrCModule } = require('../../src/index');
const ModuleCoordinator = require('../../src/core/module-coordinator');

// Mock de los adaptadores para simular interacciones reales
jest.mock('../../src/adapters/tspm-adapter');
jest.mock('../../src/adapters/spm-adapter');
jest.mock('../../src/adapters/reyg-adapter');
jest.mock('../../src/adapters/gcm-adapter');
jest.mock('../../src/adapters/emv-adapter');
jest.mock('../../src/adapters/recm-adapter');

describe('Module Interactions Integration', () => {
  let orcModule;
  let moduleCoordinator;
  
  // Crear mocks de adaptadores
  const mockAdapters = {
    tspmAdapter: {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isInitialized: jest.fn().mockReturnValue(true)
    },
    spmModuleAdapter: {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isInitialized: jest.fn().mockReturnValue(true),
      createProject: jest.fn(),
      getProject: jest.fn(),
      saveTextContent: jest.fn().mockResolvedValue({ saved: true }),
      saveGeneratedContent: jest.fn().mockResolvedValue({ saved: true }),
      saveVideoContent: jest.fn().mockResolvedValue({ saved: true }),
      saveEditedContent: jest.fn().mockResolvedValue({ saved: true })
    },
    reygAdapter: {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isInitialized: jest.fn().mockReturnValue(true),
      processText: jest.fn()
    },
    gcmAdapter: {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isInitialized: jest.fn().mockReturnValue(true),
      generateContent: jest.fn()
    },
    emvAdapter: {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isInitialized: jest.fn().mockReturnValue(true),
      createChapterVideos: jest.fn()
    },
    recmAdapter: {
      initialize: jest.fn().mockResolvedValue(),
      close: jest.fn().mockResolvedValue(),
      isInitialized: jest.fn().mockReturnValue(true),
      editVideo: jest.fn(),
      editAudio: jest.fn(),
      editImage: jest.fn(),
      editMetadata: jest.fn()
    }
  };
  
  beforeEach(() => {
    orcModule = new OrCModule();
    moduleCoordinator = new ModuleCoordinator(mockAdapters);
  });
  
  afterEach(async () => {
    if (orcModule) {
      await orcModule.close();
    }
    jest.clearAllMocks();
  });
  
  describe('Project Creation Flow', () => {
    test('debería coordinar correctamente la creación de proyectos entre ORC y SPM', async () => {
      // Configurar mocks
      const mockProjectData = {
        name: 'Test Project',
        description: 'A test project for integration'
      };
      
      const mockCreatedProject = {
        id: '123e4567-e89b-12d3-a456-426614174000', // UUID válido
        ...mockProjectData,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'created',
        progress: 0
      };
      
      // Configurar el mock del adaptador SPM
      mockAdapters.spmModuleAdapter.createProject.mockResolvedValue(mockCreatedProject);
      
      // Inicializar el coordinador
      await moduleCoordinator.initialize();
      
      // Ejecutar la operación
      const result = await moduleCoordinator.createProject(mockProjectData);
      
      // Verificar interacción
      expect(result).toEqual(mockCreatedProject);
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenCalledWith(mockProjectData);
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('Text Processing Flow', () => {
    test('debería coordinar correctamente el procesamiento de texto entre REyG y SPM', async () => {
      // Configurar mocks
      const projectId = '123e4567-e89b-12d3-a456-426614174000'; // UUID válido
      const textContent = 'María caminaba por el bosque.';
      
      const mockProcessedText = {
        projectId,
        content: textContent,
        entities: [
          { id: 'e1', name: 'María', type: 'character' }
        ],
        scenes: [
          { id: 's1', content: textContent, number: 1 }
        ],
        processed: true
      };
      
      // Registrar proyecto activo
      moduleCoordinator.activeProjects.set(projectId, {
        id: projectId,
        name: 'Test Project',
        status: 'created',
        progress: 0,
        createdAt: new Date().toISOString(),
        workflow: {
          textProcessing: false,
          contentGeneration: false,
          videoAssembly: false,
          contentEditing: false
        }
      });
      
      // Configurar los mocks
      mockAdapters.reygAdapter.processText.mockResolvedValue(mockProcessedText);
      
      // Inicializar el coordinador
      await moduleCoordinator.initialize();
      
      // Ejecutar la operación
      const result = await moduleCoordinator.processText(projectId, textContent);
      
      // Verificar interacciones
      expect(result).toEqual(mockProcessedText);
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledWith(projectId, textContent);
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('Content Generation Flow', () => {
    test('debería coordinar correctamente la generación de contenido entre GCM y SPM', async () => {
      // Configurar mocks
      const projectId = '123e4567-e89b-12d3-a456-426614174000'; // UUID válido
      
      const mockGeneratedContent = {
        projectId,
        mediaAssets: [
          { id: 'm1', type: 'image', path: '/generated/image1.jpg' },
          { id: 'm2', type: 'audio', path: '/generated/audio1.mp3' }
        ],
        generated: true
      };
      
      const mockSpmProject = {
        id: projectId,
        content: {
          scenes: [
            { id: 's1', content: 'Scene content' }
          ]
        }
      };
      
      // Registrar proyecto activo
      moduleCoordinator.activeProjects.set(projectId, {
        id: projectId,
        name: 'Test Project',
        status: 'processed',
        progress: 25,
        createdAt: new Date().toISOString(),
        workflow: {
          textProcessing: true,
          contentGeneration: false,
          videoAssembly: false,
          contentEditing: false
        }
      });
      
      // Configurar los mocks
      mockAdapters.gcmAdapter.generateContent.mockResolvedValue(mockGeneratedContent);
      mockAdapters.spmModuleAdapter.getProject.mockResolvedValue(mockSpmProject);
      
      // Inicializar el coordinador
      await moduleCoordinator.initialize();
      
      // Ejecutar la operación
      const result = await moduleCoordinator.generateContent(projectId);
      
      // Verificar interacciones
      expect(result).toEqual(mockGeneratedContent);
      expect(mockAdapters.gcmAdapter.generateContent).toHaveBeenCalledWith(mockSpmProject.content.scenes);
      expect(mockAdapters.gcmAdapter.generateContent).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('Video Assembly Flow', () => {
    test('debería coordinar correctamente el ensamblaje de video entre EMV y SPM', async () => {
      // Configurar mocks
      const projectId = '123e4567-e89b-12d3-a456-426614174000'; // UUID válido
      
      const mockAssembledVideo = {
        projectId,
        chapterVideos: [
          { id: 'c1', path: '/assembled/chapter1.mp4', duration: 120 }
        ],
        assembled: true
      };
      
      // Registrar proyecto activo
      moduleCoordinator.activeProjects.set(projectId, {
        id: projectId,
        name: 'Test Project',
        status: 'generated',
        progress: 50,
        createdAt: new Date().toISOString(),
        workflow: {
          textProcessing: true,
          contentGeneration: true,
          videoAssembly: false,
          contentEditing: false
        }
      });
      
      // Configurar los mocks
      mockAdapters.emvAdapter.createChapterVideos.mockResolvedValue(mockAssembledVideo);
      
      // Inicializar el coordinador
      await moduleCoordinator.initialize();
      
      // Ejecutar la operación
      const result = await moduleCoordinator.assembleVideo(projectId);
      
      // Verificar interacciones
      expect(result).toEqual(mockAssembledVideo);
      expect(mockAdapters.emvAdapter.createChapterVideos).toHaveBeenCalledWith(projectId);
      expect(mockAdapters.emvAdapter.createChapterVideos).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('Content Editing Flow', () => {
    test('debería coordinar correctamente la edición de contenido entre RECM y SPM', async () => {
      // Configurar mocks
      const projectId = '123e4567-e89b-12d3-a456-426614174000'; // UUID válido
      const editData = {
        type: 'video',
        videoId: '123e4567-e89b-12d3-a456-426614174001', // UUID válido
        startTime: 10,
        endTime: 30
      };
      
      const mockEditedContent = {
        projectId,
        editType: 'video',
        edited: true,
        outputPath: '/edited/video-edited.mp4'
      };
      
      // Registrar proyecto activo
      moduleCoordinator.activeProjects.set(projectId, {
        id: projectId,
        name: 'Test Project',
        status: 'assembled',
        progress: 75,
        createdAt: new Date().toISOString(),
        workflow: {
          textProcessing: true,
          contentGeneration: true,
          videoAssembly: true,
          contentEditing: false
        }
      });
      
      // Configurar los mocks
      mockAdapters.recmAdapter.editVideo.mockResolvedValue(mockEditedContent);
      
      // Inicializar el coordinador
      await moduleCoordinator.initialize();
      
      // Ejecutar la operación
      const result = await moduleCoordinator.editContent(projectId, editData);
      
      // Verificar interacciones
      expect(result).toEqual(mockEditedContent);
      expect(mockAdapters.recmAdapter.editVideo).toHaveBeenCalledWith(projectId, editData);
      expect(mockAdapters.recmAdapter.editVideo).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('Cross-Module Error Handling', () => {
    test('debería manejar errores correctamente entre módulos', async () => {
      // Configurar mocks que lanzan errores
      const projectId = '123e4567-e89b-12d3-a456-426614174000'; // UUID válido
      const errorMessage = 'Network error in REyG module';
      
      // Registrar proyecto activo
      moduleCoordinator.activeProjects.set(projectId, {
        id: projectId,
        name: 'Test Project',
        status: 'created',
        progress: 0,
        createdAt: new Date().toISOString(),
        workflow: {
          textProcessing: false,
          contentGeneration: false,
          videoAssembly: false,
          contentEditing: false
        }
      });
      
      // Configurar los mocks
      mockAdapters.reygAdapter.processText.mockRejectedValue(new Error(errorMessage));
      
      // Inicializar el coordinador
      await moduleCoordinator.initialize();
      
      // Ejecutar la operación y verificar que el error se maneja correctamente
      await expect(moduleCoordinator.processText(projectId, 'test content'))
        .rejects.toThrow(errorMessage);
      
      // Verificar que REyG fue llamado
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledWith(projectId, 'test content');
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledTimes(1);
    });
  });
});