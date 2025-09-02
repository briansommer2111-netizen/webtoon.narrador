// tests/core/workflow-manager.test.js
// Pruebas unitarias para el gestor de flujo de trabajo

const WorkflowManager = require('../../src/core/workflow-manager');

describe('WorkflowManager', () => {
  let workflowManager;
  let mockModuleCoordinator;
  
  beforeEach(() => {
    // Crear un mock del coordinador de módulos
    mockModuleCoordinator = {
      createProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Test Project' }),
      processText: jest.fn().mockResolvedValue({ processed: true }),
      generateContent: jest.fn().mockResolvedValue({ generated: true }),
      assembleVideo: jest.fn().mockResolvedValue({ assembled: true }),
      editContent: jest.fn().mockResolvedValue({ edited: true }),
      getProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Test Project' })
    };
    
    workflowManager = new WorkflowManager(mockModuleCoordinator);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Constructor', () => {
    test('debería crear una instancia del gestor de flujo de trabajo', () => {
      expect(workflowManager).toBeDefined();
      expect(workflowManager.moduleCoordinator).toBe(mockModuleCoordinator);
      expect(workflowManager.initialized).toBe(false);
    });
    
    test('debería lanzar error si no se proporciona un coordinador de módulos', () => {
      expect(() => new WorkflowManager()).toThrow('Se requiere un coordinador de módulos para inicializar el gestor de flujo de trabajo');
    });
  });
  
  describe('initialize', () => {
    test('debería inicializar correctamente el gestor de flujo de trabajo', async () => {
      await workflowManager.initialize();
      
      expect(workflowManager.initialized).toBe(true);
    });
    
    test('debería manejar errores durante la inicialización', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Forzar un error en la inicialización
      const errorWorkflowManager = new WorkflowManager(mockModuleCoordinator);
      const originalInitialize = errorWorkflowManager.initialize;
      errorWorkflowManager.initialize = jest.fn().mockRejectedValue(new Error('Error de inicialización'));
      
      await expect(errorWorkflowManager.initialize()).rejects.toThrow('Fallo en inicialización del gestor de flujo de trabajo');
      
      consoleSpy.mockRestore();
    });
  });
  
  describe('close', () => {
    test('debería cerrar correctamente el gestor de flujo de trabajo', async () => {
      await workflowManager.initialize();
      await workflowManager.close();
      
      expect(workflowManager.initialized).toBe(false);
      expect(workflowManager.currentProject).toBeNull();
    });
  });
  
  describe('createProject', () => {
    test('debería crear un proyecto correctamente', async () => {
      await workflowManager.initialize();
      
      const projectData = { name: 'Test Project', description: 'A test project' };
      const result = await workflowManager.createProject(projectData);
      
      expect(result).toEqual({ id: 'project-123', name: 'Test Project' });
      expect(mockModuleCoordinator.createProject).toHaveBeenCalledWith(projectData);
      expect(workflowManager.currentProject).toEqual(result);
    });
    
    test('debería lanzar error si los datos del proyecto son inválidos', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.createProject(null)).rejects.toThrow('Datos de proyecto inválidos');
    });
    
    test('debería lanzar error si el nombre del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.createProject({ name: '' })).rejects.toThrow('Nombre de proyecto inválido');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      const projectData = { name: 'Test Project' };
      
      await expect(workflowManager.createProject(projectData)).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('processText', () => {
    test('debería procesar texto correctamente', async () => {
      await workflowManager.initialize();
      
      const result = await workflowManager.processText('project-123', 'Texto de prueba');
      
      expect(result).toEqual({ processed: true });
      expect(mockModuleCoordinator.processText).toHaveBeenCalledWith('project-123', 'Texto de prueba');
      expect(workflowManager.workflowSteps[0].completed).toBe(true);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.processText('', 'Texto de prueba')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el contenido de texto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.processText('project-123', '')).rejects.toThrow('Contenido de texto inválido');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.processText('project-123', 'Texto de prueba')).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('generateContent', () => {
    test('debería generar contenido correctamente', async () => {
      await workflowManager.initialize();
      
      const result = await workflowManager.generateContent('project-123');
      
      expect(result).toEqual({ generated: true });
      expect(mockModuleCoordinator.generateContent).toHaveBeenCalledWith('project-123');
      expect(workflowManager.workflowSteps[1].completed).toBe(true);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.generateContent('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.generateContent('project-123')).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('assembleVideo', () => {
    test('debería ensamblar video correctamente', async () => {
      await workflowManager.initialize();
      
      const result = await workflowManager.assembleVideo('project-123');
      
      expect(result).toEqual({ assembled: true });
      expect(mockModuleCoordinator.assembleVideo).toHaveBeenCalledWith('project-123');
      expect(workflowManager.workflowSteps[2].completed).toBe(true);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.assembleVideo('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.assembleVideo('project-123')).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('editContent', () => {
    test('debería editar contenido correctamente', async () => {
      await workflowManager.initialize();
      
      const editData = { type: 'video', videoId: 'video-123' };
      const result = await workflowManager.editContent('project-123', editData);
      
      expect(result).toEqual({ edited: true });
      expect(mockModuleCoordinator.editContent).toHaveBeenCalledWith('project-123', editData);
      expect(workflowManager.workflowSteps[3].completed).toBe(true);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      const editData = { type: 'video' };
      await expect(workflowManager.editContent('', editData)).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si los datos de edición son inválidos', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.editContent('project-123', null)).rejects.toThrow('Datos de edición inválidos');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      const editData = { type: 'video' };
      await expect(workflowManager.editContent('project-123', editData)).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('executeWorkflow', () => {
    test('debería ejecutar el flujo de trabajo completo correctamente', async () => {
      await workflowManager.initialize();
      
      const textContent = 'Texto de prueba';
      const editData = { type: 'video', videoId: 'video-123' };
      const result = await workflowManager.executeWorkflow('project-123', textContent, editData);
      
      expect(result).toEqual({ edited: true });
      expect(mockModuleCoordinator.processText).toHaveBeenCalledWith('project-123', textContent);
      expect(mockModuleCoordinator.generateContent).toHaveBeenCalledWith('project-123');
      expect(mockModuleCoordinator.assembleVideo).toHaveBeenCalledWith('project-123');
      expect(mockModuleCoordinator.editContent).toHaveBeenCalledWith('project-123', editData);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      const textContent = 'Texto de prueba';
      const editData = { type: 'video' };
      
      await expect(workflowManager.executeWorkflow('', textContent, editData)).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el contenido de texto es inválido', async () => {
      await workflowManager.initialize();
      
      const editData = { type: 'video' };
      
      await expect(workflowManager.executeWorkflow('project-123', '', editData)).rejects.toThrow('Contenido de texto inválido');
    });
    
    test('debería lanzar error si los datos de edición son inválidos', async () => {
      await workflowManager.initialize();
      
      const textContent = 'Texto de prueba';
      
      await expect(workflowManager.executeWorkflow('project-123', textContent, null)).rejects.toThrow('Datos de edición inválidos');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      const textContent = 'Texto de prueba';
      const editData = { type: 'video' };
      
      await expect(workflowManager.executeWorkflow('project-123', textContent, editData)).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('saveProject', () => {
    test('debería guardar un proyecto correctamente', async () => {
      await workflowManager.initialize();
      
      // Mock del adaptador SPM
      mockModuleCoordinator.spmModuleAdapter = {
        updateProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Updated Project' })
      };
      
      const projectData = { name: 'Updated Project' };
      const result = await workflowManager.saveProject('project-123', projectData);
      
      expect(result).toEqual({ id: 'project-123', name: 'Updated Project' });
      expect(mockModuleCoordinator.spmModuleAdapter.updateProject).toHaveBeenCalledWith('project-123', projectData);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.saveProject('', {})).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si los datos del proyecto son inválidos', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.saveProject('project-123', null)).rejects.toThrow('Datos de proyecto inválidos');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.saveProject('project-123', {})).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('listProjects', () => {
    test('debería listar proyectos correctamente', async () => {
      await workflowManager.initialize();
      
      // Mock del adaptador SPM
      mockModuleCoordinator.spmModuleAdapter = {
        listProjects: jest.fn().mockResolvedValue([
          { id: 'project-123', name: 'Test Project 1' },
          { id: 'project-456', name: 'Test Project 2' }
        ])
      };
      
      const projects = await workflowManager.listProjects();
      
      expect(projects).toHaveLength(2);
      expect(projects[0].name).toBe('Test Project 1');
      expect(projects[1].name).toBe('Test Project 2');
      expect(mockModuleCoordinator.spmModuleAdapter.listProjects).toHaveBeenCalled();
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.listProjects()).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('getProject', () => {
    test('debería obtener un proyecto correctamente', async () => {
      await workflowManager.initialize();
      
      const project = await workflowManager.getProject('project-123');
      
      expect(project).toEqual({ id: 'project-123', name: 'Test Project' });
      expect(mockModuleCoordinator.getProject).toHaveBeenCalledWith('project-123');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.getProject('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.getProject('project-123')).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('deleteProject', () => {
    test('debería eliminar un proyecto correctamente', async () => {
      await workflowManager.initialize();
      
      // Mock del adaptador SPM
      mockModuleCoordinator.spmModuleAdapter = {
        deleteProject: jest.fn().mockResolvedValue({ deleted: true })
      };
      
      const result = await workflowManager.deleteProject('project-123');
      
      expect(result).toEqual({ deleted: true });
      expect(mockModuleCoordinator.spmModuleAdapter.deleteProject).toHaveBeenCalledWith('project-123');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await workflowManager.initialize();
      
      await expect(workflowManager.deleteProject('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el gestor no está inicializado', async () => {
      await expect(workflowManager.deleteProject('project-123')).rejects.toThrow('Gestor de flujo de trabajo no inicializado');
    });
  });
  
  describe('getWorkflowStatus', () => {
    test('debería obtener el estado del flujo de trabajo', async () => {
      await workflowManager.initialize();
      
      const status = workflowManager.getWorkflowStatus();
      
      expect(status).toBeDefined();
      expect(status.initialized).toBe(true);
      expect(status.steps).toHaveLength(4);
      expect(status.currentStep).toBe(0);
    });
  });
  
  describe('calculateProgress', () => {
    test('debería calcular el progreso correctamente', async () => {
      await workflowManager.initialize();
      
      // Completar algunos pasos
      workflowManager.workflowSteps[0].completed = true;
      workflowManager.workflowSteps[1].completed = true;
      
      const progress = workflowManager.calculateProgress();
      
      expect(progress).toBe(50); // 2 de 4 pasos completados
    });
    
    test('debería devolver 0 si no hay pasos', () => {
      workflowManager.workflowSteps = [];
      const progress = workflowManager.calculateProgress();
      
      expect(progress).toBe(0);
    });
  });
  
  describe('resetWorkflow', () => {
    test('debería reiniciar el flujo de trabajo', async () => {
      await workflowManager.initialize();
      
      // Completar algunos pasos
      workflowManager.workflowSteps[0].completed = true;
      workflowManager.currentStep = 2;
      
      workflowManager.resetWorkflow('project-123');
      
      expect(workflowManager.workflowSteps[0].completed).toBe(false);
      expect(workflowManager.currentStep).toBe(0);
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', () => {
      expect(() => workflowManager.resetWorkflow('')).toThrow('ID de proyecto inválido');
    });
  });
  
  describe('isInitialized', () => {
    test('debería devolver false si no está inicializado', () => {
      expect(workflowManager.isInitialized()).toBe(false);
    });
    
    test('debería devolver true si está inicializado', async () => {
      await workflowManager.initialize();
      expect(workflowManager.isInitialized()).toBe(true);
    });
  });
});