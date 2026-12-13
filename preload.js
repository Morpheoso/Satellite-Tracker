// preload.js — a small, safe bridge between the tracker page and the app.
// The page can only use the functions listed here.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('trackerApp', {
  getSettings: () => ipcRenderer.sendSync('get-settings'),
  saveSettings: (changes) => ipcRenderer.send('save-settings', changes),
  openWidget: () => ipcRenderer.send('open-widget'),
  showWidgetMenu: () => ipcRenderer.send('widget-menu'),
  dragStart: (x, y) => ipcRenderer.send('drag-start', { x, y }),
  dragMove: (x, y) => ipcRenderer.send('drag-move', { x, y }),
  dragEnd: () => ipcRenderer.send('drag-end'),
  setIgnoreMouse: (ignore) => ipcRenderer.send('ignore-mouse', ignore),
  onCommand: (callback) => ipcRenderer.on('command', (_event, cmd) => callback(cmd)),
});
