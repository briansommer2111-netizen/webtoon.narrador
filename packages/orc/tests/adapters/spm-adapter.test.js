// tests/adapters/spm-adapter.test.js
// Pruebas unitarias para el adaptador SPM

const SPMAdapter = require('../../src/adapters/spm-adapter');

describe('SPMAdapter', () => {
  let spmAdapter;
  let mockTspmAdapter;
  
  beforeEach(() => {
    // Crear un mock del adaptador TSPM
    mockTspmAdapter = {
      createElement: jest.fn(),
      getElement: jest.fn(),
      updateElement: jest.fn(),
      deleteElement: jest.fn(),
      findElements: jest.fn()
    };
    
    spmAdapter = new SPMAdapter(mockTspmAdapter);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Constructor', () => {
    test('debería crear una instancia del adaptador SPM', () => {
      expect(spmAdapter).toBeDefined();
      expect(spmAdapter.tspmAdapter).toBe(mockTspmAdapter);
      expect(spmAdapter.isInitialized).toBe(true);
    });
    
    test('debería lanzar error si no se proporciona un adaptador TSPM', () => {
      expect(() => new SPMAdapter()).toThrow('Se requiere un adaptador TSPM para inicializar el adaptador SPM');
    });
  });
  
  describe('close', () => {
    test('debería cerrar correctamente el adaptador SPM', async () => {
      await expect(spmAdapter.close()).resolves.not.toThrow();
    });
  });
  
  describe('createProject', () => {
    test('debería crear un proyecto correctamente', async () => {
      const mockProject = {
        id: 'project-123',
        type: 'project',
        name: 'Test Project',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'created',
        progress: 0
      };
      
      mockTspmAdapter.createElement.mockResolvedValue(mockProject);
      
      const projectData = { name: 'Test Project', description: 'A test project' };
      const result = await spmAdapter.createProject(projectData);
      
      expect(result).toEqual(mockProject);
      expect(mockTspmAdapter.createElement).toHaveBeenCalledWith({
        type: 'project',
        name: 'Test Project',
        description: 'A test project',
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        status: 'created',
        progress: 0
      });
    });
    
    test('debería lanzar error si los datos del proyecto son inválidos', async () => {
      const invalidProjectData = { name: '' }; // Nombre vacío
      
      await expect(spmAdapter.createProject(invalidProjectData)).rejects.toThrow('Datos de proyecto inválidos');
    });
    
    test('debería lanzar error si el nombre del proyecto es demasiado largo', async () => {
      const longName = 'A'.repeat(101); // 101 caracteres
      const invalidProjectData = { name: longName };
      
      await expect(spmAdapter.createProject(invalidProjectData)).rejects.toThrow('Nombre de proyecto inválido');
    });
    
    test('debería usar fallback si falla la creación del proyecto', async () => {
      mockTspmAdapter.createElement.mockRejectedValue(new Error('Error de conexión'));
      
      const projectData = { name: 'Test Project' };
      const result = await spmAdapter.createProject(projectData);
      
      expect(result).toBeDefined();
      expect(result.id).toContain('fallback-');
      expect(result.status).toBe('created-fallback');
    });
  });
  
  describe('getProject', () => {
    test('debería obtener un proyecto correctamente', async () => {
      const mockProject = { id: 'project-123', name: 'Test Project' };
      mockTspmAdapter.getElement.mockResolvedValue(mockProject);
      
      const result = await spmAdapter.getProject('project-123');
      
      expect(result).toEqual(mockProject);
      expect(mockTspmAdapter.getElement).toHaveBeenCalledWith('project-123');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(spmAdapter.getProject('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si el proyecto no se encuentra', async () => {
      mockTspmAdapter.getElement.mockResolvedValue(null);
      
      await expect(spmAdapter.getProject('non-existent')).rejects.toThrow('Proyecto con ID non-existent no encontrado');
    });
    
    test('debería usar fallback si falla la obtención del proyecto', async () => {
      mockTspmAdapter.getElement.mockRejectedValue(new Error('Error de conexión'));
      
      const result = await spmAdapter.getProject('project-123');
      
      expect(result).toBeDefined();
      expect(result.id).toBe('project-123');
      expect(result.status).toBe('fallback');
    });
  });
  
  describe('updateProject', () => {
    test('debería actualizar un proyecto correctamente', async () => {
      const mockUpdatedProject = { id: 'project-123', name: 'Updated Project' };
      mockTspmAdapter.updateElement.mockResolvedValue(mockUpdatedProject);
      
      const updateData = { name: 'Updated Project' };
      const result = await spmAdapter.updateProject('project-123', updateData);
      
      expect(result).toEqual(mockUpdatedProject);
      expect(mockTspmAdapter.updateElement).toHaveBeenCalledWith('project-123', {
        name: 'Updated Project',
        updatedAt: expect.any(String)
      });
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(spmAdapter.updateProject('', {})).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si los datos de actualización son inválidos', async () => {
      await expect(spmAdapter.updateProject('project-123', null)).rejects.toThrow('Datos de actualización inválidos');
    });
    
    test('debería usar fallback si falla la actualización del proyecto', async () => {
      mockTspmAdapter.updateElement.mockRejectedValue(new Error('Error de conexión'));
      
      const updateData = { name: 'Updated Project' };
      const result = await spmAdapter.updateProject('project-123', updateData);
      
      expect(result).toBeDefined();
      expect(result.id).toBe('project-123');
      expect(result.status).toBe('updated-fallback');
    });
  });
  
  describe('deleteProject', () => {
    test('debería eliminar un proyecto correctamente', async () => {
      mockTspmAdapter.deleteElement.mockResolvedValue({ deleted: true });
      
      const result = await spmAdapter.deleteProject('project-123');
      
      expect(result).toEqual({ deleted: true });
      expect(mockTspmAdapter.deleteElement).toHaveBeenCalledWith('project-123');
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(spmAdapter.deleteProject('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería usar fallback si falla la eliminación del proyecto', async () => {
      mockTspmAdapter.deleteElement.mockRejectedValue(new Error('Error de conexión'));
      
      const result = await spmAdapter.deleteProject('project-123');
      
      expect(result).toBeDefined();
      expect(result.id).toBe('project-123');
      expect(result.deleted).toBe(true);
      expect(result.status).toBe('deleted-fallback');
    });
  });
  
  describe('listProjects', () => {
    test('debería listar proyectos correctamente', async () => {
      const mockProjects = [
        { id: 'project-123', name: 'Test Project 1' },
        { id: 'project-456', name: 'Test Project 2' }
      ];
      
      mockTspmAdapter.findElements.mockResolvedValue(mockProjects);
      
      const projects = await spmAdapter.listProjects();
      
      expect(projects).toEqual(mockProjects);
      expect(mockTspmAdapter.findElements).toHaveBeenCalledWith({
        type: 'project'
      });
    });
    
    test('debería usar fallback si falla la lista de proyectos', async () => {
      mockTspmAdapter.findElements.mockRejectedValue(new Error('Error de conexión'));
      
      const projects = await spmAdapter.listProjects();
      
      expect(projects).toEqual([]);
    });
  });
  
  describe('getTextContent', () => {
    test('debería obtener contenido textual correctamente', async () => {
      const mockContent = [{ id: 'content-123', projectId: 'project-123', content: 'Test content' }];
      mockTspmAdapter.findElements.mockResolvedValue(mockContent);
      
      const content = await spmAdapter.getTextContent('project-123');
      
      expect(content).toEqual(mockContent[0]);
      expect(mockTspmAdapter.findElements).toHaveBeenCalledWith({
        projectId: 'project-123',
        type: 'textContent'
      });
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(spmAdapter.getTextContent('')).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería devolver null si no hay contenido', async () => {
      mockTspmAdapter.findElements.mockResolvedValue([]);
      
      const content = await spmAdapter.getTextContent('project-123');
      
      expect(content).toBeNull();
    });
  });
  
  describe('saveTextContent', () => {
    test('debería crear contenido textual correctamente', async () => {
      // Simular que no existe contenido previo
      mockTspmAdapter.findElements.mockResolvedValue([]);
      
      const mockContent = {
        id: 'content-123',
        projectId: 'project-123',
        type: 'textContent',
        content: 'Test content'
      };
      
      mockTspmAdapter.createElement.mockResolvedValue(mockContent);
      
      const contentData = { content: 'Test content' };
      const result = await spmAdapter.saveTextContent('project-123', contentData);
      
      expect(result).toEqual(mockContent);
      expect(mockTspmAdapter.createElement).toHaveBeenCalledWith({
        content: 'Test content',
        projectId: 'project-123',
        type: 'textContent',
        createdAt: expect.any(String),
        updatedAt: expect.any(String)
      });
    });
    
    test('debería actualizar contenido textual existente', async () => {
      // Simular que existe contenido previo
      const existingContent = [{ id: 'content-123', projectId: 'project-123', content: 'Old content' }];
      mockTspmAdapter.findElements.mockResolvedValue(existingContent);
      
      const mockUpdatedContent = {
        id: 'content-123',
        projectId: 'project-123',
        type: 'textContent',
        content: 'Updated content'
      };
      
      mockTspmAdapter.updateElement.mockResolvedValue(mockUpdatedContent);
      
      const contentData = { content: 'Updated content' };
      const result = await spmAdapter.saveTextContent('project-123', contentData);
      
      expect(result).toEqual(mockUpdatedContent);
      expect(mockTspmAdapter.updateElement).toHaveBeenCalledWith('content-123', {
        content: 'Updated content',
        projectId: 'project-123',
        type: 'textContent',
        updatedAt: expect.any(String)
      });
    });
    
    test('debería lanzar error si el ID del proyecto es inválido', async () => {
      await expect(spmAdapter.saveTextContent('', {})).rejects.toThrow('ID de proyecto inválido');
    });
    
    test('debería lanzar error si los datos de contenido son inválidos', async () => {
      const invalidContentData = { content: 'A'.repeat(1000001) }; // Demasiado largo
      
      await expect(spmAdapter.saveTextContent('project-123', invalidContentData)).rejects.toThrow('Datos de contenido inválidos');
    });
  });
  
  describe('Optional Features', () => {
    test('debería ejecutar una característica opcional correctamente', async () => {
      const operation = jest.fn().mockResolvedValue('result');
      const result = await spmAdapter.executeOptionalFeature(operation, 'test-feature', 'default');
      
      expect(result).toBe('result');
      expect(operation).toHaveBeenCalled();
    });
    
    test('debería usar el valor por defecto si falla una característica opcional', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Error'));
      const result = await spmAdapter.executeOptionalFeature(operation, 'test-feature', 'default');
      
      expect(result).toBe('default');
    });
    
    test('debería deshabilitar una característica opcional', () => {
      spmAdapter.disableOptionalFeature('test-feature');
      
      const status = spmAdapter.getOptionalFeaturesStatus();
      expect(status.get('test-feature')).toBe('disabled');
    });
    
    test('debería habilitar una característica opcional', () => {
      spmAdapter.enableOptionalFeature('test-feature');
      
      const status = spmAdapter.getOptionalFeaturesStatus();
      expect(status.get('test-feature')).toBe('available');
    });
  });
});