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
const { STAGES, COLORS } = window.CalmBuddy;

const XP_PER_QUEST = 10;
const LONG_PRESS_MS = 500;
// Option text shrinks from best fit to most discreet.
const OPTION_SIZES = [24, 20, 17, 15, 14];
const XP_PER_LEVEL = 30;
// One level per buddy stage, so the last stage is the top level.
const MAX_LEVEL = STAGES.length;
const MAX_XP = (MAX_LEVEL - 1) * XP_PER_LEVEL;
const XP_KEY = 'calm.xp';
const REBIRTH_KEY = 'calm.rebirths';

function readCount(key) {
  try {
    return Math.max(0, Math.floor(Number(localStorage.getItem(key))) || 0);
  } catch {
    return 0;
  }
}

function writeCount(key, n) {
  try {
    localStorage.setItem(key, String(n));
  } catch {
    // Storage may be blocked; progress just won't persist.
  }
}

function loadXp() {
  return Math.min(MAX_XP, readCount(XP_KEY));
}

function saveXp(xp) {
  writeCount(XP_KEY, xp);
}

function loadRebirths() {
  return readCount(REBIRTH_KEY);
}

function levelOf(xp) {
  return Math.min(MAX_LEVEL, Math.floor(xp / XP_PER_LEVEL) + 1);
}

function atMax(xp) {
  return levelOf(xp) === MAX_LEVEL;
}

