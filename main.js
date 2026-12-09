'use strict';
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const smokeArg = process.argv.find(a => a.startsWith('--smoke-test='));
const smokeOut = smokeArg ? smokeArg.slice('--smoke-test='.length).replace(/^"|"$/g, '') : null;

if (smokeOut) app.disableHardwareAcceleration();

if (!smokeOut && !app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;

function finishSmoke(result, code) {
  try { fs.writeFileSync(smokeOut, JSON.stringify(result)); } catch (e) {}
  app.exit(code);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 820, minWidth: 900, minHeight: 600,
    backgroundColor: '#0b0e14',
    title: 'GameVis Studio',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: !smokeOut,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'app.html'));

  if (smokeOut) {
    const timer = setTimeout(() => finishSmoke({ ok: false, error: 'timeout' }, 1), 45000);
    win.webContents.on('did-fail-load', (e, code, desc) => {
      clearTimeout(timer); finishSmoke({ ok: false, error: 'load failed: ' + desc }, 1);
    });
    win.webContents.on('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const r = await win.webContents.executeJavaScript(
            '(function(){var G=window.GameVis;return JSON.stringify({' +
            'hasApi:!!G,players:G?G.getPlayers().length:0,mode:G?G.getMode():null,' +
            'tabs:document.querySelectorAll(".tab").length,' +
            'canvas:!!document.getElementById("scene")})})()');
          const o = JSON.parse(r);
          o.ok = o.hasApi && o.players === 12 && o.mode === 'sim' && o.tabs === 5 && o.canvas;
          clearTimeout(timer);
          finishSmoke(o, o.ok ? 0 : 1);
        } catch (err) {
          clearTimeout(timer);
          finishSmoke({ ok: false, error: String(err) }, 1);
        }
      }, 3000);
    });
  }
}

app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
