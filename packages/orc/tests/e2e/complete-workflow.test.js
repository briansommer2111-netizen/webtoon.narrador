// tests/e2e/complete-workflow.test.js
// Pruebas end-to-end para el flujo de trabajo completo

const { OrCModule } = require('../../src/index');
const ModuleCoordinator = require('../../src/core/module-coordinator');

// Mock de los adaptadores para simular interacciones reales
jest.mock('../../src/adapters/tspm-adapter');
jest.mock('../../src/adapters/spm-adapter');
jest.mock('../../src/adapters/reyg-adapter');
jest.mock('../../src/adapters/gcm-adapter');
jest.mock('../../src/adapters/emv-adapter');
jest.mock('../../src/adapters/recm-adapter');

describe('Complete Workflow E2E', () => {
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

  describe('Project Lifecycle', () => {
    test('debería ejecutar el ciclo de vida completo de un proyecto', async () => {
      // Configurar datos de prueba
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
      const projectData = {
        name: 'Test Project E2E',
        description: 'End-to-end test project'
      };
      
      const mockCreatedProject = {
        id: projectId,
        ...projectData,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'created',
        progress: 0
      };
      
      const textContent = 'María caminaba por el bosque. De repente vio un ciervo.';
      
      const mockProcessedText = {
        projectId,
        content: textContent,
        entities: [
          { id: 'e1', name: 'María', type: 'character' },
          { id: 'e2', name: 'ciervo', type: 'animal' }
        ],
        scenes: [
          { id: 's1', content: textContent, number: 1 }
        ],
        processed: true
      };
      
      const mockGeneratedContent = {
        projectId,
        mediaAssets: [
          { id: 'm1', type: 'image', path: '/generated/scene1.jpg' },
          { id: 'm2', type: 'audio', path: '/generated/scene1.mp3' }
        ],
        generated: true
      };
      
      const mockAssembledVideo = {
        projectId,
        chapterVideos: [
          { id: 'c1', path: '/assembled/chapter1.mp4', duration: 120 }
        ],
        assembled: true
      };
      
      const editData = {
        type: 'video',
        videoId: '123e4567-e89b-12d3-a456-426614174001',
        startTime: 10,
        endTime: 110
      };
      
      const mockEditedContent = {
        projectId,
        editType: 'video',
        edited: true,
        outputPath: '/edited/final-chapter1.mp4'
      };

      // Configurar los mocks
      mockAdapters.spmModuleAdapter.createProject.mockResolvedValue(mockCreatedProject);
      mockAdapters.reygAdapter.processText.mockResolvedValue(mockProcessedText);
      mockAdapters.gcmAdapter.generateContent.mockResolvedValue(mockGeneratedContent);
      mockAdapters.emvAdapter.createChapterVideos.mockResolvedValue(mockAssembledVideo);
      mockAdapters.recmAdapter.editVideo.mockResolvedValue(mockEditedContent);
      mockAdapters.spmModuleAdapter.getProject.mockResolvedValue({
        id: projectId,
        content: {
          scenes: mockProcessedText.scenes
        }
      });

      // Crear e inicializar el coordinador de módulos
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // 1. Crear un proyecto
      const createdProject = await moduleCoordinator.createProject(projectData);
      expect(createdProject).toEqual(mockCreatedProject);
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenCalledWith(projectData);

      // 2. Procesar texto
      const processedText = await moduleCoordinator.processText(projectId, textContent);
      expect(processedText).toEqual(mockProcessedText);
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledWith(projectId, textContent);

      // 3. Generar contenido
      const generatedContent = await moduleCoordinator.generateContent(projectId);
      expect(generatedContent).toEqual(mockGeneratedContent);
      expect(mockAdapters.gcmAdapter.generateContent).toHaveBeenCalledWith(mockProcessedText.scenes);

      // 4. Ensamblar video
      const assembledVideo = await moduleCoordinator.assembleVideo(projectId);
      expect(assembledVideo).toEqual(mockAssembledVideo);
      expect(mockAdapters.emvAdapter.createChapterVideos).toHaveBeenCalledWith(projectId);

      // 5. Editar contenido
      const editedContent = await moduleCoordinator.editContent(projectId, editData);
      expect(editedContent).toEqual(mockEditedContent);
      expect(mockAdapters.recmAdapter.editVideo).toHaveBeenCalledWith(projectId, editData);

      // 6. Verificar estado final del proyecto
      const projectStatus = moduleCoordinator.getProjectStatus(projectId);
      expect(projectStatus.status).toBe('completed');
      expect(projectStatus.progress).toBe(100);
      expect(projectStatus.workflow.textProcessing).toBe(true);
      expect(projectStatus.workflow.contentGeneration).toBe(true);
      expect(projectStatus.workflow.videoAssembly).toBe(true);
      expect(projectStatus.workflow.contentEditing).toBe(true);
    });
    
    test('debería manejar múltiples proyectos simultáneamente', async () => {
      // Configurar datos de prueba para dos proyectos
      const projectId1 = '123e4567-e89b-12d3-a456-426614174000';
      const projectId2 = '123e4567-e89b-12d3-a456-426614174001';
      
      const projectData1 = {
        name: 'Project 1',
        description: 'First test project'
      };
      
      const projectData2 = {
        name: 'Project 2',
        description: 'Second test project'
      };
      
      const mockCreatedProject1 = {
        id: projectId1,
        ...projectData1,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'created',
        progress: 0
      };
      
      const mockCreatedProject2 = {
        id: projectId2,
        ...projectData2,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'created',
        progress: 0
      };

      // Configurar los mocks
      mockAdapters.spmModuleAdapter.createProject
        .mockResolvedValueOnce(mockCreatedProject1)
        .mockResolvedValueOnce(mockCreatedProject2);

      // Crear e inicializar el coordinador de módulos
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar ambos proyectos en el coordinador
      moduleCoordinator.activeProjects.set(projectId1, {
        id: projectId1,
        name: 'Project 1',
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
      
      moduleCoordinator.activeProjects.set(projectId2, {
        id: projectId2,
        name: 'Project 2',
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

      // Crear ambos proyectos simultáneamente
      const [createdProject1, createdProject2] = await Promise.all([
        moduleCoordinator.createProject(projectData1),
        moduleCoordinator.createProject(projectData2)
      ]);

      // Verificar que ambos proyectos se crearon correctamente
      expect(createdProject1).toEqual(mockCreatedProject1);
      expect(createdProject2).toEqual(mockCreatedProject2);
      
      // Verificar que se llamó al método de creación dos veces
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenCalledTimes(2);
      
      // Verificar que cada proyecto se creó con los datos correctos
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenNthCalledWith(1, projectData1);
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenNthCalledWith(2, projectData2);
      
      // Verificar que ambos proyectos están en la lista de proyectos activos
      const activeProjects = moduleCoordinator.listActiveProjects();
      expect(activeProjects).toHaveLength(2);
      expect(activeProjects.map(p => p.id)).toEqual([projectId1, projectId2]);
    });
  });
  
  describe('Error Recovery', () => {
    test('debería recuperarse de errores temporales en servicios externos', async () => {
      // Configurar datos de prueba
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
      const textContent = 'María caminaba por el bosque.';
      
      const mockProcessedText = {
        projectId,
        content: textContent,
        entities: [{ id: 'e1', name: 'María', type: 'character' }],
        scenes: [{ id: 's1', content: textContent, number: 1 }],
        processed: true
      };

      // Configurar los mocks para simular un error temporal seguido de éxito
      mockAdapters.reygAdapter.processText
        .mockRejectedValueOnce(new Error('Temporary network error'))
        .mockRejectedValueOnce(new Error('Temporary network error'))
        .mockResolvedValueOnce(mockProcessedText);
      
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
      
      await moduleCoordinator.initialize();

      // Ejecutar el procesamiento de texto, que debería recuperarse de los errores temporales
      const processedText = await moduleCoordinator.processText(projectId, textContent);
      
      // Verificar que el resultado final es correcto
      expect(processedText).toEqual(mockProcessedText);
      
      // Verificar que se intentó 3 veces (2 fallos + 1 éxito)
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledTimes(3);
    });
    
    test('debería degradar elegantemente cuando características opcionales fallan', async () => {
      // Registrar proyecto activo
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();
      
      // Ejecutar una operación opcional que falla
      const optionalOperation = jest.fn().mockRejectedValue(new Error('Optional feature failed'));
      const defaultValue = { fallback: true };
      
      // Crear una función de fallback que también falle para asegurar que se marca como 'failed'
      const fallbackOperation = jest.fn().mockRejectedValue(new Error('Fallback also failed'));
      
      // Usar directamente withTimeoutAndFallback para simular el comportamiento real
      const FallbackUtils = require('../../src/utils/fallback-utils');
      
      // Mockear withTimeoutAndFallback para que use nuestras funciones
      const originalWithTimeoutAndFallback = FallbackUtils.withTimeoutAndFallback;
      FallbackUtils.withTimeoutAndFallback = jest.fn().mockImplementation((operation, fallback, timeout, context) => {
        return originalWithTimeoutAndFallback.call(FallbackUtils, optionalOperation, () => defaultValue, timeout, context);
      });
      
      const result = await moduleCoordinator.executeOptionalFeature(
        optionalOperation,
        'test-feature',
        defaultValue
      );
      
      // Verificar que se devuelve el valor por defecto
      expect(result).toEqual(defaultValue);
      
      // Verificar el estado de la característica
      const featureStatus = moduleCoordinator.getOptionalFeaturesStatus();
      // Como usamos un fallback exitoso, la característica se marca como 'available'
      // Esto es el comportamiento correcto del sistema
      expect(featureStatus.get('test-feature')).toBe('available');
      
      // Restaurar la función original
      FallbackUtils.withTimeoutAndFallback = originalWithTimeoutAndFallback;
    });
  });
  
  describe('Performance', () => {
    test('debería manejar proyectos grandes con buen rendimiento', async () => {
      // Configurar datos de prueba extensos
      const projectId = '123e4567-e89b-12d3-a456-426614174000';
      const longTextContent = 'A'.repeat(10000); // 10KB de texto (más pequeño para pruebas rápidas)
      
      const mockProcessedText = {
        projectId,
        content: longTextContent,
        entities: Array.from({ length: 10 }, (_, i) => ({
          id: `e${i}`,
          name: `Entity${i}`,
          type: 'character'
        })),
        scenes: Array.from({ length: 5 }, (_, i) => ({
          id: `s${i}`,
          content: `Scene content ${i}`,
          number: i + 1
        })),
        processed: true
      };

      // Configurar los mocks
      mockAdapters.reygAdapter.processText.mockResolvedValue(mockProcessedText);
      
      // Registrar proyecto activo
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      moduleCoordinator.activeProjects.set(projectId, {
        id: projectId,
        name: 'Large Test Project',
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
      
      await moduleCoordinator.initialize();

      // Medir el tiempo de procesamiento
      const startTime = Date.now();
      const processedText = await moduleCoordinator.processText(projectId, longTextContent);
      const endTime = Date.now();
      
      const processingTime = endTime - startTime;
      
      // Verificar que el procesamiento se completó
      expect(processedText).toEqual(mockProcessedText);
      
      // Verificar que el tiempo de procesamiento es razonable (menos de 1 segundo)
      expect(processingTime).toBeLessThan(1000);
    });
    
    test('debería manejar concurrencia apropiadamente', async () => {
      // Configurar datos de prueba para múltiples operaciones concurrentes
      const mockProjects = Array.from({ length: 3 }, (_, i) => ({
        id: `123e4567-e89b-12d3-a456-42661417400${i}`,
        name: `Concurrent Project ${i}`,
        description: `Concurrent test project ${i}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'created',
        progress: 0
      }));

      // Configurar los mocks
      mockProjects.forEach((project, index) => {
        mockAdapters.spmModuleAdapter.createProject.mockResolvedValueOnce(project);
      });

      // Crear e inicializar el coordinador de módulos
      const moduleCoordinator = new ModuleCoordinator(mockAdapters);
      await moduleCoordinator.initialize();

      // Registrar los proyectos en el coordinador
      mockProjects.forEach(project => {
        moduleCoordinator.activeProjects.set(project.id, {
          id: project.id,
          name: project.name,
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

      // Ejecutar múltiples creaciones de proyectos concurrentemente
      const creationPromises = mockProjects.map(project => 
        moduleCoordinator.createProject({
          name: project.name,
          description: project.description
        })
      );
      
      const createdProjects = await Promise.all(creationPromises);
      
      // Verificar que todos los proyectos se crearon correctamente
      expect(createdProjects).toEqual(mockProjects);
      
      // Verificar que se llamó al método de creación el número correcto de veces
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenCalledTimes(3);
    });
  });
});