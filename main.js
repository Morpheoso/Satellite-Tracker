// main.js — runs the app. It can show the tracker two ways:
//   1. the full app window, and
//   2. a desktop widget: just the globe and satellites, no border, see-through background.
// Your choices (view, speed, Starlink, widget size and spot) are saved in settings.json.
const { app, BrowserWindow, Menu, session, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const TRACKER_FILE = path.join(__dirname, 'tracker.html');
const PRELOAD_FILE = path.join(__dirname, 'preload.js');
const ICON_FILE = path.join(__dirname, 'icon.png');
const SETTINGS_FILE = path.join(app.getPath('userData'), 'settings.json');

// ---------- Settings ----------
const DEFAULTS = {
  launchMode: 'app',       // 'app' or 'widget'
  view: null,              // where the camera is looking
  speed: 1, paused: false,
  starlink: false, active: false,
  theme: 'default',        // widget color theme
  widget: { size: 400, x: null, y: null, onTop: false },
};
let settings = loadSettings();

function loadSettings() {
  try {
    const s = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
    return { ...DEFAULTS, ...s, widget: { ...DEFAULTS.widget, ...(s.widget || {}) } };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
}
function saveSettings() {
  try { fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2)); }
  catch (err) { console.error('Could not save settings', err); }
}

// ---------- Windows ----------
let mainWin = null;
let widgetWin = null;

// Keep every window on the tracker only: no links, pop-ups or other pages.
function lockToTracker(win) {
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());
}

function createMainWindow() {
  if (mainWin) { mainWin.show(); mainWin.focus(); return; }
  mainWin = new BrowserWindow({
    width: 1280, height: 800,
    title: 'Satellite Tracker',
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    icon: ICON_FILE,
    webPreferences: { preload: PRELOAD_FILE },
  });
  mainWin.loadFile(TRACKER_FILE);
  lockToTracker(mainWin);
  mainWin.on('closed', () => { mainWin = null; });
}

function createWidgetWindow() {
  if (widgetWin) { widgetWin.show(); return; }
  const size = settings.widget.size;
  let { x, y } = settings.widget;
  // First time, or the saved spot is off-screen (e.g. a monitor was unplugged): top-right corner
  const visible = x != null && screen.getAllDisplays().some(d => {
    const a = d.workArea;
    return x < a.x + a.width - 50 && x + size > a.x + 50 && y < a.y + a.height - 50 && y + size > a.y + 50;
  });
  if (!visible) {
    const a = screen.getPrimaryDisplay().workArea;
    x = a.x + a.width - size - 40;
    y = a.y + 40;
  }
  widgetWin = new BrowserWindow({
    x, y, width: size, height: size,
    frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false,
    resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
    skipTaskbar: true,
    title: 'Satellite Tracker Widget',
    icon: ICON_FILE,
    webPreferences: { preload: PRELOAD_FILE, backgroundThrottling: false },
  });
  widgetWin.setAlwaysOnTop(settings.widget.onTop, 'floating');
  widgetWin.loadFile(TRACKER_FILE, { query: { mode: 'widget' } });
  lockToTracker(widgetWin);
  widgetWin.on('moved', saveWidgetSpot);
  widgetWin.on('closed', () => { widgetWin = null; });
}

function saveWidgetSpot() {
  if (!widgetWin) return;
  const b = widgetWin.getBounds();
  settings.widget.x = b.x;
  settings.widget.y = b.y;
  saveSettings();
}

// Open the new window first, then close the old one (so the app doesn't quit in between)
function switchToWidget() { createWidgetWindow(); if (mainWin) mainWin.close(); }
function switchToApp() { createMainWindow(); if (widgetWin) widgetWin.close(); }

// ---------- Widget right-click menu ----------
function sendToWidget(cmd) { if (widgetWin) widgetWin.webContents.send('command', cmd); }

function setWidgetSize(size) {
  settings.widget.size = size;
  if (widgetWin) {
    const b = widgetWin.getBounds();
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2; // grow/shrink around the middle
    widgetWin.setBounds({ x: Math.round(cx - size / 2), y: Math.round(cy - size / 2), width: size, height: size });
    saveWidgetSpot();
  }
  saveSettings();
}

function setSpeed(speed) {
  if (speed === 0) settings.paused = true;
  else { settings.paused = false; settings.speed = speed; }
  saveSettings();
  sendToWidget({ type: 'speed', speed: settings.speed, paused: settings.paused });
}

function setOnTop(onTop) {
  settings.widget.onTop = onTop;
  saveSettings();
  if (widgetWin) widgetWin.setAlwaysOnTop(onTop, 'floating');
}

