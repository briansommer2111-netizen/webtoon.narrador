// tests/error-scenarios/module-coordinator-errors.test.js
// Pruebas de escenarios de error para el coordinador de módulos

const ModuleCoordinator = require('../../src/core/module-coordinator');

// Mock de los adaptadores para simular interacciones reales
jest.mock('../../src/adapters/tspm-adapter');
jest.mock('../../src/adapters/spm-adapter');
jest.mock('../../src/adapters/reyg-adapter');
jest.mock('../../src/adapters/gcm-adapter');
jest.mock('../../src/adapters/emv-adapter');
jest.mock('../../src/adapters/recm-adapter');

describe('Module Coordinator Error Scenarios', () => {
  let mockAdapters;

  beforeEach(() => {
    // Crear mocks de adaptadores limpios para cada test
    mockAdapters = {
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
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization Errors', () => {
    test('debería lanzar error si no se proporcionan adaptadores', () => {
      expect(() => new ModuleCoordinator(null))
        .toThrow('Se requieren adaptadores para inicializar el coordinador de módulos');
    });

    test('debería lanzar error si falta algún adaptador requerido', () => {
      const incompleteAdapters = { ...mockAdapters };
      delete incompleteAdapters.reygAdapter;

      expect(() => new ModuleCoordinator(incompleteAdapters))
        .toThrow('Adapter reygAdapter es requerido pero no fue proporcionado');
    });

    test('debería manejar errores durante la inicialización', async () => {
      // Crear un mock de adaptador que lance un error cuando se verifique isInitialized
      const failingAdapters = { ...mockAdapters };
      failingAdapters.spmModuleAdapter.isInitialized = jest.fn().mockImplementation(() => {
        throw new Error('SPM initialization failed');
      });

      const moduleCoordinator = new ModuleCoordinator(failingAdapters);
      
      await expect(moduleCoordinator.initialize())
        .rejects.toThrow('Fallo en inicialización del coordinador: SPM initialization failed');
    });
  });

  describe('Project Creation Errors', () => {
    test('debería manejar errores de validación en datos de proyecto', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Datos de proyecto inválidos
      const invalidProjectData = {
        name: '', // Nombre vacío
        description: 'Test description'
      };

      await expect(moduleCoordinator.createProject(invalidProjectData))
        .rejects.toThrow('Nombre de proyecto inválido: debe tener entre 1 y 100 caracteres');
    });

    test('debería manejar errores de nombre de proyecto demasiado largo', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Nombre de proyecto demasiado largo
      const invalidProjectData = {
        name: 'A'.repeat(150), // Más de 100 caracteres
        description: 'Test description'
      };

      await expect(moduleCoordinator.createProject(invalidProjectData))
        .rejects.toThrow('Nombre de proyecto inválido: debe tener entre 1 y 100 caracteres');
    });

    test('debería manejar errores al crear proyecto en SPM', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Configurar el mock para que falle
      mockAdapters.spmModuleAdapter.createProject = jest.fn()
        .mockImplementation(() => {
          throw new Error('Database connection failed');
        });

      const projectData = {
        name: 'Test Project',
        description: 'Test description'
      };

      await expect(moduleCoordinator.createProject(projectData))
        .rejects.toThrow('Error de conexión al crear proyecto: Operación falló después de 3 intentos: Database connection failed');
    }, 10000);

    test('debería manejar errores de proyecto duplicado', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Configurar el mock para que falle con error de duplicado
      mockAdapters.spmModuleAdapter.createProject = jest.fn()
        .mockImplementation(() => {
          throw new Error('duplicate key value violates unique constraint');
        });

      const projectData = {
        name: 'Test Project',
        description: 'Test description'
      };

      await expect(moduleCoordinator.createProject(projectData))
        .rejects.toThrow('Proyecto con nombre "Test Project" ya existe: Operación falló después de 3 intentos: duplicate key value violates unique constraint');
    }, 10000);
  });

  describe('Text Processing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const textContent = 'María caminaba por el bosque.';

    beforeEach(() => {
      // Registrar proyecto activo
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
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
    });

    test('debería manejar errores de ID de proyecto inválido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      await expect(moduleCoordinator.processText('invalid-uuid', textContent))
        .rejects.toThrow('ID de proyecto inválido: se requiere un UUID válido');
    });

    test('debería manejar errores de contenido de texto vacío', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      await expect(moduleCoordinator.processText(projectId, ''))
        .rejects.toThrow('Contenido de texto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de texto demasiado largo', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const longText = 'A'.repeat(1000001); // Más de 1MB

      await expect(moduleCoordinator.processText(projectId, longText))
        .rejects.toThrow('Contenido de texto demasiado largo: máximo 1,000,000 caracteres permitidos');
    });

    test('debería manejar errores de proyecto no encontrado', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const nonExistentProjectId = '123e4567-e89b-12d3-a456-426614174001';

      await expect(moduleCoordinator.processText(nonExistentProjectId, textContent))
        .rejects.toThrow(`Proyecto ${nonExistentProjectId} no encontrado`);
    });

    test('debería manejar errores durante el procesamiento de texto', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock para que falle
      mockAdapters.reygAdapter.processText = jest.fn()
        .mockImplementation(() => {
          throw new Error('REyG processing failed');
        });

      await expect(moduleCoordinator.processText(projectId, textContent))
        .rejects.toThrow('Error durante el procesamiento de texto: Operación falló después de 3 intentos: REyG processing failed');
    });

    test('debería manejar errores de inicialización de REyG', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock para que falle con error de inicialización
      mockAdapters.reygAdapter.processText = jest.fn()
        .mockImplementation(() => {
          throw new Error('REyG module not initialized properly');
        });

      await expect(moduleCoordinator.processText(projectId, textContent))
        .rejects.toThrow('Fallo al procesar texto: Operación falló después de 3 intentos: REyG module not initialized properly');
    });
  });

  describe('Content Generation Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    beforeEach(() => {
      // Registrar proyecto activo
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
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
    });

    test('debería manejar errores de ID de proyecto inválido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      await expect(moduleCoordinator.generateContent(''))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de proyecto no encontrado', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const nonExistentProjectId = '123e4567-e89b-12d3-a456-426614174001';

      await expect(moduleCoordinator.generateContent(nonExistentProjectId))
        .rejects.toThrow(`Proyecto ${nonExistentProjectId} no encontrado`);
    });

    test('debería manejar errores al obtener proyecto de SPM', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock para que falle
      mockAdapters.spmModuleAdapter.getProject = jest.fn()
        .mockImplementation(() => {
          throw new Error('SPM get project failed');
        });

      await expect(moduleCoordinator.generateContent(projectId))
        .rejects.toThrow('Fallo al generar contenido: Operación falló después de 3 intentos: SPM get project failed');
    }, 10000);

    test('debería manejar errores de escenas no encontradas', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock para que devuelva un proyecto sin escenas
      mockAdapters.spmModuleAdapter.getProject = jest.fn()
        .mockResolvedValue({
          id: projectId,
          content: {
            scenes: null // Sin escenas
          }
        });

      await expect(moduleCoordinator.generateContent(projectId))
        .rejects.toThrow('No se encontraron escenas en el proyecto para generar contenido');
    });

    test('debería manejar errores durante la generación de contenido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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
      mockAdapters.spmModuleAdapter.getProject = jest.fn()
        .mockResolvedValue({
          id: projectId,
          content: {
            scenes: [{ id: 's1', content: 'Scene content' }]
          }
        });

      // Configurar el mock de GCM para que falle
      mockAdapters.gcmAdapter.generateContent = jest.fn()
        .mockImplementation(() => {
          throw new Error('GCM generation failed');
        });

      await expect(moduleCoordinator.generateContent(projectId))
        .rejects.toThrow('Error durante la generación de contenido: Operación falló después de 3 intentos: GCM generation failed');
    }, 10000);
  });

  describe('Video Assembly Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    beforeEach(() => {
      // Registrar proyecto activo
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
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
    });

    test('debería manejar errores de ID de proyecto inválido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      await expect(moduleCoordinator.assembleVideo(''))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de proyecto no encontrado', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const nonExistentProjectId = '123e4567-e89b-12d3-a456-426614174001';

      await expect(moduleCoordinator.assembleVideo(nonExistentProjectId))
        .rejects.toThrow(`Proyecto ${nonExistentProjectId} no encontrado`);
    });

    test('debería manejar errores durante el ensamblaje de video', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock de EmV para que falle
      mockAdapters.emvAdapter.createChapterVideos = jest.fn()
        .mockImplementation(() => {
          throw new Error('EmV assembly failed');
        });

      await expect(moduleCoordinator.assembleVideo(projectId))
        .rejects.toThrow('Error durante el ensamblaje de video: Operación falló después de 3 intentos: EmV assembly failed');
    }, 10000);

    test('debería manejar errores de inicialización de EmV', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock para que falle con error de inicialización
      mockAdapters.emvAdapter.createChapterVideos = jest.fn()
        .mockImplementation(() => {
          throw new Error('EmV module not initialized properly');
        });

      await expect(moduleCoordinator.assembleVideo(projectId))
        .rejects.toThrow('Fallo al ensamblar video: Operación falló después de 3 intentos: EmV module not initialized properly');
    }, 10000);

    test('debería manejar errores de FFmpeg', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      // Configurar el mock para que falle con error de FFmpeg
      mockAdapters.emvAdapter.createChapterVideos = jest.fn()
        .mockImplementation(() => {
          throw new Error('ffmpeg error: Invalid input');
        });

      await expect(moduleCoordinator.assembleVideo(projectId))
        .rejects.toThrow('Error en FFmpeg durante ensamblaje: Operación falló después de 3 intentos: ffmpeg error: Invalid input');
    }, 10000);
  });

  describe('Content Editing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    beforeEach(() => {
      // Registrar proyecto activo
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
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
    });

    test('debería manejar errores de ID de proyecto inválido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const editData = {
        type: 'video',
        videoId: '123e4567-e89b-12d3-a456-426614174001',
        startTime: 10,
        endTime: 30
      };

      await expect(moduleCoordinator.editContent('invalid-uuid', editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere un UUID válido');
    });

    test('debería manejar errores de datos de edición inválidos', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      await expect(moduleCoordinator.editContent(projectId, null))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');
    });

    test('debería manejar errores de tipo de edición inválido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const editData = {
        type: '', // Tipo vacío
        videoId: '123e4567-e89b-12d3-a456-426614174001',
        startTime: 10,
        endTime: 30
      };

      await expect(moduleCoordinator.editContent(projectId, editData))
        .rejects.toThrow('Tipo de edición inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de validación específica para edición de video', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const editData = {
        type: 'video',
        videoId: 'invalid-uuid', // UUID inválido
        startTime: 10,
        endTime: 30
      };

      await expect(moduleCoordinator.editContent(projectId, editData))
        .rejects.toThrow('Datos de edición inválidos: Invalid video ID');
    });

    test('debería manejar errores de validación específica para edición de audio', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const editData = {
        type: 'audio',
        audioId: '123e4567-e89b-12d3-a456-426614174001',
        startTime: 30, // startTime >= endTime
        endTime: 10
      };

      await expect(moduleCoordinator.editContent(projectId, editData))
        .rejects.toThrow('Datos de edición inválidos: Start time must be less than end time');
    });

    test('debería manejar errores de validación específica para edición de imagen', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const editData = {
        type: 'image',
        imageId: '123e4567-e89b-12d3-a456-426614174001',
        width: -100, // Ancho negativo
        height: 200
      };

      await expect(moduleCoordinator.editContent(projectId, editData))
        .rejects.toThrow('Datos de edición inválidos: Invalid width');
    });

    test('debería manejar errores de tipo de edición no soportado', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const editData = {
        type: 'unsupported-type',
        someData: 'test'
      };

      await expect(moduleCoordinator.editContent(projectId, editData))
        .rejects.toThrow('Datos de edición inválidos: Unsupported edit type: unsupported-type');
    });

    test('debería manejar errores de proyecto no encontrado', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      const nonExistentProjectId = '123e4567-e89b-12d3-a456-426614174001';
      const editData = {
        type: 'video',
        videoId: '123e4567-e89b-12d3-a456-426614174001',
        startTime: 10,
        endTime: 30
      };

      await expect(moduleCoordinator.editContent(nonExistentProjectId, editData))
        .rejects.toThrow(`Proyecto ${nonExistentProjectId} no encontrado`);
    });

    test('debería manejar errores durante la edición de contenido', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar proyecto activo para este test específico
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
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

      const editData = {
        type: 'video',
        videoId: '123e4567-e89b-12d3-a456-426614174001',
        startTime: 10,
        endTime: 30
      };

      // Configurar el mock de RECM para que falle
      mockAdapters.recmAdapter.editVideo = jest.fn()
        .mockImplementation(() => {
          throw new Error('RECM editing failed');
        });

      await expect(moduleCoordinator.editContent(projectId, editData))
        .rejects.toThrow('Error durante la edición de contenido: Operación falló después de 3 intentos: RECM editing failed');
    }, 10000);
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre de adaptadores', async () => {
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Configurar algunos adaptadores para que fallen al cerrar
      mockAdapters.reygAdapter.close = jest.fn()
        .mockImplementation(() => {
          throw new Error('REyG close failed');
        });
      
      mockAdapters.gcmAdapter.close = jest.fn()
        .mockImplementation(() => {
          throw new Error('GCM close failed');
        });

      // El cierre debería continuar incluso si algunos adaptadores fallan
      await expect(moduleCoordinator.close())
        .resolves.toBeUndefined();
      
      // Verificar que se intentó cerrar todos los adaptadores
      expect(mockAdapters.recmAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.emvAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.gcmAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.reygAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.spmModuleAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.tspmAdapter.close).toHaveBeenCalled();
    });
  });
});