function levelProgress(xp) {
  return atMax(xp) ? 1 : (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
}

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

function buddyColor() {
  return COLORS[loadRebirths() % COLORS.length];
}

// The creature for a level, tinted for the current rebirth.
function buddy(level, xp, size = '') {
  const node = el('span', { class: `buddy ${size}`.trim(), 'aria-hidden': 'true' });
  node.style.setProperty('--buddy', buddyColor());
  // Static artwork from js/buddy.js; nothing user-supplied reaches the markup.
  node.innerHTML = STAGES[level - 1].art;
  // The egg cracks a little more after each quest until it hatches.
  if (level === 1) node.dataset.crack = String(Math.floor(((xp % XP_PER_LEVEL) * 3) / XP_PER_LEVEL));
  return node;
}

function xpTrack(xp) {
  const fill = el('span', { class: 'xp-fill' });
  fill.style.width = `${levelProgress(xp) * 100}%`;
  const track = el('span', { class: 'xp-track' });
  track.append(fill);
  return track;
}

function xpBar(xp) {
  const level = levelOf(xp);
  const wrap = el('div', { class: 'xp', role: 'img', 'aria-label': `${STAGES[level - 1].name}, calm level ${level}` });
  const meta = el('span', { class: 'xp-meta' });
  meta.append(el('span', { class: 'xp-level' }, `LVL ${level}`), xpTrack(xp));
  wrap.append(buddy(level, xp, 'buddy-sm'), meta);
  return wrap;
}

// The small buddy on the home screen shows the current stage and opens the buddy view.
function syncBuddyButton() {
  const btn = document.getElementById('buddy-open');
  if (!btn) return;
  const xp = loadXp();
  const level = levelOf(xp);
  btn.replaceChildren(buddy(level, xp), el('span', {}, `LVL ${level}`), xpTrack(xp));
  btn.setAttribute('aria-label', `Your buddy: ${STAGES[level - 1].name}, level ${level}`);
}

function closeButton(dialog) {
  const b = el('button', { type: 'button', class: 'close', 'aria-label': 'Close' }, '×');
  b.addEventListener('click', () => dialog.close());
  return b;
}

function titleRow(dialog, label, withXp = true) {
  const row = el('div', { class: 'quest-head' });
  row.append(el('p', { class: 'tag', id: 'quest-title' }, label));
  if (withXp) row.append(xpBar(loadXp()));
  row.append(closeButton(dialog));
  return row;
}

function head(dialog, region, subtitle) {
  return [titleRow(dialog, `Scan · ${region.label}`), el('p', { class: 'prompt' }, subtitle)];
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
    const before = loadXp();
    const xp = Math.min(MAX_XP, before + XP_PER_QUEST);
    saveXp(xp);
    syncBuddyButton();
    vibrate(levelOf(xp) > levelOf(before) ? [20, 50, 20, 50, 80] : [10, 40, 10]);
    showDone(dialog, region, emotion, before, xp, [...tried, technique]);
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
  const feelKey = FEEL_KEYS[emotion.name];
  const more = el('a', { class: 'link more', href: `#library?feel=${feelKey || ''}&body=${region.id}` }, 'More ideas in the strategy library');
  dialog.append(more);
  const back = el('button', { type: 'button', class: 'link' }, 'Pick a different feeling');
  back.addEventListener('click', () => showEmotions(dialog, region));
  dialog.append(back);
}

function showDone(dialog, region, emotion, before, xp, tried) {
  dialog.replaceChildren(...head(dialog, region, 'Nice work. You did something for yourself.'));
  const from = levelOf(before);
  const level = levelOf(xp);
  const leveled = level > from;

  // On a level up the buddy turns into its next form; otherwise it hops for joy.
  const hero = el('div', { class: leveled ? 'evolve' : 'buddy-hero', 'aria-hidden': 'true' });
  hero.style.setProperty('--buddy', buddyColor());
  if (leveled) hero.append(buddy(from, before, 'buddy-lg from'), buddy(level, xp, 'buddy-lg to'));
  else hero.append(buddy(level, xp, 'buddy-lg hop'));
  dialog.append(hero, el('p', { class: 'cheer' }, leveled ? `Level ${level} reached` : `+${XP_PER_QUEST} calm`));
  if (leveled) dialog.append(el('p', { class: 'hint' }, STAGES[level - 1].grew));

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
  dialog.append(other);
  if (atMax(xp)) {
    const reborn = el('button', { type: 'button', class: 'pill' }, 'Rebirth your buddy');
    reborn.addEventListener('click', () => showReset(dialog));
    dialog.append(reborn);
  }
  const finish = el('button', { type: 'button', class: 'pill' }, "I'm good for now");
  finish.addEventListener('click', () => dialog.close());
  dialog.append(finish);
}

// A notice marks a fresh start: it replaces the stage note and the new egg fades in.
function showBuddy(dialog, notice) {
  const xp = loadXp();
  const level = levelOf(xp);
  const stage = STAGES[level - 1];
  const rebirths = loadRebirths();
  dialog.replaceChildren(titleRow(dialog, 'Your buddy', false));

  const hero = el('div', { class: 'buddy-hero', 'aria-hidden': 'true' });
  hero.append(buddy(level, xp, notice ? 'buddy-xl fresh' : 'buddy-xl'));
  const meta = [`LVL ${level} of ${MAX_LEVEL}`];
  if (rebirths) meta.push(`Reborn ×${rebirths}`);

  const bar = el('div', {
    class: 'buddy-bar',
    role: 'progressbar',
    'aria-label': 'Calm until the next level',
    'aria-valuemin': '0',
    'aria-valuemax': String(XP_PER_LEVEL),
    'aria-valuenow': String(atMax(xp) ? XP_PER_LEVEL : xp % XP_PER_LEVEL),
  });
  const fill = el('span');
  fill.style.width = `${levelProgress(xp) * 100}%`;
  bar.append(fill);
  const next = atMax(xp) ? 'Fully grown' : `${XP_PER_LEVEL - (xp % XP_PER_LEVEL)} calm until ${STAGES[level].name}`;
  dialog.append(
    hero,
    el('h2', { class: 'buddy-name' }, stage.name),
    el('p', { class: 'buddy-meta' }, meta.join(' · ')),
    bar,
    el('p', { class: 'buddy-next' }, next),
    el('p', { class: 'buddy-note' }, notice || stage.note),
  );

  // Silhouettes hide the forms it has not grown into yet.
  const path = el('ol', { class: 'buddy-path', 'aria-label': 'Growth stages' });
  STAGES.forEach((s, i) => {
    const n = i + 1;
    const li = el('li', { class: n < level ? 'done' : n === level ? 'now' : 'locked' });
    if (n === level) li.setAttribute('aria-current', 'step');
    li.append(
      buddy(n, 0, 'buddy-xs'),
      el('span', { class: 'sr' }, n <= level ? `Level ${n}: ${s.name}` : `Level ${n}: not reached yet`),
      el('span', { 'aria-hidden': 'true' }, String(n)),
    );
    path.append(li);
  });
  dialog.append(path);

  const actions = el('div', { class: 'buddy-actions' });
  if (atMax(xp)) {
    const reborn = el('button', { type: 'button', class: 'pill primary' }, 'Rebirth');
    reborn.addEventListener('click', () => showReset(dialog));
    actions.append(reborn);
  }
  const close = el('button', { type: 'button', class: 'pill' }, 'Close');
  close.addEventListener('click', () => dialog.close());
  actions.append(close);
  if (xp > 0 && !atMax(xp)) {
    const restart = el('button', { type: 'button', class: 'link' }, 'Start over');
    restart.addEventListener('click', () => showReset(dialog));
    actions.append(restart);
  }
  dialog.append(actions);
}

// Rebirth (fully grown) gives a new egg in a new color and counts as a completed life.
// Starting over earlier only sends the same buddy back to an egg.
function showReset(dialog) {
  const xp = loadXp();
  const grown = atMax(xp);
  dialog.replaceChildren(
    titleRow(dialog, grown ? 'Rebirth' : 'Start over', false),
    el('p', { class: 'prompt' }, grown ? 'Ready for a rebirth?' : 'Start over?'),
  );
  const card = el('div', { class: 'card' });
  card.append(el('p', {}, grown
    ? `Your ${STAGES[MAX_LEVEL - 1].name} becomes a new egg with a new color. Your Reborn count goes up by one.`
    : "Your buddy goes back to an egg and your calm points reset to 0. This can't be undone."));

  const yes = el('button', { type: 'button', class: grown ? 'pill primary' : 'pill' }, grown ? 'Rebirth' : 'Start over');
  yes.addEventListener('click', () => {
    saveXp(0);
    if (grown) writeCount(REBIRTH_KEY, loadRebirths() + 1);
    syncBuddyButton();
    vibrate(grown ? [30, 60, 30, 60, 90] : 20);
    showBuddy(dialog, grown ? 'A new egg has appeared.' : 'Back to an egg. A fresh start.');
  });
  const keep = el('button', { type: 'button', class: grown ? 'pill' : 'pill primary' }, grown ? 'Not yet' : 'Keep my buddy');
  keep.addEventListener('click', () => showBuddy(dialog));
  dialog.append(card, yes, keep);
}

function initBodyMap() {
  const svg = document.getElementById('body-map');
  const dialog = document.getElementById('region-dialog');
  if (!svg || !dialog) return null;

  // Whatever opened the dialog: it gets focus back on close, and a region also loses its highlight.
  let active = null;
  function open(g) {
    stopScan();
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

  const buddyBtn = document.getElementById('buddy-open');
  buddyBtn?.addEventListener('click', () => {
    stopScan();
    active = buddyBtn;
    vibrate(10);
    showBuddy(dialog);
    dialog.showModal();
  });
  syncBuddyButton();

  function stopScan() {
    svg.classList.remove('scanning');
  }
  svg.querySelector('.scan-beam')?.addEventListener('animationend', stopScan);

  // Sweep a light down the figure as a cue to scan your own body. CSS does the animating.
  return function scan() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopScan();
    void svg.getBoundingClientRect();
    svg.classList.add('scanning');
  };
}


// Body-map feeling names mapped to strategy library feeling keys (see js/strategies.js).
const FEEL_KEYS = {
  'Overwhelmed': 'overwhelmed', 'Worried': 'worried', 'Racing thoughts': 'racing', 'Foggy': 'ungrounded',
  'Not sure': 'unsure', 'Anxious': 'anxious', 'Sad': 'sad', 'Words stuck': 'unsure',
  'Panicked': 'panicked', 'Afraid': 'panicked', 'Heartbroken': 'sad', 'Nervous': 'anxious',
  'Dread': 'worried', 'Guilty': 'guilty', 'Angry': 'angry', 'Frustrated': 'frustrated',
  'Restless': 'restless', 'Jittery': 'restless', 'Want to run': 'panicked', 'Ungrounded': 'ungrounded',
  'Lonely': 'lonely', 'Ashamed': 'selfworth', 'Sick with worry': 'worried',
  'Terrified': 'panicked', 'Annoyed': 'frustrated', 'Rage': 'angry',
};

// Quick toggles in the library. All active toggles must match.
const LIB_TOGGLES = [
  { id: 'solo', label: 'Alone', test: (s) => s.needs.includes('solo') },
  { id: 'discreet', label: 'No one will notice', test: (s) => s.needs.includes('discreet') },
  { id: 'noprops', label: 'No supplies', test: (s) => s.props.every((p) => p.includes('(optional)')) },
  { id: 'still', label: 'Sitting still', test: (s) => !s.needs.includes('move') },
  { id: 'move', label: 'Movement', test: (s) => s.needs.includes('move') },
  { id: 'now', label: 'In the moment', test: (s) => s.needs.includes('now') },
  { id: 'quick', label: 'Under 2 min', test: (s) => s.needs.includes('quick') },
  { id: 'others', label: 'With others', test: (s) => s.needs.includes('others') },
];

function initLibrary() {
  const lib = window.STRATEGY_LIBRARY;
  const list = document.getElementById('lib-list');
  if (!lib || !list) return null;
  const search = document.getElementById('lib-search');
  const feel = document.getElementById('lib-feel');
  const body = document.getElementById('lib-body');
  const toggles = document.getElementById('lib-toggles');
  const count = document.getElementById('lib-count');
  const active = new Set();

  for (const [key, label] of Object.entries(lib.FEELS)) feel.append(el('option', { value: key }, label));
  for (const [key, label] of Object.entries(lib.BODY)) body.append(el('option', { value: key }, label));
  for (const t of LIB_TOGGLES) {
    const b = el('button', { type: 'button', class: 'chip lib-toggle', 'aria-pressed': 'false' }, t.label);
    b.addEventListener('click', () => {
      const on = !active.has(t.id);
      if (on) active.add(t.id);
      else active.delete(t.id);
      b.setAttribute('aria-pressed', String(on));
      vibrate(10);
      render();
    });
    toggles.append(b);
  }

  function card(s) {
    const details = el('details', { class: 'strategy' });
    const summary = el('summary');
    summary.append(
      el('span', { class: 'num' }, String(s.n).padStart(2, '0')),
      el('span', { class: 'name' }, s.name),
      el('span', { class: 'meta' }, [...s.needs.map((k) => lib.NEEDS[k]), ...(s.props.length ? [`Uses: ${s.props.join(', ')}`] : [])].join(' · ')),
    );
    const steps = el('ol', { class: 'steps' });
    for (const step of s.steps) steps.append(el('li', {}, step));
    const tagRow = (label, keys, names) => {
      const row = el('div', { class: 'tag-row' });
      row.append(el('span', { class: 'tag' }, label));
      for (const k of keys) row.append(el('span', { class: 'badge' }, names[k] || k));
      return row;
    };
    details.append(
      summary,
      el('p', { class: 'goal' }, s.goal),
      steps,
      el('p', { class: 'needs' }, s.props.length ? `You'll need: ${s.props.join(', ')}` : 'Nothing needed.'),
      tagRow('Helps with', s.feels, lib.FEELS),
      tagRow('Body', s.body, lib.BODY),
      el('p', { class: 'category' }, s.category),
    );
    const li = el('li');
    li.append(details);
    return li;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const tests = LIB_TOGGLES.filter((t) => active.has(t.id));
    const shown = lib.STRATEGIES.filter((s) =>
      (!feel.value || s.feels.includes(feel.value))
      && (!body.value || s.body.includes(body.value))
      && tests.every((t) => t.test(s))
      && (!q || `${s.name} ${s.goal} ${s.steps.join(' ')} ${s.props.join(' ')}`.toLowerCase().includes(q)));
    list.replaceChildren(...shown.map(card));
    count.textContent = shown.length
      ? `${shown.length} of ${lib.STRATEGIES.length} strategies`
      : 'Nothing matches. Try turning off a filter.';
  }

  search.addEventListener('input', render);
  feel.addEventListener('change', render);
  body.addEventListener('change', render);

  // Apply filters passed in the URL, e.g. #library?feel=angry&body=arms.
  return function apply(params) {
    if (params.has('feel') || params.has('body')) {
      search.value = '';
      active.clear();
      for (const b of toggles.children) b.setAttribute('aria-pressed', 'false');
    }
    if (params.has('feel')) feel.value = lib.FEELS[params.get('feel')] ? params.get('feel') : '';
    if (params.has('body')) body.value = lib.BODY[params.get('body')] ? params.get('body') : '';
    render();
  };
}

const ROUTES = ['home', 'library', 'sound', 'pmr', 'dump'];
let applyLibrary = null;
let scanBody = null;

function route() {
  const [name, query = ''] = location.hash.slice(1).split('?');
  const active = ROUTES.includes(name) ? name : 'home';
  for (const id of ROUTES) {
    document.getElementById(`view-${id}`).hidden = id !== active;
  }
  if (active === 'library' && applyLibrary) applyLibrary(new URLSearchParams(query));
  // The body scan plays the first time the home screen shows, not on every return to it.
  if (active === 'home' && scanBody) {
    scanBody();
    scanBody = null;
  }
}

const dialog = document.getElementById('helper-dialog');
document.getElementById('helper-open').addEventListener('click', () => {
  vibrate(10);
  dialog.showModal();
});
document.getElementById('helper-close').addEventListener('click', () => dialog.close());

for (const [id, region] of Object.entries(REGIONS)) region.id = id;
applyLibrary = initLibrary();
scanBody = initBodyMap();
window.addEventListener('hashchange', route);
route();

})();
