const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');

// ================== EDIT THESE TWO NAMES ==================
// Type the printer names EXACTLY as shown in Windows
// (Settings > Printers & scanners). Press Ctrl+Shift+L inside
// the app to see the list of names.
// Leave as is to use the Windows default printer.
const PRINTERS = {
  normal: 'BARCODE',
  shelf:  'SHELF'
};
// ===========================================================

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: false,
      nodeIntegration: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));

  // Ctrl+Shift+L = show installed printer names
  win.webContents.on('before-input-event', async (e, input) => {
    if (input.type === 'keyDown' && input.control && input.shift &&
        input.key.toLowerCase() === 'l') {
      const list = await win.webContents.getPrintersAsync();
      dialog.showMessageBox(win, {
        type: 'info',
        title: 'Installed printers',
        message: 'Printer names:',
        detail: list.map(p => p.name).join('\n') || 'No printers found'
      });
    }
  });
}

ipcMain.handle('silent-print', (event, opts) => {
  return new Promise((resolve) => {
    let name = PRINTERS[opts.profile] || '';
    if (!name || name.indexOf('PUT ') === 0) name = '';   // default printer

    const options = {
      silent: true,
      printBackground: true,
      margins: { marginType: 'none' },
      pageSize: {
        width: Math.round(opts.w * 25400),    // inches -> microns
        height: Math.round(opts.h * 25400)
      }
    };
    if (name) options.deviceName = name;    win.webContents.getPrintersAsync().then(function (list) {
      const found = list.some(function (p) { return p.name === name; });
      dialog.showMessageBox(win, {
        message: 'Profile: ' + opts.profile +
                 '\nPrinter: ' + (name || 'DEFAULT') +
                 '\nFound in Windows: ' + found +
                 '\nSize: ' + opts.w + ' x ' + opts.h
      });
    });

    win.webContents.print(options, (success, reason) => {
      if (!success) {
        dialog.showErrorBox('Print failed',
          'Printer: ' + (name || 'Windows default') + '\nReason: ' + reason);
      }
      resolve(success);
    });
  });
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
