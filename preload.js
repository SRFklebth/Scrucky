const { contextBridge, ipcRenderer, webFrame } = require('electron');

// Lock out Chrome's page-level zoom (ctrl+wheel, ctrl+/-, pinch). That zoom
// scales the whole DOM including fonts and throws off Blockly's field-editor
// position math. Only Blockly's own workspace zoom should ever resize blocks.
webFrame.setZoomFactor(1);
webFrame.setVisualZoomLevelLimits(1, 1);

contextBridge.exposeInMainWorld('scrucky', {
  saveScript: (content) => ipcRenderer.invoke('dialog:saveScript', content),
  openScript: () => ipcRenderer.invoke('dialog:openScript'),
  saveWorkspace: (xml) => ipcRenderer.invoke('dialog:saveWorkspace', xml),
  openWorkspace: () => ipcRenderer.invoke('dialog:openWorkspace'),
});
