import { REGIONS } from './data/regions.js';
import { vibrate } from './utils/haptics.js';

const NS = 'http://www.w3.org/2000/svg';
const XP_PER_QUEST = 10;
const XP_PER_LEVEL = 30;
const XP_KEY = 'calm.xp';

function loadXp() {
  try {
    return Number(localStorage.getItem(XP_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveXp(xp) {
  try {
    localStorage.setItem(XP_KEY, String(xp));
  } catch {
    // Storage may be blocked; progress just won't persist.
  }
}

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

function xpBar(xp) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const wrap = el('div', { class: 'xp' });
  const fill = el('span', { class: 'xp-fill' });
  fill.style.width = `${((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100}%`;
  const track = el('span', { class: 'xp-track', role: 'img', 'aria-label': `Calm level ${level}` });
  track.append(fill);
  wrap.append(el('span', { class: 'xp-level' }, `LVL ${level}`), track);
  return wrap;
}

function closeButton(dialog) {
  const b = el('button', { type: 'button', class: 'close', 'aria-label': 'Close' }, '×');
  b.addEventListener('click', () => dialog.close());
  return b;
}

function head(dialog, region, subtitle) {
  const top = el('div', { class: 'quest-head' });
  top.append(el('p', { class: 'tag', id: 'quest-title' }, `Scan · ${region.label}`), xpBar(loadXp()), closeButton(dialog));
  return [top, el('p', { class: 'prompt' }, subtitle)];
}

function showEmotions(dialog, region) {
  dialog.replaceChildren(...head(dialog, region, 'What does it feel like?'));
  const chips = el('div', { class: 'chips' });
  for (const emotion of region.emotions) {
    const chip = el('button', { type: 'button', class: 'chip' }, emotion.name);
    chip.addEventListener('click', () => {
      vibrate(10);
      showQuest(dialog, region, emotion);
    });
    chips.append(chip);
  }
  dialog.append(chips);
}

function showQuest(dialog, region, emotion) {
  const { technique, alts } = emotion;
  dialog.replaceChildren(...head(dialog, region, `${emotion.name}? That's okay. Here's one thing to try.`));

  const card = el('div', { class: 'card' });
  card.append(
    el('p', { class: 'tag amber' }, 'Recommended'),
    el('h2', {}, technique.name),
    el('p', {}, technique.steps),
    el('span', { class: 'reward' }, `+${XP_PER_QUEST} calm`),
  );
  const done = el('button', { type: 'button', class: 'pill primary' }, 'I tried it');
  done.addEventListener('click', () => {
    const xp = loadXp() + XP_PER_QUEST;
    saveXp(xp);
    vibrate([10, 40, 10]);
    showDone(dialog, region, xp);
  });
  card.append(done);
  if (technique.tool) card.append(el('a', { class: 'pill', href: `#${technique.tool}` }, 'Open guided version'));
  dialog.append(card);

  dialog.append(el('p', { class: 'alts' }, `Or try: ${alts.join(' · ')}`));
  const back = el('button', { type: 'button', class: 'link' }, 'Pick a different feeling');
  back.addEventListener('click', () => showEmotions(dialog, region));
  dialog.append(back);
}

function showDone(dialog, region, xp) {
  dialog.replaceChildren(...head(dialog, region, 'Nice work. You did something for yourself.'));
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const leveled = xp % XP_PER_LEVEL === 0;
  dialog.append(el('p', { class: 'cheer' }, leveled ? `Level ${level} reached` : `+${XP_PER_QUEST} calm`));
  const again = el('button', { type: 'button', class: 'pill primary' }, 'Try another');
  again.addEventListener('click', () => showEmotions(dialog, region));
  const finish = el('button', { type: 'button', class: 'pill' }, "I'm good for now");
  finish.addEventListener('click', () => dialog.close());
  dialog.append(again, finish);
}

export function initBodyMap() {
  const svg = document.getElementById('body-map');
  const dialog = document.getElementById('region-dialog');
  if (!svg || !dialog) return;

  // Decorative details: face, hair tuft and wrist device. Not tappable.
  svg.insertAdjacentHTML(
    'beforeend',
    `<g class="deco" aria-hidden="true">
      <path d="M92 14 Q100 2 112 12 Q104 12 100 20Z"/>
      <circle class="dot" cx="88" cy="46" r="3"/><circle class="dot" cx="112" cy="46" r="3"/>
      <path d="M92 60 Q100 64 108 60"/>
      <rect x="30" y="178" width="30" height="20" rx="4" transform="rotate(8 45 188)"/>
      <rect class="screen" x="34" y="182" width="14" height="10" rx="2" transform="rotate(8 45 188)"/>
    </g>`,
  );

  for (const [id, region] of Object.entries(REGIONS)) {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = region.shape;
    g.setAttribute('class', 'region');
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', region.label);
    g.dataset.id = id;
    svg.append(g);
  }
  // Keep decorations above the regions.
  svg.append(svg.querySelector('.deco'));

  let active = null;
  function open(g) {
    active = g;
    g.classList.add('active');
    vibrate(10);
    showEmotions(dialog, REGIONS[g.dataset.id]);
    dialog.showModal();
  }

  dialog.addEventListener('close', () => {
    active?.classList.remove('active');
    active?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  window.addEventListener('hashchange', () => dialog.open && dialog.close());

  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.region');
    if (g) open(g);
  });
  svg.addEventListener('keydown', (e) => {
    const g = e.target.closest?.('.region');
    if (g && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      open(g);
    }
  });
}
