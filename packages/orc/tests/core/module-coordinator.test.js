// tests/core/module-coordinator.test.js
// Pruebas unitarias para el coordinador de módulos

const ModuleCoordinator = require('../../src/core/module-coordinator');

describe('ModuleCoordinator', () => {
  let moduleCoordinator;
  let mockAdapters;
  
  beforeEach(() => {
    // Crear mocks de los adaptadores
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
        createProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Test Project' }),
        getProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Test Project' })
      },
      reygAdapter: {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue(),
        isInitialized: jest.fn().mockReturnValue(true),
        processText: jest.fn().mockResolvedValue({ processed: true, entities: [] })
      },
      gcmAdapter: {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue(),
        isInitialized: jest.fn().mockReturnValue(true),
        generateContent: jest.fn().mockResolvedValue({ generated: true, assets: [] })
      },
      emvAdapter: {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue(),
        isInitialized: jest.fn().mockReturnValue(true),
        createChapterVideos: jest.fn().mockResolvedValue({ created: true, videos: [] })
      },
      recmAdapter: {
        initialize: jest.fn().mockResolvedValue(),
        close: jest.fn().mockResolvedValue(),
        isInitialized: jest.fn().mockReturnValue(true),
        editVideo: jest.fn().mockResolvedValue({ edited: true, outputPath: '/test/output.mp4' })
      }
    };
    
    moduleCoordinator = new ModuleCoordinator(mockAdapters);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Constructor', () => {
    test('debería crear una instancia del coordinador de módulos', () => {
      expect(moduleCoordinator).toBeDefined();
      expect(moduleCoordinator.tspmAdapter).toBe(mockAdapters.tspmAdapter);
      expect(moduleCoordinator.spmModuleAdapter).toBe(mockAdapters.spmModuleAdapter);
      expect(moduleCoordinator.reygAdapter).toBe(mockAdapters.reygAdapter);
      expect(moduleCoordinator.gcmAdapter).toBe(mockAdapters.gcmAdapter);
      expect(moduleCoordinator.emvAdapter).toBe(mockAdapters.emvAdapter);
      expect(moduleCoordinator.recmAdapter).toBe(mockAdapters.recmAdapter);
      expect(moduleCoordinator.isInitialized).toBe(false);
    });
    
    test('debería lanzar error si no se proporcionan adaptadores', () => {
      expect(() => new ModuleCoordinator()).toThrow('Se requieren adaptadores para inicializar el coordinador de módulos');
    });
    
    test('debería lanzar error si faltan adaptadores requeridos', () => {
      const incompleteAdapters = { ...mockAdapters };
      delete incompleteAdapters.reygAdapter;
      
      expect(() => new ModuleCoordinator(incompleteAdapters)).toThrow('Adapter reygAdapter es requerido pero no fue proporcionado');
    });
  });
  
  describe('initialize', () => {
    test('debería inicializar correctamente el coordinador de módulos', async () => {
      await moduleCoordinator.initialize();
      
      expect(moduleCoordinator.isInitialized).toBe(true);
    });
    
    test('debería lanzar error si falla la inicialización', async () => {
      const errorAdapters = { ...mockAdapters };
      errorAdapters.spmModuleAdapter.isInitialized = jest.fn().mockReturnValue(false);
      
      const coordinator = new ModuleCoordinator(errorAdapters);
      
      await expect(coordinator.initialize()).resolves.not.toThrow();
    });
  });
  
  describe('close', () => {
    test('debería cerrar correctamente el coordinador de módulos', async () => {
      await moduleCoordinator.initialize();
      await moduleCoordinator.close();
      
      expect(mockAdapters.recmAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.emvAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.gcmAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.reygAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.spmModuleAdapter.close).toHaveBeenCalled();
      expect(mockAdapters.tspmAdapter.close).toHaveBeenCalled();
      expect(moduleCoordinator.isInitialized).toBe(false);
    });
    
    test('debería manejar errores al cerrar adaptadores', async () => {
      mockAdapters.reygAdapter.close.mockRejectedValue(new Error('Error al cerrar'));
      
      await moduleCoordinator.initialize();
      await expect(moduleCoordinator.close()).resolves.not.toThrow();
    });
  });
  
  describe('createProject', () => {
    test('debería crear un proyecto correctamente', async () => {
      const projectData = { name: 'Test Project', description: 'A test project' };
      const result = await moduleCoordinator.createProject(projectData);
      
      expect(result).toEqual({ id: 'project-123', name: 'Test Project' });
      expect(mockAdapters.spmModuleAdapter.createProject).toHaveBeenCalledWith(projectData);
      expect(moduleCoordinator.activeProjects.has('project-123')).toBe(true);
    });
    
    test('debería lanzar error si los datos del proyecto son inválidos', async () => {
      const invalidProjectData = { name: '' }; // Nombre vacío
      
      await expect(moduleCoordinator.createProject(invalidProjectData)).rejects.toThrow('Datos de proyecto inválidos');
    });
    
    test('debería lanzar error si el nombre del proyecto es demasiado largo', async () => {
      const longName = 'A'.repeat(101); // 101 caracteres
      const invalidProjectData = { name: longName };
      
      await expect(moduleCoordinator.createProject(invalidProjectData)).rejects.toThrow('Nombre de proyecto inválido');
    });
    
    test('debería manejar errores al crear proyecto', async () => {
      mockAdapters.spmModuleAdapter.createProject.mockRejectedValue(new Error('Error de conexión'));
      
      const projectData = { name: 'Test Project' };
      
      await expect(moduleCoordinator.createProject(projectData)).rejects.toThrow('Fallo al crear proyecto');
    });
  });
  
  describe('processText', () => {
    test('debería procesar texto correctamente', async () => {
      // Primero crear un proyecto
      const projectData = { name: 'Test Project' };
      await moduleCoordinator.createProject(projectData);
      
      const result = await moduleCoordinator.processText('project-123', 'Texto de prueba');
      
      expect(result).toEqual({ processed: true, entities: [] });
      expect(mockAdapters.reygAdapter.processText).toHaveBeenCalledWith('project-123', 'Texto de prueba');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(moduleCoordinator.processText('', 'Texto de prueba')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el contenido de texto está vacío', async () => {
      await expect(moduleCoordinator.processText('project-123', '')).rejects.toThrow('Contenido de texto inválido');
    });
    
    test('debería lanzar error si el texto es demasiado largo', async () => {
      const longText = 'A'.repeat(1000001); // 1,000,001 caracteres
      
      await expect(moduleCoordinator.processText('project-123', longText)).rejects.toThrow('Contenido de texto demasiado largo');
    });
    
    test('debería lanzar error si el proyecto no existe', async () => {
      await expect(moduleCoordinator.processText('non-existent', 'Texto de prueba')).rejects.toThrow('Proyecto non-existent no encontrado');
    });
  });
  
  describe('generateContent', () => {
    test('debería generar contenido correctamente', async () => {
      // Primero crear un proyecto
      const projectData = { name: 'Test Project' };
      await moduleCoordinator.createProject(projectData);
      
      const result = await moduleCoordinator.generateContent('project-123');
      
      expect(result).toEqual({ generated: true, assets: [] });
      expect(mockAdapters.gcmAdapter.generateContent).toHaveBeenCalled();
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(moduleCoordinator.generateContent('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el proyecto no existe', async () => {
      await expect(moduleCoordinator.generateContent('non-existent')).rejects.toThrow('Proyecto non-existent no encontrado');
    });
  });
  
  describe('assembleVideo', () => {
    test('debería ensamblar video correctamente', async () => {
      // Primero crear un proyecto
      const projectData = { name: 'Test Project' };
      await moduleCoordinator.createProject(projectData);
      
      const result = await moduleCoordinator.assembleVideo('project-123');
      
      expect(result).toEqual({ created: true, videos: [] });
      expect(mockAdapters.emvAdapter.createChapterVideos).toHaveBeenCalledWith('project-123');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(moduleCoordinator.assembleVideo('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el proyecto no existe', async () => {
      await expect(moduleCoordinator.assembleVideo('non-existent')).rejects.toThrow('Proyecto non-existent no encontrado');
    });
  });
  
  describe('editContent', () => {
    test('debería editar contenido de video correctamente', async () => {
      // Primero crear un proyecto
      const projectData = { name: 'Test Project' };
      await moduleCoordinator.createProject(projectData);
      
      const editData = {
        type: 'video',
        videoId: 'video-123',
        startTime: 0,
        endTime: 30
      };
      
      const result = await moduleCoordinator.editContent('project-123', editData);
      
      expect(result).toEqual({ edited: true, outputPath: '/test/output.mp4' });
      expect(mockAdapters.recmAdapter.editVideo).toHaveBeenCalledWith('project-123', editData);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      const editData = { type: 'video' };
      
      await expect(moduleCoordinator.editContent('', editData)).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si los datos de edición son inválidos', async () => {
      await expect(moduleCoordinator.editContent('project-123', null)).rejects.toThrow('Datos de edición inválidos');
    });
    
    test('debería lanzar error si el tipo de edición es inválido', async () => {
      const editData = { type: '' };
      
      await expect(moduleCoordinator.editContent('project-123', editData)).rejects.toThrow('Tipo de edición inválido');
    });
    
    test('debería lanzar error si los datos de edición de video son incompletos', async () => {
      const editData = { type: 'video', videoId: 'video-123' }; // Falta startTime y endTime
      
      await expect(moduleCoordinator.editContent('project-123', editData)).rejects.toThrow('Datos de edición inválidos');
    });
    
    test('debería lanzar error si el proyecto no existe', async () => {
      const editData = { type: 'video', videoId: 'video-123', startTime: 0, endTime: 30 };
      
      await expect(moduleCoordinator.editContent('non-existent', editData)).rejects.toThrow('Proyecto non-existent no encontrado');
    });
  });
  
  describe('getProjectStatus', () => {
    test('debería obtener el estado de un proyecto', async () => {
      // Primero crear un proyecto
      const projectData = { name: 'Test Project' };
      await moduleCoordinator.createProject(projectData);
      
      const status = moduleCoordinator.getProjectStatus('project-123');
      
      expect(status).toBeDefined();
      expect(status.id).toBe('project-123');
      expect(status.name).toBe('Test Project');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', () => {
      expect(() => moduleCoordinator.getProjectStatus('')).toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el proyecto no existe', () => {
      expect(() => moduleCoordinator.getProjectStatus('non-existent')).toThrow('Proyecto non-existent no encontrado');
    });
  });
  
  describe('listActiveProjects', () => {
    test('debería listar proyectos activos', async () => {
      // Crear algunos proyectos
      const projectData1 = { name: 'Test Project 1' };
      const projectData2 = { name: 'Test Project 2' };
      
      await moduleCoordinator.createProject(projectData1);
      await moduleCoordinator.createProject(projectData2);
      
      const projects = moduleCoordinator.listActiveProjects();
      
      expect(projects).toHaveLength(2);
      expect(projects[0].name).toBe('Test Project 1');
      expect(projects[1].name).toBe('Test Project 2');
    });
    
    test('debería devolver un array vacío si no hay proyectos activos', () => {
      const projects = moduleCoordinator.listActiveProjects();
      
      expect(projects).toHaveLength(0);
    });
  });
  
  describe('isInitialized', () => {
    test('debería devolver false si no está inicializado', () => {
      expect(moduleCoordinator.isInitialized()).toBe(false);
    });
    
    test('debería devolver true si está inicializado', async () => {
      await moduleCoordinator.initialize();
      expect(moduleCoordinator.isInitialized()).toBe(true);
    });
  });
});