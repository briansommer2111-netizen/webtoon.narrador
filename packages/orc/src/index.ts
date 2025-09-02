// src/index.ts
// Punto de entrada principal del módulo OrC (Orquestador Central)

import { WorkflowManager } from './core/workflow-manager';
import { UIModule } from './core/ui-controller';
import { ModuleCoordinator } from './core/module-coordinator';
import { TSPM } from '@webtoon-narrador/tspm';

// Adaptadores
import { SPMAdapter } from './adapters/spm-adapter';
import { REyGAdapter } from './adapters/reyg-adapter';
import { GCMAdapter } from './adapters/gcm-adapter';
import { EmVAdapter } from './adapters/emv-adapter';
import { RECMAdapter } from './adapters/recm-adapter';
import { TSPMAdapter } from './adapters/tspm-adapter';

interface ModuleConfig {
  spmConfig?: any;
  moduleConfig?: any;
  workflowConfig?: any;
  uiConfig?: any;
}

interface Adapters {
  tspmAdapter: TSPMAdapter;
  spmModuleAdapter: SPMAdapter;
  reygAdapter: REyGAdapter;
  gcmAdapter: GCMAdapter;
  emvAdapter: EmVAdapter;
  recmAdapter: RECMAdapter;
}

class OrCModule {
  private workflowManager: WorkflowManager | null = null;
  private uiController: UIModule | null = null;
  private moduleCoordinator: ModuleCoordinator | null = null;
  private spmAdapter: TSPM | null = null;
  private initialized: boolean = false;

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
   * @param config - Configuración del módulo
   * @returns Promise<void>
   */
  async initialize(config: ModuleConfig = {}): Promise<void> {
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
      const adapters: Adapters = await this.initializeAdapters(config.moduleConfig || {});
      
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
    } catch (error: any) {
      console.error('Error inicializando módulo OrC:', error);
      throw new Error(`Fallo en inicialización del módulo OrC: ${error.message}`);
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   * @returns Promise<void>
   */
  async close(): Promise<void> {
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
          } catch (closeError: any) {
            console.warn('Error al cerrar componente (continuando con el cierre):', closeError);
          }
        }
      }
      
      this.initialized = false;
      console.log('Módulo OrC cerrado correctamente');
    } catch (error: any) {
      console.error('Error cerrando módulo OrC:', error);
      throw new Error(`Fallo en cierre del módulo OrC: ${error.message}`);
    }
  }

  /**
   * Inicia la interfaz de usuario
   * @returns Promise<Object> Resultado del inicio
   */
  async startUI(): Promise<any> {
    try {
      if (!this.initialized) {
        throw new Error('Módulo OrC no inicializado');
      }
      
      if (!this.uiController) {
        throw new Error('UI Controller no disponible');
      }
      
      return await this.uiController.start();
    } catch (error: any) {
      console.error('Error iniciando interfaz de usuario:', error);
      throw new Error(`Fallo al iniciar interfaz de usuario: ${error.message}`);
    }
  }

  /**
   * Verifica si el módulo está inicializado
   * @returns boolean Estado de inicialización
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  // Getters para acceder a los componentes
  getWorkflowManager(): WorkflowManager | null {
    return this.workflowManager;
  }

  getUIController(): UIModule | null {
    return this.uiController;
  }

  getModuleCoordinator(): ModuleCoordinator | null {
    return this.moduleCoordinator;
  }

  getSPMAdapter(): TSPM | null {
    return this.spmAdapter;
  }

  /**
   * Inicializa los adaptadores de módulos
   * @param config - Configuración de módulos
   * @returns Promise<Object> Adaptadores inicializados
   */
  private async initializeAdapters(config: any = {}): Promise<Adapters> {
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
    } catch (error: any) {
      console.error('Error inicializando adaptadores de módulos:', error);
      throw new Error(`Fallo en inicialización de adaptadores: ${error.message}`);
    }
  }
}

export { OrCModule };