const { ipcRenderer } = require('electron');

// Replace the browser print with silent printing to the right printer
window.print = function () {
  const btn = document.querySelector('#profileToggle button.active');
  const profile = btn ? btn.getAttribute('data-profile') : 'normal';
  const cs = getComputedStyle(document.documentElement);
  const w = parseFloat(cs.getPropertyValue('--label-w')) || 2;
  const h = parseFloat(cs.getPropertyValue('--label-h')) || 1;

  ipcRenderer.invoke('silent-print', { profile, w, h })
    .catch(function () {})
    .then(function () {
      window.dispatchEvent(new Event('afterprint'));
    });
};
