// tests/integration/module-coordinator.test.js
// Pruebas de integración para el coordinador de módulos

const ModuleCoordinator = require('../../src/core/module-coordinator');

describe('ModuleCoordinator', () => {
  let moduleCoordinator;
  let mockSpmAdapter;
  
  beforeEach(() => {
    // Crear un mock del adaptador SPM
    mockSpmAdapter = {
      createElement: jest.fn(),
      getElement: jest.fn(),
      updateElement: jest.fn(),
      deleteElement: jest.fn(),
      findElements: jest.fn()
    };
    
    moduleCoordinator = new ModuleCoordinator(mockSpmAdapter);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  test('debería crear una instancia del coordinador de módulos', () => {
    expect(moduleCoordinator).toBeDefined();
    expect(moduleCoordinator.spmAdapter).toBe(mockSpmAdapter);
  });
  
  test('debería crear un proyecto correctamente', async () => {
    // Configurar el mock
    const mockProject = {
      id: 'project-123',
      name: 'Test Project',
      description: 'A test project',
      status: 'created',
      progress: 0
    };
    
    mockSpmAdapter.createElement.mockResolvedValue(mockProject);
    
    // Ejecutar la prueba
    const projectData = {
      name: 'Test Project',
      description: 'A test project'
    };
    
    const result = await moduleCoordinator.createProject(projectData);
    
    // Verificar resultados
    expect(result).toEqual(mockProject);
    expect(mockSpmAdapter.createElement).toHaveBeenCalledWith({
      type: 'project',
      name: 'Test Project',
      description: 'A test project',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      status: 'created',
      progress: 0
    });
  });
  
  test('debería procesar texto correctamente', async () => {
    // Configurar el mock
    const mockResult = {
      projectId: 'project-123',
      content: 'Test content...',
      entities: [{ id: 'e1', type: 'character', name: 'Test Character' }],
      scenes: [{ id: 's1', title: 'Test Scene' }],
      processed: true
    };
    
    // Mock del adaptador REyG (en una implementación real)
    moduleCoordinator.reygAdapter = {
      processText: jest.fn().mockResolvedValue(mockResult)
    };
    
    // Ejecutar la prueba
    const result = await moduleCoordinator.processText('project-123', 'Test content');
    
    // Verificar resultados
    expect(result).toEqual(mockResult);
    expect(moduleCoordinator.reygAdapter.processText).toHaveBeenCalledWith('project-123', 'Test content');
  });
  
  test('debería generar contenido correctamente', async () => {
    // Configurar el mock
    const mockResult = {
      projectId: 'project-123',
      mediaAssets: [
        { id: 'm1', type: 'image', path: '/test/image.jpg' },
        { id: 'm2', type: 'audio', path: '/test/audio.mp3' }
      ],
      generated: true
    };
    
    // Mock del adaptador GCM (en una implementación real)
    moduleCoordinator.gcmAdapter = {
      generateContent: jest.fn().mockResolvedValue(mockResult)
    };
    
    // Ejecutar la prueba
    const result = await moduleCoordinator.generateContent('project-123');
    
    // Verificar resultados
    expect(result).toEqual(mockResult);
    expect(moduleCoordinator.gcmAdapter.generateContent).toHaveBeenCalledWith('project-123');
  });
  
  test('debería ensamblar video correctamente', async () => {
    // Configurar el mock
    const mockResult = {
      projectId: 'project-123',
      chapterVideos: [
        { id: 'c1', path: '/test/chapter1.mp4', duration: 120 }
      ],
      created: true
    };
    
    // Mock del adaptador EmV (en una implementación real)
    moduleCoordinator.emvAdapter = {
      createChapterVideos: jest.fn().mockResolvedValue(mockResult)
    };
    
    // Ejecutar la prueba
    const result = await moduleCoordinator.assembleVideo('project-123');
    
    // Verificar resultados
    expect(result).toEqual(mockResult);
    expect(moduleCoordinator.emvAdapter.createChapterVideos).toHaveBeenCalledWith('project-123');
  });
  
  test('debería editar contenido correctamente', async () => {
    // Configurar el mock
    const mockResult = {
      projectId: 'project-123',
      editType: 'video',
      edited: true,
      outputPath: '/edited/test.mp4'
    };
    
    // Mock del adaptador RECM (en una implementación real)
    moduleCoordinator.recmAdapter = {
      editVideo: jest.fn().mockResolvedValue(mockResult)
    };
    
    // Ejecutar la prueba
    const editData = {
      type: 'video',
      videoId: 'v1',
      startTime: 0,
      endTime: 30
    };
    
    const result = await moduleCoordinator.editContent('project-123', editData);
    
    // Verificar resultados
    expect(result).toEqual(mockResult);
    expect(moduleCoordinator.recmAdapter.editVideo).toHaveBeenCalledWith('project-123', editData);
  });
});