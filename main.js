'use strict';
const { app, BrowserWindow, ipcMain, shell, nativeImage, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const crypto = require('crypto');

const ROOT = path.join(app.getPath('home'), 'Movies');
const VIDEO_EXT = new Set([
  '.mp4', '.m4v', '.mov', '.mkv', '.webm', '.avi', '.wmv', '.flv',
  '.mpg', '.mpeg', '.ts', '.m2ts', '.mts', '.3gp', '.ogv'
]);
// Paket macOS (bukan folder biasa) — tidak ditampilkan
const PACKAGE_EXT = new Set([
  '.imovielibrary', '.theater', '.fcpbundle', '.fcpcache', '.photoslibrary',
  '.tvlibrary', '.app', '.bundle'
]);

let win = null;

function inRoot(p) {
  if (typeof p !== 'string' || !p) return false;
  const r = path.resolve(p);
  return r === ROOT || r.startsWith(ROOT + path.sep);
}

const naturalCmp = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/* ---------- Folder listing ---------- */
async function countChildren(dir, showHidden) {
  let v = 0, f = 0;
  try {
    const entries = await fsp.readdir(dir, { withFileTypes: true });
    for (const d of entries) {
      const n = d.name;
      if (n.startsWith('._') || n === '.DS_Store' || n === '.localized') continue;
      if (n.startsWith('.') && !showHidden) continue;
      const ext = path.extname(n).toLowerCase();
      if (d.isDirectory()) { if (!PACKAGE_EXT.has(ext)) f++; }
      else if (d.isSymbolicLink()) {
        try {
          const st = await fsp.stat(path.join(dir, n));
          if (st.isDirectory()) f++; else if (VIDEO_EXT.has(ext)) v++;
        } catch { /* symlink putus */ }
      } else if (VIDEO_EXT.has(ext)) v++;
    }
  } catch { /* tidak bisa dibaca */ }
  return { v, f };
}

async function listDir(dir, showHidden) {
  if (!inRoot(dir)) throw new Error('Di luar folder Movies');
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  const folders = [];
  const videos = [];
  await Promise.all(entries.map(async (d) => {
    const name = d.name;
    if (name.startsWith('._') || name === '.DS_Store' || name === '.localized') return;
    const hidden = name.startsWith('.');
    if (hidden && !showHidden) return;
    const full = path.join(dir, name);
    let st;
    try { st = await fsp.stat(full); } catch { return; }
    const ext = path.extname(name).toLowerCase();
    if (st.isDirectory()) {
      if (PACKAGE_EXT.has(ext)) return;
      const c = await countChildren(full, showHidden);
      folders.push({ name, path: full, hidden, videoCount: c.v, folderCount: c.f });
    } else if (st.isFile() && VIDEO_EXT.has(ext)) {
      videos.push({
        name, base: path.basename(name, ext), path: full, hidden,
        size: st.size, mtime: st.mtimeMs, ext: ext.slice(1)
      });
    }
  }));
  folders.sort((a, b) => naturalCmp.compare(a.name, b.name));
  videos.sort((a, b) => naturalCmp.compare(a.name, b.name));
  return {
    path: dir,
    name: dir === ROOT ? 'Movies' : path.basename(dir),
    parent: dir === ROOT ? null : path.dirname(dir),
    folders, videos
  };
}

/* ---------- Thumbnail cache ---------- */
const thumbDir = () => path.join(app.getPath('userData'), 'thumbs');
const thumbKey = (p, st) =>
  crypto.createHash('sha1').update(`${p}|${st.size}|${Math.round(st.mtimeMs)}`).digest('hex');

ipcMain.handle('root', () => ROOT);
ipcMain.handle('list', (_e, dir, showHidden) => listDir(dir, !!showHidden));

ipcMain.handle('thumb:get', async (_e, p) => {
  if (!inRoot(p)) return null;
  try {
    const st = await fsp.stat(p);
    const k = thumbKey(p, st);
    const img = await fsp.readFile(path.join(thumbDir(), k + '.jpg'));
    let dur = null;
    try { dur = JSON.parse(await fsp.readFile(path.join(thumbDir(), k + '.json'), 'utf8')).dur; } catch { /* tanpa durasi */ }
    return { data: 'data:image/jpeg;base64,' + img.toString('base64'), dur };
  } catch { return null; }
});

ipcMain.handle('thumb:save', async (_e, p, dataUrl, dur) => {
  if (!inRoot(p) || typeof dataUrl !== 'string') return false;
  const prefix = 'data:image/jpeg;base64,';
  if (!dataUrl.startsWith(prefix) || dataUrl.length > 2_000_000) return false;
  try {
    const st = await fsp.stat(p);
    const k = thumbKey(p, st);
    await fsp.mkdir(thumbDir(), { recursive: true });
    await fsp.writeFile(path.join(thumbDir(), k + '.jpg'), Buffer.from(dataUrl.slice(prefix.length), 'base64'));
    await fsp.writeFile(path.join(thumbDir(), k + '.json'), JSON.stringify({ dur: Number.isFinite(dur) ? dur : null }));
    return true;
  } catch { return false; }
});

// Cadangan: thumbnail dari QuickLook macOS bila Chromium tak bisa membaca videonya
ipcMain.handle('thumb:native', async (_e, p) => {
  if (!inRoot(p)) return null;
  try {
    const img = await nativeImage.createThumbnailFromPath(p, { width: 480, height: 270 });
    if (!img || img.isEmpty()) return null;
    return { data: 'data:image/jpeg;base64,' + img.toJPEG(80).toString('base64'), dur: null };
  } catch { return null; }
});

/* ---------- Window / fullscreen ---------- */
ipcMain.handle('fs:set', (_e, flag) => { if (win) win.setFullScreen(!!flag); });
ipcMain.handle('fs:get', () => (win ? win.isFullScreen() : false));
ipcMain.handle('reveal', (_e, p) => { if (inRoot(p)) shell.showItemInFolder(p); });
ipcMain.handle('open', (_e, p) => (inRoot(p) ? shell.openPath(p) : ''));

const stateFile = () => path.join(app.getPath('userData'), 'window.json');
function loadBounds() {
  try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return {}; }
}
function saveBounds() {
  if (!win || win.isFullScreen() || win.isMinimized()) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify(win.getBounds())); } catch { /* abaikan */ }
}

