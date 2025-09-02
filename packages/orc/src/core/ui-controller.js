// src/core/ui-controller.js
// Controlador de interfaz de usuario para el módulo OrC

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const express = require('express');
const http = require('http');
const APIValidationUtils = require('../utils/api-validation-utils');

class UIModule {
  /**
   * Constructor del controlador de interfaz de usuario
   * @param {Object} workflowManager - Gestor de flujo de trabajo
   * @param {Object} config - Configuración de la UI
   */
  constructor(workflowManager, config = {}) {
    if (!workflowManager) {
      throw new Error('Se requiere un gestor de flujo de trabajo para inicializar el controlador de interfaz de usuario');
    }
    
    this.workflowManager = workflowManager;
    this.config = {
      port: config.port || 3000,
      host: config.host || 'localhost',
      uiMode: config.uiMode || 'electron', // 'electron' or 'web'
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      optionalFeatureTimeout: config.optionalFeatureTimeout || 5000,
      ...config
    };
    this.server = null;
    this.electronWindow = null;
    this.initialized = false;
    this.isElectronInitialized = false;
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
    this.sessions = new Map(); // Almacenamiento de sesiones para autenticación
  }

  /**
   * Inicializa el controlador de interfaz de usuario
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando controlador de interfaz de usuario...');
      
      // Validar configuración
      if (typeof this.config.port !== 'number' || this.config.port <= 0 || this.config.port > 65535) {
        throw new Error('Puerto inválido: debe ser un número entre 1 y 65535');
      }
      
      if (!this.config.host || typeof this.config.host !== 'string') {
        throw new Error('Host inválido: se requiere una cadena no vacía');
      }
      
      if (this.config.uiMode !== 'electron' && this.config.uiMode !== 'web') {
        throw new Error('Modo UI inválido: debe ser "electron" o "web"');
      }
      
      // Inicializar Electron si es necesario
      if (this.config.uiMode === 'electron') {
        await this._initializeElectron();
      }
      
      // Inicialización de recursos necesarios
      this.initialized = true;
      console.log('Controlador de interfaz de usuario inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando controlador de interfaz de usuario:', error);
      throw new Error(`Fallo en inicialización del controlador de interfaz de usuario: ${error.message}`);
    }
  }

  /**
   * Inicializa Electron para la interfaz de usuario
   * @private
   * @returns {Promise<void>}
   */
  async _initializeElectron() {
    try {
      // Verificar si estamos en el proceso principal de Electron
      if (typeof app === 'undefined') {
        console.warn('Electron no disponible, usando modo web');
        this.config.uiMode = 'web';
        return;
      }
      
      // Configurar Electron
      app.on('window-all-closed', () => {
        if (process.platform !== 'darwin') {
          // No cerrar la aplicación aquí, solo la ventana
          this.electronWindow = null;
        }
      });
      
      this.isElectronInitialized = true;
      console.log('Electron inicializado correctamente');
    } catch (error) {
      console.warn('Error inicializando Electron, usando modo web:', error.message);
      this.config.uiMode = 'web';
    }
  }

