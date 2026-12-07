'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  root: () => ipcRenderer.invoke('root'),
  list: (dir, showHidden) => ipcRenderer.invoke('list', dir, showHidden),
  thumbGet: (p) => ipcRenderer.invoke('thumb:get', p),
  thumbSave: (p, data, dur) => ipcRenderer.invoke('thumb:save', p, data, dur),
  thumbNative: (p) => ipcRenderer.invoke('thumb:native', p),
  setFullscreen: (f) => ipcRenderer.invoke('fs:set', f),
  getFullscreen: () => ipcRenderer.invoke('fs:get'),
  reveal: (p) => ipcRenderer.invoke('reveal', p),
  open: (p) => ipcRenderer.invoke('open', p),
  onFullscreen: (cb) => ipcRenderer.on('fs:changed', (_e, v) => cb(v)),
  onToggleHidden: (cb) => ipcRenderer.on('menu:toggle-hidden', () => cb()),
  onRefresh: (cb) => ipcRenderer.on('menu:refresh', () => cb())
});
