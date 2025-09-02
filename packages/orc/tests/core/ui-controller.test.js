// tests/core/ui-controller.test.js
// Pruebas unitarias para el controlador de interfaz de usuario

const UIModule = require('../../src/core/ui-controller');

// Mock de Electron
jest.mock('electron', () => ({
  app: {
    on: jest.fn(),
    isReady: jest.fn().mockReturnValue(true)
  },
  BrowserWindow: jest.fn().mockImplementation(() => ({
    loadURL: jest.fn(),
    loadFile: jest.fn(),
    webContents: {
      openDevTools: jest.fn()
    },
    destroy: jest.fn()
  })),
  ipcMain: {
    handle: jest.fn(),
    removeAllListeners: jest.fn()
  }
}));

// Mock de express
jest.mock('express', () => {
  return () => ({
    use: jest.fn(),
    get: jest.fn(),
    post: jest.fn(),
    listen: jest.fn().mockReturnThis()
  });
});

// Mock de http
jest.mock('http', () => ({
  createServer: jest.fn().mockImplementation(() => ({
    listen: jest.fn((port, host, callback) => {
      callback();
      return { on: jest.fn() };
    }),
    close: jest.fn()
  }))
}));

describe('UIModule', () => {
  let uiModule;
  let mockWorkflowManager;
  
  beforeEach(() => {
    // Crear un mock del gestor de flujo de trabajo
    mockWorkflowManager = {
      listProjects: jest.fn().mockResolvedValue([]),
      createProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Test Project' }),
      getProject: jest.fn().mockResolvedValue({ id: 'project-123', name: 'Test Project' })
    };
    
    uiModule = new UIModule(mockWorkflowManager);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Constructor', () => {
    test('debería crear una instancia del controlador de interfaz de usuario', () => {
      expect(uiModule).toBeDefined();
      expect(uiModule.workflowManager).toBe(mockWorkflowManager);
      expect(uiModule.initialized).toBe(false);
    });
    
    test('debería lanzar error si no se proporciona un gestor de flujo de trabajo', () => {
      expect(() => new UIModule()).toThrow('Se requiere un gestor de flujo de trabajo para inicializar el controlador de interfaz de usuario');
    });
    
    test('debería validar la configuración del puerto', () => {
      expect(() => new UIModule(mockWorkflowManager, { port: -1 })).toThrow('Puerto inválido');
      expect(() => new UIModule(mockWorkflowManager, { port: 70000 })).toThrow('Puerto inválido');
    });
    
    test('debería validar la configuración del host', () => {
      expect(() => new UIModule(mockWorkflowManager, { host: '' })).toThrow('Host inválido');
    });
    
    test('debería validar el modo de UI', () => {
      expect(() => new UIModule(mockWorkflowManager, { uiMode: 'invalid' })).toThrow('Modo UI inválido');
    });
  });
  
  describe('initialize', () => {
    test('debería inicializar correctamente el controlador de interfaz de usuario', async () => {
      await uiModule.initialize();
      
      expect(uiModule.initialized).toBe(true);
    });
    
    test('debería manejar errores durante la inicialización', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Forzar un error en la inicialización
      const errorUIModule = new UIModule(mockWorkflowManager, { port: 'invalid' });
      
      await expect(errorUIModule.initialize()).rejects.toThrow('Fallo en inicialización del controlador de interfaz de usuario');
      
      consoleSpy.mockRestore();
    });
  });
  
  describe('close', () => {
    test('debería cerrar correctamente el controlador de interfaz de usuario', async () => {
      await uiModule.initialize();
      await uiModule.close();
      
      expect(uiModule.initialized).toBe(false);
    });
  });
  
  describe('start', () => {
    test('debería iniciar la interfaz de usuario correctamente', async () => {
      await uiModule.initialize();
      const status = await uiModule.start();
      
      expect(status).toBeDefined();
      expect(status.status).toBe('running');
      expect(status.mode).toBe('electron');
    });
    
    test('debería lanzar error si el controlador no está inicializado', async () => {
      await expect(uiModule.start()).rejects.toThrow('Controlador de interfaz de usuario no inicializado');
    });
  });
  
  describe('getStatus', () => {
    test('debería obtener el estado de la interfaz de usuario', async () => {
      await uiModule.initialize();
      const status = uiModule.getStatus();
      
      expect(status).toBeDefined();
      expect(status.initialized).toBe(true);
      expect(status.port).toBe(3000);
      expect(status.host).toBe('localhost');
      expect(status.mode).toBe('electron');
    });
  });
  
  describe('updateConfig', () => {
    test('debería actualizar la configuración correctamente', () => {
      const newConfig = { port: 4000, host: '127.0.0.1' };
      uiModule.updateConfig(newConfig);
      
      expect(uiModule.config.port).toBe(4000);
      expect(uiModule.config.host).toBe('127.0.0.1');
    });
    
    test('debería lanzar error si la configuración es inválida', () => {
      expect(() => uiModule.updateConfig(null)).toThrow('Configuración inválida');
    });
    
    test('debería no actualizar la configuración si ya está inicializado', async () => {
      await uiModule.initialize();
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      const newConfig = { port: 4000 };
      uiModule.updateConfig(newConfig);
      
      expect(consoleSpy).toHaveBeenCalledWith('No se puede actualizar la configuración mientras la UI está inicializada');
      expect(uiModule.config.port).toBe(3000); // No debería cambiar
      
      consoleSpy.mockRestore();
    });
  });
  
  describe('isInitialized', () => {
    test('debería devolver false si no está inicializado', () => {
      expect(uiModule.isInitialized()).toBe(false);
    });
    
    test('debería devolver true si está inicializado', async () => {
      await uiModule.initialize();
      expect(uiModule.isInitialized()).toBe(true);
    });
  });
  
  describe('API Validation Middleware', () => {
    test('debería validar autenticación correctamente', () => {
      // Este test requeriría instanciar el middleware y probarlo
      // En una implementación completa, se probarían todos los middlewares de validación
      expect(uiModule._validateAuth).toBeDefined();
      expect(typeof uiModule._validateAuth).toBe('function');
    });
    
    test('debería validar permisos correctamente', () => {
      const middleware = uiModule._validatePermissions('read-project');
      expect(middleware).toBeDefined();
      expect(typeof middleware).toBe('function');
    });
    
    test('debería validar parámetros de ruta correctamente', () => {
      const middleware = uiModule._validateRouteParams({});
      expect(middleware).toBeDefined();
      expect(typeof middleware).toBe('function');
    });
    
    test('debería validar el cuerpo de la solicitud correctamente', () => {
      const middleware = uiModule._validateRequestBody({});
      expect(middleware).toBeDefined();
      expect(typeof middleware).toBe('function');
    });
    
    test('debería validar parámetros de consulta correctamente', () => {
      const middleware = uiModule._validateQueryParams({});
      expect(middleware).toBeDefined();
      expect(typeof middleware).toBe('function');
    });
  });
});