ipcMain.on('widget-menu', () => {
  if (!widgetWin) return;
  const s = settings;
  const sizes = [['Small', 250], ['Medium', 400], ['Large', 600], ['Extra large', 800]];
  const speeds = [['Paused', 0], ['1× (real time)', 1], ['10×', 10], ['60×', 60], ['600×', 600]];
  Menu.buildFromTemplate([
    { label: 'Size', submenu: sizes.map(([label, v]) => ({
      label, type: 'radio', checked: s.widget.size === v, click: () => setWidgetSize(v) })) },
    { label: 'Speed', submenu: speeds.map(([label, v]) => ({
      label, type: 'radio', checked: v === 0 ? s.paused : (!s.paused && s.speed === v), click: () => setSpeed(v) })) },
    { label: 'Theme', submenu: [['Default', 'default'], ['Matrix', 'matrix'], ['Cyberpunk', 'cyberpunk'], ['Retro', 'retro']]
      .map(([label, v]) => ({ label, type: 'radio', checked: (s.theme || 'default') === v, click: () => {
        s.theme = v; saveSettings(); sendToWidget({ type: 'theme', value: v }); } })) },
    { label: 'Show Starlink', type: 'checkbox', checked: s.starlink, click: (item) => {
      s.starlink = item.checked; saveSettings(); sendToWidget({ type: 'starlink', value: item.checked }); } },
    { type: 'separator' },
    { label: 'Stay on desktop (other windows cover it)', type: 'radio', checked: !s.widget.onTop, click: () => setOnTop(false) },
    { label: 'Always in front', type: 'radio', checked: s.widget.onTop, click: () => setOnTop(true) },
    { type: 'separator' },
    { label: 'Start in widget mode', type: 'checkbox', checked: s.launchMode === 'widget', click: (item) => {
      s.launchMode = item.checked ? 'widget' : 'app'; saveSettings(); } },
    { label: 'Open full app', click: switchToApp },
    { label: 'Quit', click: () => app.quit() },
  ]).popup({ window: widgetWin });
});

// ---------- Messages from the page ----------
ipcMain.on('get-settings', (event) => { event.returnValue = settings; });
ipcMain.on('save-settings', (_event, changes) => { Object.assign(settings, changes); saveSettings(); });
ipcMain.on('open-widget', switchToWidget);

// Clicks on the see-through part of the widget go to whatever is behind it
ipcMain.on('ignore-mouse', (event, ignore) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win && win === widgetWin) win.setIgnoreMouseEvents(ignore, { forward: true });
});

// Middle-button drag moves the widget
let drag = null;
ipcMain.on('drag-start', (_event, { x, y }) => {
  if (!widgetWin) return;
  const b = widgetWin.getBounds();
  drag = { startX: x, startY: y, winX: b.x, winY: b.y, size: b.width };
});
ipcMain.on('drag-move', (_event, { x, y }) => {
  if (!drag || !widgetWin) return;
  widgetWin.setBounds({
    x: Math.round(drag.winX + x - drag.startX), y: Math.round(drag.winY + y - drag.startY),
    width: drag.size, height: drag.size,
  });
});
ipcMain.on('drag-end', () => { drag = null; saveWidgetSpot(); });

// ---------- Start up ----------
// Only one copy of the app runs at a time. Opening it again (or using the
// "Satellite Tracker Widget" shortcut) switches the running copy instead.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (argv.includes('--widget')) switchToWidget();
    else if (argv.includes('--app')) switchToApp();
    else if (mainWin) { mainWin.show(); mainWin.focus(); }
    else if (widgetWin) widgetWin.show();
  });

  app.whenReady().then(() => {
    // The page runs from your computer, so some online services might refuse it.
    // This tells the app to accept their data anyway.
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      const headers = details.responseHeaders || {};
      const hasCors = Object.keys(headers).some(h => h.toLowerCase() === 'access-control-allow-origin');
      if (!hasCors) headers['Access-Control-Allow-Origin'] = ['*'];
      callback({ responseHeaders: headers });
    });

    // Menu for the full app (press Alt to show it)
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'View', submenu: [
        { label: 'Switch to Desktop Widget', click: switchToWidget },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'togglefullscreen' },
        { type: 'separator' },
        { role: 'quit' },
      ]},
    ]));

    // Right-click the taskbar icon for these choices (installed app only)
    if (app.isPackaged && process.platform === 'win32') {
      app.setUserTasks([
        { program: process.execPath, arguments: '--widget', iconPath: process.execPath, iconIndex: 0,
          title: 'Open as desktop widget', description: 'Just the globe, on your desktop' },
        { program: process.execPath, arguments: '--app', iconPath: process.execPath, iconIndex: 0,
          title: 'Open full app', description: 'The full satellite tracker' },
      ]);
    }

    const wantWidget = process.argv.includes('--widget') ||
      (settings.launchMode === 'widget' && !process.argv.includes('--app'));
    if (wantWidget) createWidgetWindow(); else createMainWindow();
  });

  app.on('window-all-closed', () => app.quit());
}