  /**
   * Crea una ventana de Electron
   * @private
   * @returns {Promise<BrowserWindow>}
   */
  async _createElectronWindow() {
    if (!this.isElectronInitialized) {
      throw new Error('Electron no inicializado');
    }
    
    // Crear ventana de navegador
    this.electronWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, '../preload.js') // Archivo preload para comunicación segura
      }
    });
    
    // Cargar la interfaz de usuario
    if (process.env.NODE_ENV === 'development') {
      this.electronWindow.loadURL(`http://${this.config.host}:${this.config.port}`);
    } else {
      // En producción, cargar archivos locales
      this.electronWindow.loadFile(path.join(__dirname, '../../ui/index.html'));
    }
    
    // Abrir DevTools en desarrollo
    if (process.env.NODE_ENV === 'development') {
      this.electronWindow.webContents.openDevTools();
    }
    
    // Configurar comunicación IPC
    this._setupIPC();
    
    return this.electronWindow;
  }

  /**
   * Configura la comunicación IPC con la interfaz de usuario
   * @private
   */
  _setupIPC() {
    if (!ipcMain) return;
    
    // Manejar solicitudes de proyectos
    ipcMain.handle('get-projects', async () => {
      try {
        const projects = await this.workflowManager.listProjects();
        return { success: true, projects };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
    
    // Manejar creación de proyecto
    ipcMain.handle('create-project', async (event, projectData) => {
      try {
        const project = await this.workflowManager.createProject(projectData);
        return { success: true, project };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
    
    // Manejar obtención de proyecto
    ipcMain.handle('get-project', async (event, projectId) => {
      try {
        const project = await this.workflowManager.getProject(projectId);
        return { success: true, project };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
    
    // Manejar ejecución de flujo de trabajo
    ipcMain.handle('execute-workflow', async (event, projectId, textContent, editData) => {
      try {
        const result = await this.workflowManager.executeWorkflow(projectId, textContent, editData);
        return { success: true, result };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
    
    // Manejar obtención de estado del flujo de trabajo
    ipcMain.handle('get-workflow-status', () => {
      try {
        const status = this.workflowManager.getWorkflowStatus();
        return { success: true, status };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
  }

  /**
   * Middleware para validar autenticación en solicitudes API
   * @private
   * @param {Object} req - Solicitud HTTP
   * @param {Object} res - Respuesta HTTP
   * @param {Function} next - Función siguiente
   */
  _validateAuth(req, res, next) {
    try {
      // En un sistema real, aquí se verificaría el token de autenticación
      // Por ahora, simulamos la validación
      const authValidation = APIValidationUtils.validateAuthHeaders(req.headers);
      
      if (!authValidation.isValid) {
        return res.status(401).json({
          success: false,
          error: 'Autenticación requerida',
          details: authValidation.errors
        });
      }
      
      // Simular usuario autenticado
      req.user = {
        id: 'user-123',
        role: 'admin',
        name: 'Usuario de prueba'
      };
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: 'Error en validación de autenticación'
      });
    }
  }

  /**
   * Middleware para validar permisos de usuario
   * @private
   * @param {string} action - Acción a validar
   * @returns {Function} Middleware
   */
  _validatePermissions(action) {
    return (req, res, next) => {
      try {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            error: 'Usuario no autenticado'
          });
        }
        
        // Validar permisos del usuario
        const permissionValidation = APIValidationUtils.validateUserPermissions(
          req.user,
          action,
          req.resource // Recurso específico si está disponible
        );
        
        if (!permissionValidation.isValid) {
          return res.status(403).json({
            success: false,
            error: 'Permisos insuficientes',
            details: permissionValidation.errors
          });
        }
        
        next();
      } catch (error) {
        return res.status(500).json({
          success: false,
          error: 'Error en validación de permisos'
        });
      }
    };
  }

  /**
   * Middleware para validar parámetros de ruta
   * @private
   * @param {Object} schema - Esquema de validación
   * @returns {Function} Middleware
   */
  _validateRouteParams(schema) {
    return (req, res, next) => {
      try {
        const paramValidation = APIValidationUtils.validateRouteParams(req.params, schema);
        
        if (!paramValidation.isValid) {
          return res.status(400).json({
            success: false,
            error: 'Parámetros de ruta inválidos',
            details: paramValidation.errors
          });
        }
        
        next();
      } catch (error) {
        return res.status(500).json({
          success: false,
          error: 'Error en validación de parámetros de ruta'
        });
      }
    };
  }

  /**
   * Middleware para validar cuerpo de solicitud
   * @private
   * @param {Object} schema - Esquema de validación
   * @returns {Function} Middleware
   */
  _validateRequestBody(schema) {
    return (req, res, next) => {
      try {
        // Verificar que el cuerpo exista para solicitudes POST/PUT
        if ((req.method === 'POST' || req.method === 'PUT') && (!req.body || typeof req.body !== 'object')) {
          return res.status(400).json({
            success: false,
            error: 'Cuerpo de solicitud requerido'
          });
        }
        
        const bodyValidation = APIValidationUtils.validateRequestBody(req.body, schema);
        
        if (!bodyValidation.isValid) {
          return res.status(400).json({
            success: false,
            error: 'Cuerpo de solicitud inválido',
            details: bodyValidation.errors
          });
        }
        
        next();
      } catch (error) {
        return res.status(500).json({
          success: false,
          error: 'Error en validación de cuerpo de solicitud'
        });
      }
    };
  }

  /**
   * Middleware para validar parámetros de consulta
   * @private
   * @param {Object} schema - Esquema de validación
   * @returns {Function} Middleware
   */
  _validateQueryParams(schema) {
    return (req, res, next) => {
      try {
        const queryValidation = APIValidationUtils.validateQueryParams(req.query, schema);
        
        if (!queryValidation.isValid) {
          return res.status(400).json({
            success: false,
            error: 'Parámetros de consulta inválidos',
            details: queryValidation.errors
          });
        }
        
        next();
      } catch (error) {
        return res.status(500).json({
          success: false,
          error: 'Error en validación de parámetros de consulta'
        });
      }
    };
  }

  /**
   * Cierra el controlador de interfaz de usuario
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando controlador de interfaz de usuario...');
      
      // Cerrar servidor web si está activo
      if (this.server) {
        this.server.close();
        this.server = null;
      }
      
      // Cerrar ventana de Electron si está abierta
      if (this.electronWindow) {
        this.electronWindow.destroy();
        this.electronWindow = null;
      }
      
      // Limpiar listeners de IPC
      if (ipcMain) {
        ipcMain.removeAllListeners('get-projects');
        ipcMain.removeAllListeners('create-project');
        ipcMain.removeAllListeners('get-project');
        ipcMain.removeAllListeners('execute-workflow');
        ipcMain.removeAllListeners('get-workflow-status');
      }
      
      this.initialized = false;
      this.isElectronInitialized = false;
      console.log('Controlador de interfaz de usuario cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando controlador de interfaz de usuario:', error);
      throw new Error(`Fallo en cierre del controlador de interfaz de usuario: ${error.message}`);
    }
  }

  /**
   * Inicia la interfaz de usuario con manejo de errores mejorado
   * @returns {Promise<Object>} Estado de la UI
   */
  async start() {
    try {
      if (!this.initialized) {
        throw new Error('Controlador de interfaz de usuario no inicializado');
      }
      
      console.log('Iniciando interfaz de usuario...');
      
      // Iniciar servidor web para servir la UI
      await this._startWebServer();
      
      // Iniciar Electron si es necesario
      if (this.config.uiMode === 'electron') {
        await this._startElectron();
      }
      
      const status = {
        status: 'running',
        url: `http://${this.config.host}:${this.config.port}`,
        mode: this.config.uiMode,
        timestamp: new Date().toISOString()
      };
      
      console.log(`Interfaz de usuario disponible en http://${this.config.host}:${this.config.port}`);
      return status;
    } catch (error) {
      console.error('Error iniciando interfaz de usuario:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`UI no inicializada correctamente: ${error.message}`);
      } else if (error.message.includes('port')) {
        throw new Error(`Puerto ${this.config.port} no disponible: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al iniciar UI: ${error.message}`);
      } else if (error.message.includes('electron')) {
        throw new Error(`Error al iniciar Electron: ${error.message}`);
      }
      
      throw new Error(`Fallo al iniciar interfaz de usuario: ${error.message}`);
    }
  }

  /**
   * Inicia el servidor web para servir la interfaz de usuario con manejo de errores mejorado
   * @private
   * @returns {Promise<void>}
   */
  async _startWebServer() {
    const expressApp = express();
    
    // Middleware para parsear JSON
    expressApp.use(express.json());
    
    // Servir archivos estáticos
    expressApp.use(express.static(path.join(__dirname, '../../ui')));
    
    // API endpoints con validación
    expressApp.get('/api/projects', 
      this._validateAuth.bind(this),
      this._validatePermissions('read-project'),
      this._validateQueryParams({
        types: {
          limit: 'number',
          offset: 'number'
        },
        numberRanges: {
          limit: { min: 1, max: 100 },
          offset: { min: 0 }
        }
      }),
      async (req, res) => {
        try {
          const projects = await this.workflowManager.listProjects();
          res.json({ success: true, projects });
        } catch (error) {
          console.error('Error en endpoint /api/projects:', error);
          res.status(500).json({ success: false, error: error.message });
        }
      }
    );
    
    expressApp.post('/api/projects', 
      this._validateAuth.bind(this),
      this._validatePermissions('create-project'),
      this._validateRequestBody({
        required: ['title'],
        types: {
          title: 'string',
          author: 'string',
          description: 'string'
        }
      }),
      async (req, res) => {
        try {
          const project = await this.workflowManager.createProject(req.body);
          res.json({ success: true, project });
        } catch (error) {
          console.error('Error en endpoint /api/projects:', error);
          res.status(500).json({ success: false, error: error.message });
        }
      }
    );
    
    expressApp.get('/api/projects/:id', 
      this._validateAuth.bind(this),
      this._validatePermissions('read-project'),
      this._validateRouteParams({
        required: ['id'],
        types: {
          id: 'uuid'
        }
      }),
      async (req, res) => {
        try {
          const project = await this.workflowManager.getProject(req.params.id);
          res.json({ success: true, project });
        } catch (error) {
          console.error('Error en endpoint /api/projects/:id:', error);
          if (error.message.includes('not found')) {
            res.status(404).json({ success: false, error: error.message });
          } else {
            res.status(500).json({ success: false, error: error.message });
          }
        }
      }
    );
    
    expressApp.post('/api/workflow/:id/execute', 
      this._validateAuth.bind(this),
      this._validatePermissions('execute-workflow'),
      this._validateRouteParams({
        required: ['id'],
        types: {
          id: 'uuid'
        }
      }),
      this._validateRequestBody({
        required: ['textContent'],
        types: {
          textContent: 'string',
          editData: 'object'
        }
      }),
      async (req, res) => {
        try {
          const result = await this.workflowManager.executeWorkflow(
            req.params.id, 
            req.body.textContent, 
            req.body.editData
          );
          res.json({ success: true, result });
        } catch (error) {
          console.error('Error en endpoint /api/workflow/:id/execute:', error);
          if (error.message.includes('not found')) {
            res.status(404).json({ success: false, error: error.message });
          } else {
            res.status(500).json({ success: false, error: error.message });
          }
        }
      }
    );
    
    expressApp.get('/api/workflow/status', 
      this._validateAuth.bind(this),
      this._validatePermissions('read-workflow-status'),
      (req, res) => {
        try {
          const status = this.workflowManager.getWorkflowStatus();
          res.json({ success: true, status });
        } catch (error) {
          console.error('Error en endpoint /api/workflow/status:', error);
          res.status(500).json({ success: false, error: error.message });
        }
      }
    );
    
    // Servir la aplicación de React en todas las demás rutas
    expressApp.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../../ui/index.html'));
    });
    
    // Crear servidor HTTP
    this.server = http.createServer(expressApp);
    
    // Iniciar servidor
    return new Promise((resolve, reject) => {
      this.server.listen(this.config.port, this.config.host, () => {
        console.log(`Servidor web iniciado en http://${this.config.host}:${this.config.port}`);
        resolve();
      }).on('error', (error) => {
        console.error('Error iniciando servidor web:', error);
        if (error.code === 'EADDRINUSE') {
          reject(new Error(`Puerto ${this.config.port} ya está en uso: ${error.message}`));
        } else {
          reject(new Error(`Error al iniciar servidor web: ${error.message}`));
        }
      });
    });
  }

  /**
   * Inicia la interfaz de usuario de Electron con manejo de errores mejorado
   * @private
   * @returns {Promise<void>}
   */
  async _startElectron() {
    if (!this.isElectronInitialized) {
      throw new Error('Electron no inicializado');
    }
    
    try {
      // Esperar a que la aplicación de Electron esté lista
      if (app.isReady()) {
        await this._createElectronWindow();
      } else {
        app.on('ready', async () => {
          await this._createElectronWindow();
        });
      }
    } catch (error) {
      console.error('Error iniciando Electron:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('window')) {
        throw new Error(`Error al crear ventana de Electron: ${error.message}`);
      } else if (error.message.includes('ipc')) {
        throw new Error(`Error en comunicación IPC: ${error.message}`);
      }
      
      throw new Error(`Error al iniciar Electron: ${error.message}`);
    }
  }

  /**
   * Crea una ventana de Electron con manejo de errores mejorado
   * @private
   * @returns {Promise<BrowserWindow>}
   */
  async _createElectronWindow() {
    if (!this.isElectronInitialized) {
      throw new Error('Electron no inicializado');
    }
    
    try {
      // Crear ventana de navegador
      this.electronWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
          preload: path.join(__dirname, '../preload.js') // Archivo preload para comunicación segura
        }
      });
      
      // Cargar la interfaz de usuario
      if (process.env.NODE_ENV === 'development') {
        this.electronWindow.loadURL(`http://${this.config.host}:${this.config.port}`);
      } else {
        // En producción, cargar archivos locales
        this.electronWindow.loadFile(path.join(__dirname, '../../ui/index.html'));
      }
      
      // Abrir DevTools en desarrollo
      if (process.env.NODE_ENV === 'development') {
        this.electronWindow.webContents.openDevTools();
      }
      
      // Configurar comunicación IPC
      this._setupIPC();
      
      return this.electronWindow;
    } catch (error) {
      console.error('Error creando ventana de Electron:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('load')) {
        throw new Error(`Error al cargar interfaz de usuario en Electron: ${error.message}`);
      } else if (error.message.includes('webPreferences')) {
        throw new Error(`Error en configuración de ventana de Electron: ${error.message}`);
      }
      
      throw new Error(`Error al crear ventana de Electron: ${error.message}`);
    }
  }

  /**
   * Configura la comunicación IPC con la interfaz de usuario con manejo de errores mejorado
   * @private
   */
  _setupIPC() {
    if (!ipcMain) return;
    
    try {
      // Manejar solicitudes de proyectos
      ipcMain.handle('get-projects', async () => {
        try {
          const projects = await this.workflowManager.listProjects();
          return { success: true, projects };
        } catch (error) {
          console.error('Error en IPC get-projects:', error);
          return { success: false, error: error.message };
        }
      });
      
      // Manejar creación de proyecto
      ipcMain.handle('create-project', async (event, projectData) => {
        try {
          const project = await this.workflowManager.createProject(projectData);
          return { success: true, project };
        } catch (error) {
          console.error('Error en IPC create-project:', error);
          return { success: false, error: error.message };
        }
      });
      
      // Manejar obtención de proyecto
      ipcMain.handle('get-project', async (event, projectId) => {
        try {
          const project = await this.workflowManager.getProject(projectId);
          return { success: true, project };
        } catch (error) {
          console.error('Error en IPC get-project:', error);
          if (error.message.includes('not found')) {
            return { success: false, error: error.message };
          }
          return { success: false, error: error.message };
        }
      });
      
      // Manejar ejecución de flujo de trabajo
      ipcMain.handle('execute-workflow', async (event, projectId, textContent, editData) => {
        try {
          const result = await this.workflowManager.executeWorkflow(projectId, textContent, editData);
          return { success: true, result };
        } catch (error) {
          console.error('Error en IPC execute-workflow:', error);
          if (error.message.includes('not found')) {
            return { success: false, error: error.message };
          }
          return { success: false, error: error.message };
        }
      });
      
      // Manejar obtención de estado del flujo de trabajo
      ipcMain.handle('get-workflow-status', () => {
        try {
          const status = this.workflowManager.getWorkflowStatus();
          return { success: true, status };
        } catch (error) {
          console.error('Error en IPC get-workflow-status:', error);
          return { success: false, error: error.message };
        }
      });
    } catch (error) {
      console.error('Error configurando IPC:', error);
      throw new Error(`Error al configurar comunicación IPC: ${error.message}`);
    }
  }

  /**
   * Obtiene el estado de la interfaz de usuario
   * @returns {Object} Estado de la UI
   */
  getStatus() {
    return {
      initialized: this.initialized,
      port: this.config.port,
      host: this.config.host,
      mode: this.config.uiMode,
      serverRunning: !!this.server,
      electronWindowOpen: !!this.electronWindow
    };
  }

  /**
   * Actualiza la configuración de la UI
   * @param {Object} newConfig - Nueva configuración
   */
  updateConfig(newConfig) {
    if (!newConfig || typeof newConfig !== 'object') {
      throw new Error('Configuración inválida: se requiere un objeto');
    }
    
    // Solo actualizar si no está inicializado para evitar problemas
    if (this.initialized) {
      console.warn('No se puede actualizar la configuración mientras la UI está inicializada');
      return;
    }
    
    this.config = {
      ...this.config,
      ...newConfig
    };
  }
  
  /**
   * Verifica si el controlador está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Ejecuta una operación opcional con degradación elegante
   * @param {Function} operation - Operación opcional
   * @param {string} featureName - Nombre de la característica opcional
   * @param {any} defaultValue - Valor por defecto si la operación falla
   * @param {number} timeoutMs - Tiempo máximo de espera en ms
   * @returns {Promise<any>} Resultado de la operación o valor por defecto
   */
  async executeOptionalFeature(operation, featureName, defaultValue = null, timeoutMs = this.config.optionalFeatureTimeout) {
    // Verificar si las características opcionales están habilitadas
    if (!this.config.enableOptionalFeatures) {
      console.debug(`Característica opcional ${featureName} deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    // Verificar si esta característica específica está deshabilitada
    if (this.optionalFeaturesStatus.has(featureName) && 
        this.optionalFeaturesStatus.get(featureName) === 'disabled') {
      console.debug(`Característica opcional ${featureName} específicamente deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    try {
      // Ejecutar con timeout
      const result = await Promise.race([
        operation(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), timeoutMs)
        )
      ]).catch(() => defaultValue);
      
      // Marcar característica como disponible
      this.optionalFeaturesStatus.set(featureName, 'available');
      return result;
    } catch (error) {
      // Marcar característica como fallida
      this.optionalFeaturesStatus.set(featureName, 'failed');
      console.warn(`Característica opcional ${featureName} fallida, usando valor por defecto: ${error.message}`);
      return defaultValue;
    }
  }

  /**
   * Deshabilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a deshabilitar
   */
  disableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'disabled');
    console.log(`Característica opcional ${featureName} deshabilitada`);
  }

  /**
   * Habilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a habilitar
   */
  enableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'available');
    console.log(`Característica opcional ${featureName} habilitada`);
  }

  /**
   * Obtiene el estado de las características opcionales
   * @returns {Map} Estado de las características opcionales
   */
  getOptionalFeaturesStatus() {
    return new Map(this.optionalFeaturesStatus);
  }
}

module.exports = UIModule;