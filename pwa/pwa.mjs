const panel = document.getElementById('native-install');
const button = document.getElementById('install');
const status = document.getElementById('install-status');
const standalone = window.matchMedia('(display-mode: standalone)');
let promptEvent;

function showInstalled() {
  if (panel) panel.hidden = true;
  if (status) {
    status.hidden = false;
    status.textContent = 'ติดตั้งแอปไว้บนหน้าจอหลักแล้ว';
  }
  for (const link of document.querySelectorAll('[data-install-link]')) link.hidden = true;
}

if (standalone.matches || navigator.standalone) showInstalled();
if (panel && button) {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    panel.hidden = false;
  });
  button.addEventListener('click', async () => {
    if (!promptEvent) return;
    const event = promptEvent;
    promptEvent = null;
    panel.hidden = true;
    try {
      const result = await event.prompt();
      if (result.outcome === 'accepted') showInstalled();
    } catch {
      status.hidden = false;
      status.textContent = 'เปิดตัวติดตั้งจากเมนูของเบราว์เซอร์ได้';
    }
  });
}
window.addEventListener('appinstalled', showInstalled);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
