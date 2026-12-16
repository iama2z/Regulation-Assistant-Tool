import { vibrate } from './utils/haptics.js';
import { initBodyMap } from './mood.js';

const ROUTES = ['home', 'sound', 'pmr', 'mood', 'dump'];

function route() {
  const name = location.hash.slice(1);
  const active = ROUTES.includes(name) ? name : 'home';
  for (const id of ROUTES) {
    document.getElementById(`view-${id}`).hidden = id !== active;
  }
}

const dialog = document.getElementById('helper-dialog');
document.getElementById('helper-open').addEventListener('click', () => {
  vibrate(10);
  dialog.showModal();
});
document.getElementById('helper-close').addEventListener('click', () => dialog.close());

window.addEventListener('hashchange', route);
route();
initBodyMap();
