// Classic script (no modules) so the page also works when opened straight from disk.
(function () {
'use strict';
function vibrate(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Silently ignore unsupported or blocked vibration.
    }
  }
}

const { ENERGY, MODES, REGIONS, ABOUT } = window.CalmData;

const XP_PER_QUEST = 10;
const LONG_PRESS_MS = 500;
// Option text shrinks from best fit to most discreet.
const OPTION_SIZES = [24, 20, 17, 15, 14];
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

function energyColor(emotion) {
  return ENERGY[emotion.energy] || null;
}

function legend() {
  const box = el('div', { class: 'legend', 'aria-hidden': 'true' });
  const labels = el('div', { class: 'legend-labels' });
  labels.append(el('span', {}, 'Higher energy'), el('span', {}, 'Lower energy'));
  box.append(el('div', { class: 'legend-bar' }), labels);
  return box;
}

function showEmotions(dialog, region) {
  dialog.replaceChildren(...head(dialog, region, 'What does it feel like?'));
  const chips = el('div', { class: 'chips' });
  // Most intense first; "Not sure" (no energy) always last. Sort is stable so authored order holds within a level.
  const ordered = [...region.emotions].sort((a, b) => (b.energy || -1) - (a.energy || -1));
  for (const emotion of ordered) {
    const chip = el('button', { type: 'button', class: 'chip' }, emotion.name);
    const color = energyColor(emotion);
    if (color) chip.style.setProperty('--e', color);
    let timer = null;
    let held = false;
    const cancel = () => clearTimeout(timer);
    const explain = () => {
      held = true;
      vibrate(20);
      showAbout(dialog, region, emotion);
    };
    chip.addEventListener('pointerdown', () => {
      held = false;
      timer = setTimeout(explain, LONG_PRESS_MS);
    });
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) chip.addEventListener(type, cancel);
    // Mobile browsers fire contextmenu on long press; use it as the trigger and hide the native menu.
    chip.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      cancel();
      if (!held) explain();
    });
    chip.addEventListener('keydown', (e) => {
      if (e.key === '?' || e.key.toLowerCase() === 'i') explain();
    });
    chip.addEventListener('click', () => {
      if (held) {
        held = false;
        return;
      }
      vibrate(10);
      showQuest(dialog, region, emotion, emotion.options[0], []);
    });
    chips.append(chip);
  }
  dialog.append(chips, legend(), el('p', { class: 'hint' }, 'Not sure what a feeling means? Press and hold it.'));
}

function showAbout(dialog, region, emotion) {
  dialog.replaceChildren(...head(dialog, region, emotion.name));
  const [meaning, example] = ABOUT[emotion.name] || ['A feeling worth noticing.', ''];
  const card = el('div', { class: 'card about' });
  card.append(el('p', { class: 'tag' }, 'What it means'), el('p', {}, meaning));
  if (example) card.append(el('p', { class: 'tag' }, 'For example'), el('p', {}, example));
  const yes = el('button', { type: 'button', class: 'pill primary' }, 'This is how I feel');
  yes.addEventListener('click', () => showQuest(dialog, region, emotion, emotion.options[0], []));
  const back = el('button', { type: 'button', class: 'pill' }, 'Back');
  back.addEventListener('click', () => showEmotions(dialog, region));
  dialog.append(card, yes, back);
  // Swallow the finger-lift from the long press so it can't tap a button in this new view.
  dialog.style.pointerEvents = 'none';
  setTimeout(() => { dialog.style.pointerEvents = ''; }, 400);
}

function showQuest(dialog, region, emotion, technique, tried) {
  const options = emotion.options;
  dialog.replaceChildren(...head(dialog, region, `${emotion.name}? That's okay. Here's one thing to try.`));
  const color = energyColor(emotion);
  if (color) {
    const prompt = dialog.querySelector('.prompt');
    prompt.classList.add('dotted');
    prompt.style.setProperty('--e', color);
  }

  const card = el('div', { class: 'card' });
  card.append(
    el('p', { class: 'tag amber' }, technique === options[0] ? 'Best fit' : 'Your pick'),
    el('h2', {}, technique.name),
    el('p', {}, technique.steps),
    el('p', { class: 'mode' }, MODES[technique.mode]),
    el('span', { class: 'reward' }, `+${XP_PER_QUEST} calm`),
  );
  const done = el('button', { type: 'button', class: 'pill primary' }, 'I tried it');
  done.addEventListener('click', () => {
    const xp = loadXp() + XP_PER_QUEST;
    saveXp(xp);
    vibrate([10, 40, 10]);
    showDone(dialog, region, emotion, xp, [...tried, technique]);
  });
  card.append(done);
  if (technique.tool) card.append(el('a', { class: 'pill', href: `#${technique.tool}` }, 'Open guided version'));
  dialog.append(card);

  dialog.append(el('p', { class: 'alts-label' }, 'Other ways to try'));
  const list = el('div', { class: 'opts', role: 'group', 'aria-label': 'Other ways to try' });
  options.forEach((opt, i) => {
    const b = el('button', { type: 'button', class: 'opt' }, opt.name);
    b.style.fontSize = `${OPTION_SIZES[Math.min(i, OPTION_SIZES.length - 1)]}px`;
    if (opt === technique) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', () => {
      vibrate(10);
      showQuest(dialog, region, emotion, opt, tried);
    });
    list.append(b);
  });
  dialog.append(
    list,
    el('p', { class: 'hint left' }, "Bigger is the best fit. Smaller ones work when you can't move around or make noise."),
  );
  const back = el('button', { type: 'button', class: 'link' }, 'Pick a different feeling');
  back.addEventListener('click', () => showEmotions(dialog, region));
  dialog.append(back);
}

function showDone(dialog, region, emotion, xp, tried) {
  dialog.replaceChildren(...head(dialog, region, 'Nice work. You did something for yourself.'));
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const leveled = xp % XP_PER_LEVEL === 0;
  dialog.append(el('p', { class: 'cheer' }, leveled ? `Level ${level} reached` : `+${XP_PER_QUEST} calm`));

  const next = emotion.options.find((t) => !tried.includes(t));
  if (next) {
    const again = el('button', { type: 'button', class: 'pill primary' }, `Try another way: ${next.name}`);
    again.addEventListener('click', () => showQuest(dialog, region, emotion, next, tried));
    dialog.append(again);
  } else {
    dialog.append(el('p', { class: 'hint' }, "You've tried every idea for this feeling."));
  }
  const other = el('button', { type: 'button', class: 'pill' }, 'Pick a different feeling');
  other.addEventListener('click', () => showEmotions(dialog, region));
  const finish = el('button', { type: 'button', class: 'pill' }, "I'm good for now");
  finish.addEventListener('click', () => dialog.close());
  dialog.append(other, finish);
}

function initBodyMap() {
  const svg = document.getElementById('body-map');
  const dialog = document.getElementById('region-dialog');
  if (!svg || !dialog) return;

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


const ROUTES = ['home', 'sound', 'pmr', 'dump'];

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

})();
