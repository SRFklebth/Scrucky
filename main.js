const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });
  win.loadFile('index.html');
  win.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    console.log(`[renderer] ${message} (${sourceId}:${line})`);
  });

  // Block Chrome's built-in page zoom shortcuts (ctrl+=/-/0). Only the
  // Blockly workspace itself should zoom, not the whole UI.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.control && ['+', '-', '=', '0'].includes(input.key)) event.preventDefault();
  });
  win.webContents.on('zoom-changed', () => win.webContents.setZoomFactor(1));

  // Defense in depth: this app never navigates or opens windows on its own,
  // so block both outright rather than letting a compromised renderer reach
  // an attacker-controlled URL.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault();
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('dialog:saveScript', async (_event, content) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Export DuckyScript',
    defaultPath: 'payload.txt',
    filters: [{ name: 'DuckyScript', extensions: ['txt'] }],
  });
  if (canceled || !filePath) return { ok: false };
  fs.writeFileSync(filePath, content, 'utf-8');
  return { ok: true, filePath };
});

ipcMain.handle('dialog:openScript', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Import DuckyScript',
    filters: [{ name: 'DuckyScript', extensions: ['txt'] }],
    properties: ['openFile'],
  });
  if (canceled || filePaths.length === 0) return { ok: false };
  const content = fs.readFileSync(filePaths[0], 'utf-8');
  return { ok: true, content, filePath: filePaths[0] };
});

ipcMain.handle('dialog:saveWorkspace', async (_event, xml) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Save Scrucky Project',
    defaultPath: 'project.scrucky.xml',
    filters: [{ name: 'Scrucky Project', extensions: ['xml'] }],
  });
  if (canceled || !filePath) return { ok: false };
  fs.writeFileSync(filePath, xml, 'utf-8');
  return { ok: true, filePath };
});

ipcMain.handle('dialog:openWorkspace', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Open Scrucky Project',
    filters: [{ name: 'Scrucky Project', extensions: ['xml'] }],
    properties: ['openFile'],
  });
  if (canceled || filePaths.length === 0) return { ok: false };
  const content = fs.readFileSync(filePaths[0], 'utf-8');
  return { ok: true, content, filePath: filePaths[0] };
});