function send(channel, ...args) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, ...args);
}

function createWindow() {
  const b = loadBounds();
  win = new BrowserWindow({
    width: b.width || 1200,
    height: b.height || 760,
    x: b.x, y: b.y,
    minWidth: 780,
    minHeight: 500,
    title: 'Orbit Player',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 18, y: 18 },
    vibrancy: 'sidebar',
    visualEffectState: 'followWindow',
    backgroundColor: '#00000000',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required'
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.on('enter-full-screen', () => send('fs:changed', true));
  win.on('leave-full-screen', () => send('fs:changed', false));
  win.on('resize', saveBounds);
  win.on('move', saveBounds);
  win.on('closed', () => { win = null; });
  // Link/jendela baru tidak boleh membuka apa pun
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
}

function buildMenu() {
  const template = [
    { role: 'appMenu' },
    { role: 'editMenu' },
    {
      label: 'Tampilan',
      submenu: [
        { label: 'Tampilkan File Tersembunyi', accelerator: 'Shift+Command+.', click: () => send('menu:toggle-hidden') },
        { label: 'Muat Ulang Folder', accelerator: 'Command+R', click: () => send('menu:refresh') },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        ...(app.isPackaged ? [] : [{ type: 'separator' }, { role: 'toggleDevTools' }])
      ]
    },
    { role: 'windowMenu' }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  buildMenu();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
