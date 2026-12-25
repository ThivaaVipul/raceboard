// Putting the game on a phone's home screen, playing without internet, and moving to a new version at a quiet moment.
import { LOCAL } from './config.js';

const $ = id => document.getElementById(id);
const asApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;

export function createInstall(game) {
  let offer = null, reg = null, reload = false, checked = 0;
  // ---- the button. Browsers that can install hand us their own question to show; for the rest we explain the steps.
  function paint() { $('install').hidden = asApp() || window !== top || (offer ? false : !game.touch || game.saved.installed); }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; game.saved.installed = false; paint(); });
  addEventListener('appinstalled', () => { offer = null; game.saved.installed = true; game.save(); paint(); game.installed(); });
  $('install').lastChild.textContent = game.touch ? 'Put it on your phone' : 'Install on this computer';
  $('install').onclick = async () => {
    if (!offer) { $('how').className = apple ? 'apple' : navigator.brave ? 'in-brave' : '';   // Brave on Android cannot install web apps (brave-browser issue 7357)
      return $('how').showModal(); }
    const o = offer; offer = null; const { outcome } = await o.prompt();
    if (outcome === 'accepted') game.toast('Installing. Look for the tuk on your home screen.', 4000);
    paint();
  };
  $('how').addEventListener('click', e => { if (e.target === $('how') || e.target.closest('button')) $('how').close(); });
  paint(); if (asApp()) navigator.storage?.persist?.().catch(() => {});   // ask the browser to keep streaks safe

  // ---- versions. A new one is stored quietly and used only from the start screen, never in the middle of a race.
  const quiet = () => game.view() === 'home' && !$('how').open;
  function settle() {
    if (!quiet()) return;
    if (reload) { try { sessionStorage.setItem('raceboard.new', '1'); } catch { /* private window */ } return location.reload(); }
    if (reg?.waiting && navigator.serviceWorker.controller) reg.waiting.postMessage('change over');
  }
  async function register() {
    if (!('serviceWorker' in navigator) || window !== top || LOCAL && location.search !== '?app') return;
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { reload = true; settle(); } had = true; });
    try { reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { return console.warn('Raceboard: offline copy', e); }
    checked = Date.now(); settle();
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') settle(); }); });
  }
  document.addEventListener('visibilitychange', () => { // an installed app can stay open for days
    if (!document.hidden && reg && Date.now() - checked > 18e5) { checked = Date.now(); reg.update().catch(() => {}); }
  });
  try { if (sessionStorage.getItem('raceboard.new')) { sessionStorage.removeItem('raceboard.new'); game.toast('Updated to the newest version.'); } } catch { /* private window */ }
  if (document.readyState === 'complete') register(); else addEventListener('load', register);
  return { settle };
}
