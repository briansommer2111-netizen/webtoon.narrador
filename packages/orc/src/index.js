// src/index.js
// Punto de entrada principal del módulo OrC (Orquestador Central)

const WorkflowManager = require('./core/workflow-manager');
const UIModule = require('./core/ui-controller');
const ModuleCoordinator = require('./core/module-coordinator');
const { TSPM } = require('@webtoon-narrador/tspm');

// Adaptadores
const SPMAdapter = require('./adapters/spm-adapter');
const REyGAdapter = require('./adapters/reyg-adapter');
const GCMAdapter = require('./adapters/gcm-adapter');
const EmVAdapter = require('./adapters/emv-adapter');
const RECMAdapter = require('./adapters/recm-adapter');
const TSPMAdapter = require('./adapters/tspm-adapter');

class OrCModule {
  /**
   * Constructor del módulo OrC
   */
  constructor() {
    this.workflowManager = null;
    this.uiController = null;
    this.moduleCoordinator = null;
    this.spmAdapter = null;
    this.initialized = false;
  }

  /**
   * Inicializa el módulo OrC
   * @param {Object} config - Configuración del módulo
   * @returns {Promise<void>}
   */
  async initialize(config = {}) {
    try {
      console.log('Inicializando módulo OrC (Orquestador Central)...');
      
      // Validar configuración
      if (typeof config !== 'object') {
        throw new Error('Configuración inválida: se requiere un objeto');
      }
      
      // Inicializar adaptador SPM a través de TSPM
      this.spmAdapter = new TSPM(config.spmConfig || {});
      
      if (!this.spmAdapter || typeof this.spmAdapter.initialize !== 'function') {
        throw new Error('Falló la inicialización del adaptador SPM');
      }
      
      await this.spmAdapter.initialize();
      
      // Inicializar adaptadores de módulos
      const adapters = await this.initializeAdapters(config.moduleConfig || {});
      
      // Inicializar coordinador de módulos
      this.moduleCoordinator = new ModuleCoordinator(adapters, config.moduleConfig || {});
      await this.moduleCoordinator.initialize();
      
      // Inicializar gestor de flujo de trabajo
      this.workflowManager = new WorkflowManager(this.moduleCoordinator, config.workflowConfig || {});
      await this.workflowManager.initialize();
      
      // Inicializar controlador de interfaz de usuario
      this.uiController = new UIModule(this.workflowManager, config.uiConfig || {});
      await this.uiController.initialize();
      
      this.initialized = true;
      console.log('Módulo OrC inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando módulo OrC:', error);
      throw new Error(`Fallo en inicialización del módulo OrC: ${error.message}`);
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando módulo OrC...');
      
      // Cerrar componentes en orden inverso
      const components = [
        this.uiController,
        this.workflowManager,
        this.moduleCoordinator,
        this.spmAdapter
      ];
      
      for (const component of components) {
        if (component && typeof component.close === 'function') {
          try {
            await component.close();
          } catch (closeError) {
            console.warn('Error al cerrar componente (continuando con el cierre):', closeError);
          }
        }
      }
      
      this.initialized = false;
      console.log('Módulo OrC cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando módulo OrC:', error);
      throw new Error(`Fallo en cierre del módulo OrC: ${error.message}`);
    }
  }

  /**
   * Inicia la interfaz de usuario
   * @returns {Promise<Object>} Resultado del inicio
   */
  async startUI() {
    try {
      if (!this.initialized) {
        throw new Error('Módulo OrC no inicializado');
      }
      
      if (!this.uiController) {
        throw new Error('UI Controller no disponible');
      }
      
      return await this.uiController.start();
    } catch (error) {
      console.error('Error iniciando interfaz de usuario:', error);
      throw new Error(`Fallo al iniciar interfaz de usuario: ${error.message}`);
    }
  }

  /**
   * Verifica si el módulo está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isInitialized() {
    return this.initialized;
  }

  // Getters para acceder a los componentes
  getWorkflowManager() {
    return this.workflowManager;
  }

  getUIController() {
    return this.uiController;
  }

  getModuleCoordinator() {
    return this.moduleCoordinator;
  }

  getSPMAdapter() {
    return this.spmAdapter;
  }

  /**
   * Inicializa los adaptadores de módulos
   * @param {Object} config - Configuración de módulos
   * @returns {Promise<Object>} Adaptadores inicializados
   */
  async initializeAdapters(config = {}) {
    try {
      console.log('Inicializando adaptadores de módulos...');
      
      if (!this.spmAdapter) {
        throw new Error('Adaptador SPM no disponible');
      }
      
      // Inicializar adaptador TSPM
      const tspmAdapter = new TSPMAdapter(this.spmAdapter, config.tspm || {});
      await tspmAdapter.initialize();
      
      // Inicializar adaptadores de módulos
      const spmModuleAdapter = new SPMAdapter(tspmAdapter, config.spm || {});
      const reygAdapter = new REyGAdapter(tspmAdapter, config.reyg || {});
      const gcmAdapter = new GCMAdapter(tspmAdapter, config.gcm || {});
      const emvAdapter = new EmVAdapter(tspmAdapter, config.emv || {});
      const recmAdapter = new RECMAdapter(tspmAdapter, config.recm || {});
      
      // Inicializar adaptadores en paralelo
      await Promise.all([
        spmModuleAdapter.initialize ? spmModuleAdapter.initialize() : Promise.resolve(),
        reygAdapter.initialize(),
        gcmAdapter.initialize(),
        emvAdapter.initialize(),
        recmAdapter.initialize()
      ]);
      
      console.log('Adaptadores de módulos inicializados correctamente');
      
      return {
        tspmAdapter,
        spmModuleAdapter,
        reygAdapter,
        gcmAdapter,
        emvAdapter,
        recmAdapter
      };
    } catch (error) {
      console.error('Error inicializando adaptadores de módulos:', error);
      throw new Error(`Fallo en inicialización de adaptadores: ${error.message}`);
    }
  }
}

module.exports = { OrCModule };