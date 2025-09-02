const { contextBridge, ipcRenderer } = require('electron');

console.log('Preload script is running!'); // Keep this for confirmation

contextBridge.exposeInMainWorld('electronAPI', {
  ipcRenderer: ipcRenderer,
  // You can expose other Electron APIs here if needed
});