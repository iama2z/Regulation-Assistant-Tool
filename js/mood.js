import { REGIONS } from './data/body.js';
import { vibrate } from './utils/haptics.js';

const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

function renderResult(box, region) {
  const { label, emotions, recommended, alternatives, altTools = {} } = region;
  box.replaceChildren();
  box.append(
    el('p', { class: 'tag' }, `${label} · might be`),
    el('p', { class: 'emotions' }, emotions.join(' · ')),
    el('p', { class: 'tag' }, 'Try this'),
    el('h2', {}, recommended.name),
    el('p', {}, recommended.steps),
  );
  if (recommended.tool) box.append(el('a', { class: 'pill go', href: `#${recommended.tool}` }, 'Open guided version'));

  const list = el('ul', { class: 'alts', 'aria-label': 'Other options' });
  for (const alt of alternatives) {
    const li = el('li');
    if (altTools[alt]) li.append(el('a', { href: `#${altTools[alt]}` }, alt));
    else li.textContent = alt;
    list.append(li);
  }
  box.append(list);
  box.hidden = false;
}

export function initBodyMap() {
  const svg = document.getElementById('body-map');
  const box = document.getElementById('mood-result');
  if (!svg || !box) return;

  // Faint head-to-toe outline so untapped areas still read as a body.
  svg.insertAdjacentHTML('beforeend', '<path d="M100 72 L100 300" stroke="rgba(110,231,183,0.12)" stroke-dasharray="2 4" fill="none"/>');

  for (const [id, region] of Object.entries(REGIONS)) {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = region.shape;
    g.setAttribute('class', 'region');
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-pressed', 'false');
    g.setAttribute('aria-label', region.label);
    g.dataset.id = id;
    svg.append(g);
  }

  function select(g) {
    svg.querySelectorAll('.region').forEach((r) => r.setAttribute('aria-pressed', String(r === g)));
    vibrate(10);
    renderResult(box, REGIONS[g.dataset.id]);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.region');
    if (g) select(g);
  });
  svg.addEventListener('keydown', (e) => {
    const g = e.target.closest?.('.region');
    if (g && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      select(g);
    }
  });
}
