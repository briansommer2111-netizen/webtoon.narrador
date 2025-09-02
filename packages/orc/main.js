// main.js
// Punto de entrada principal para la aplicación Electron

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { OrCModule } = require('./src/index');
const { getConfig } = require('./src/config/orc-config');

// Mantener una referencia global a la ventana para evitar que sea recolectada
let mainWindow;
let orcModule;

// Configuración de la aplicación
const config = getConfig();

async function createWindow() {
  // Crear la ventana del navegador
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false, // Set to false when using contextIsolation and preload
      contextIsolation: true, // Enable context isolation for security
      preload: path.join(app.getPath('appPath'), 'preload.js')
    },
    icon: path.join(__dirname, 'assets', 'icon.png')
  });

  // Cargar la interfaz de usuario
  if (process.env.NODE_ENV === 'development') {
    // En desarrollo, cargar desde el servidor de desarrollo
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    // En producción, cargar el archivo HTML construido
    mainWindow.loadFile('index.html');
  }

  // Manejar el cierre de la ventana
  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

async function initializeOrC() {
  try {
    console.log('Inicializando módulo OrC...');
    
    // Inicializar el módulo OrC
    orcModule = new OrCModule();
    await orcModule.initialize({
      spmConfig: config.tspm,
      moduleConfig: config.modules,
      workflowConfig: config.workflow,
      uiConfig: config.server
    });
    
    console.log('Módulo OrC inicializado correctamente');
    
    // Enviar mensaje a la ventana indicando que OrC está listo
    if (mainWindow) {
      mainWindow.webContents.send('orc-ready', { status: 'initialized' });
    }
  } catch (error) {
    console.error('Error inicializando OrC:', error);
    
    // Enviar mensaje de error a la ventana
    if (mainWindow) {
      mainWindow.webContents.send('orc-error', { error: error.message });
    }
  }
}

// Cuando Electron haya terminado la inicialización y esté listo para crear ventanas del navegador
app.whenReady().then(async () => {
  await initializeOrC();
  await createWindow();
  
  app.on('activate', function () {
    // En macOS es común volver a crear una ventana en la aplicación cuando el
    // ícono del dock es clickeado y no hay otras ventanas abiertas.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Salir cuando todas las ventanas estén cerradas, excepto en macOS
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Manejar mensajes IPC desde el renderer process
ipcMain.handle('orc-initialize', async () => {
  try {
    if (!orcModule) {
      await initializeOrC();
    }
    return { success: true, message: 'OrC inicializado correctamente' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('orc-create-project', async (event, projectData) => {
  try {
    if (!orcModule) {
      throw new Error('OrC module not initialized');
    }
    
    const workflowManager = orcModule.getWorkflowManager();
    const project = await workflowManager.createProject(projectData);
    
    return { success: true, project };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('orc-process-text', async (event, projectId, textContent) => {
  try {
    if (!orcModule) {
      throw new Error('OrC module not initialized');
    }
    
    const workflowManager = orcModule.getWorkflowManager();
    const result = await workflowManager.processText(projectId, textContent);
    
    return { success: true, result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('orc-get-projects', async () => {
  try {
    if (!orcModule) {
      throw new Error('OrC module not initialized');
    }
    
    const workflowManager = orcModule.getWorkflowManager();
    const projects = await workflowManager.listProjects();
    
    return { success: true, projects };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('orc-get-project', async (event, projectId) => {
  try {
    if (!orcModule) {
      throw new Error('OrC module not initialized');
    }
    
    const workflowManager = orcModule.getWorkflowManager();
    const project = await workflowManager.getProject(projectId);
    
    return { success: true, project };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('orc:save-project', async (event, projectId, projectData) => {
  try {
    if (!orcModule) {
      throw new Error('OrC module not initialized');
    }
    
    const workflowManager = orcModule.getWorkflowManager();
    // Assuming workflowManager has a saveProject method
    const project = await workflowManager.saveProject(projectId, projectData); 
    
    return { success: true, project };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Manejar comandos del chatbot
ipcMain.handle('orc-chatbot-message', async (event, message, context) => {
  try {
    if (!orcModule) {
      throw new Error('OrC module not initialized');
    }
    
    // En una implementación real, aquí se procesaría el mensaje con el chatbot
    // Por ahora, simulamos una respuesta
    const response = `Entendido. Has enviado: "${message}". En una implementación completa, esto se procesaría con Mistral 7B.`;
    
    return { success: true, response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

console.log('Aplicación OrC iniciada');