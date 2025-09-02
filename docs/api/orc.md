# API del Módulo OrC (Orquestador Central)

## Descripción

OrC (Orquestador Central) es el módulo que coordina todos los componentes del sistema Webtoon Narrador y proporciona una interfaz de usuario tipo IDE para la creación de webtoons narrados.

## Instalación

```bash
npm install @webtoon-narrador/orc
```

## Uso Básico

```javascript
const { OrCModule } = require('@webtoon-narrador/orc');

// Crear instancia
const orc = new OrCModule();

// Inicializar
await orc.initialize({
  spmConfig: { /* configuración de TSPM */ },
  moduleConfig: { /* configuración de módulos */ },
  workflowConfig: { /* configuración de flujos de trabajo */ },
  uiConfig: { /* configuración de UI */ }
});

// Usar funcionalidades
const workflowManager = orc.getWorkflowManager();
const projects = await workflowManager.listProjects();

// Cerrar
await orc.close();
```

## Clase OrCModule

### Constructor

```javascript
const orc = new OrCModule();
```

### Métodos

#### initialize(config)
Inicializa el módulo OrC con la configuración especificada.

**Parámetros:**
- `config` (Object): Configuración del módulo
  - `spmConfig` (Object): Configuración de TSPM
  - `moduleConfig` (Object): Configuración de adaptadores de módulos
  - `workflowConfig` (Object): Configuración de flujos de trabajo
  - `uiConfig` (Object): Configuración de la interfaz de usuario

**Retorna:** Promise<void>

```javascript
await orc.initialize({
  spmConfig: {
    cacheEnabled: true,
    loggingEnabled: true
  },
  moduleConfig: {
    reyg: { timeout: 30000 },
    gcm: { timeout: 60000 }
  },
  workflowConfig: {},
  uiConfig: {
    port: 3000
  }
});
```

#### close()
Cierra todas las conexiones y recursos del módulo.

**Retorna:** Promise<void>

```javascript
await orc.close();
```

#### startUI()
Inicia la interfaz de usuario de la aplicación Electron.

**Retorna:** Promise<void>

```javascript
await orc.startUI();
```

#### Getters

- `getWorkflowManager()` - Retorna el gestor de flujos de trabajo
- `getUIController()` - Retorna el controlador de interfaz de usuario
- `getModuleCoordinator()` - Retorna el coordinador de módulos
- `getSPMAdapter()` - Retorna el adaptador SPM

## Componentes Principales

### WorkflowManager
Gestiona los flujos de trabajo del sistema.

#### Métodos

##### createProject(projectData)
Crea un nuevo proyecto.

**Parámetros:**
- `projectData` (Object): Datos del proyecto
  - `name` (string): Nombre del proyecto
  - `description` (string): Descripción del proyecto

**Retorna:** Promise<Object> - Datos del proyecto creado

```javascript
const project = await workflowManager.createProject({
  name: 'Mi Webtoon',
  description: 'Mi primera historia'
});
```

##### listProjects()
Obtiene la lista de todos los proyectos.

**Retorna:** Promise<Array> - Lista de proyectos

```javascript
const projects = await workflowManager.listProjects();
```

##### getProject(projectId)
Obtiene los detalles de un proyecto específico.

**Parámetros:**
- `projectId` (string): ID del proyecto

**Retorna:** Promise<Object> - Datos del proyecto

```javascript
const project = await workflowManager.getProject('project-123');
```

##### processText(projectId, textContent)
Procesa texto para extracción de entidades y guionizado.

**Parámetros:**
- `projectId` (string): ID del proyecto
- `textContent` (string): Contenido del texto a procesar

**Retorna:** Promise<Object> - Resultados del procesamiento

```javascript
const result = await workflowManager.processText('project-123', 'Texto a procesar...');
```

### ModuleCoordinator
Coordina la interacción entre módulos.

#### Métodos

##### executeWorkflow(workflowName, params)
Ejecuta un flujo de trabajo específico.

**Parámetros:**
- `workflowName` (string): Nombre del flujo de trabajo
- `params` (Object): Parámetros del flujo de trabajo

**Retorna:** Promise<Object> - Resultados del flujo de trabajo

```javascript
const result = await moduleCoordinator.executeWorkflow('text-processing', {
  projectId: 'project-123',
  text: 'Texto a procesar'
});
```

### UIController
Controla la interfaz de usuario de la aplicación.

#### Métodos

##### start()
Inicia la interfaz de usuario.

**Retorna:** Promise<void>

```javascript
await uiController.start();
```

##### showNotification(message, type)
Muestra una notificación en la interfaz de usuario.

**Parámetros:**
- `message` (string): Mensaje de la notificación
- `type` (string): Tipo de notificación ('info', 'success', 'warning', 'error')

**Retorna:** void

```javascript
uiController.showNotification('Proceso completado', 'success');
```

## Adaptadores de Módulos

### TSPMAdapter
Adaptador para comunicación con TSPM.

### GCMAdapter
Adaptador para el Gestor de Contenido Multimedia.

### REyGAdapter
Adaptador para Reconocimiento de Entidades y Guionizado.

### EMVAdapter
Adaptador para Ensamblador de Videos.

### RECMAdapter
Adaptador para Reensamblador y Editor de Contenido Multimedia.

## Chatbot

### LMStudioClient
Cliente API para LMStudio con modelo Mistral 7B.

#### Métodos

##### sendMessage(prompt, options)
Envía un mensaje al modelo Mistral 7B.

**Parámetros:**
- `prompt` (string): Prompt para el modelo
- `options` (Object): Opciones adicionales
  - `temperature` (number): Temperatura del modelo (0-1)
  - `maxTokens` (number): Máximo número de tokens

**Retorna:** Promise<string> - Respuesta del modelo

```javascript
const response = await lmstudioClient.sendMessage('Hola, ¿cómo estás?', {
  temperature: 0.7,
  maxTokens: 1024
});
```

##### isAvailable()
Verifica si el servicio LMStudio está disponible.

**Retorna:** Promise<boolean> - Estado de disponibilidad

```javascript
const available = await lmstudioClient.isAvailable();
```

## Manejo de Errores

Todos los métodos lanzan errores que pueden ser capturados:

```javascript
try {
  const project = await workflowManager.createProject(invalidData);
} catch (error) {
  console.error('Error:', error.message);
  // Manejar el error apropiadamente
}
```

## Configuración

### Variables de Entorno

```env
# Configuración del servidor
ORC_PORT=3000
ORC_HOST=localhost

# Configuración de TSPM
ORC_TSPM_CACHE_ENABLED=true
ORC_TSPM_LOGGING_ENABLED=true

# Configuración del chatbot
ORC_LMSTUDIO_BASE_URL=http://localhost:1234
ORC_LMSTUDIO_MODEL=mistral-7b-instruct

# Configuración de recursos
ORC_MAX_CONCURRENT=4
```

### Configuración por Defecto

```javascript
const defaultConfig = {
  server: {
    port: 3000,
    host: 'localhost'
  },
  tspm: {
    cacheEnabled: true,
    loggingEnabled: true
  },
  chatbot: {
    lmstudio: {
      baseUrl: 'http://localhost:1234',
      model: 'mistral-7b-instruct',
      timeout: 30000
    }
  },
  modules: {
    reyg: { timeout: 30000 },
    gcm: { timeout: 60000 },
    emv: { timeout: 120000 },
    recm: { timeout: 60000 }
  }
};
```

## Eventos

OrC emite eventos para monitoreo:

```javascript
// En el proceso principal de Electron
ipcMain.handle('orc-initialize', async () => {
  // Manejar inicialización
});

ipcMain.handle('orc-create-project', async (event, projectData) => {
  // Manejar creación de proyecto
});

ipcMain.handle('orc-process-text', async (event, projectId, textContent) => {
  // Manejar procesamiento de texto
});
```

## Integración con Electron

### Archivo principal (main.js)

```javascript
const { app, BrowserWindow, ipcMain } = require('electron');
const { OrCModule } = require('./src/index');

let mainWindow;
let orcModule;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  
  mainWindow.loadFile('index.html');
}

app.whenReady().then(async () => {
  await createWindow();
});

ipcMain.handle('orc-initialize', async () => {
  orcModule = new OrCModule();
  await orcModule.initialize(config);
  return { success: true };
});
```

## Ejemplos

### Crear y procesar un proyecto

```javascript
const { OrCModule } = require('@webtoon-narrador/orc');

async function ejemploCompleto() {
  const orc = new OrCModule();
  
  try {
    // Inicializar OrC
    await orc.initialize({
      spmConfig: {},
      moduleConfig: {},
      workflowConfig: {},
      uiConfig: {}
    });
    
    // Crear proyecto
    const workflowManager = orc.getWorkflowManager();
    const project = await workflowManager.createProject({
      name: 'Ejemplo Webtoon',
      description: 'Proyecto de ejemplo'
    });
    
    // Procesar texto
    const text = 'Texto de ejemplo para procesar...';
    const result = await workflowManager.processText(project.id, text);
    
    console.log('Resultado:', result);
    
    // Cerrar OrC
    await orc.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

ejemploCompleto();
```