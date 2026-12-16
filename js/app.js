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

// Reusable techniques. `tool` links to an in-app tool route.
const T = {
  exhale: { name: 'Long exhale', steps: 'Breathe in for 4, out slowly for 8. Repeat 5 times.' },
  belly: { name: 'Belly breathing', steps: 'Hand on your belly. Breathe in so the hand rises, out slowly. 6 breaths.' },
  heart: { name: 'Hand on heart', steps: 'Rest a hand on your chest. Breathe out longer than you breathe in. Feel it slow.' },
  ground: { name: 'Press & ground', steps: 'Push your feet into the floor for 5 seconds, release. Notice the weight. Repeat.' },
  five: { name: '5 things', steps: 'Look around. Name 5 things you can see, one at a time.' },
  cold: { name: 'Cold reset', steps: 'Run cold water over your hands or hold something cold for 30 seconds.' },
  wall: { name: 'Wall push', steps: 'Push your palms hard into a wall for 10 seconds. Let go slowly.' },
  walk: { name: 'Slow walk', steps: 'Walk slowly. Feel each heel, then each toe, for one minute.' },
  hum: { name: 'Humming', steps: 'Breathe in, then hum low on the way out. Feel the buzz. Repeat 5 times.' },
  squeeze: { name: 'Squeeze & release', steps: 'Squeeze tight for 5 seconds, then let go. Notice the difference.', tool: 'pmr' },
  dump: { name: 'Thought dump', steps: 'Write everything out of your head. Messy is fine. No one reads it.', tool: 'dump' },
  sound: { name: 'Calming sound', steps: 'Put on a sound and just listen for one minute.', tool: 'sound' },
};

const NOT_SURE = { name: 'Not sure', technique: T.exhale, alts: [T.five, T.cold] };

// Each emotion has one recommended technique and a few smaller alternatives.
const REGIONS = {
  head: {
    label: 'Head',
    emotions: [
      { name: 'Overwhelmed', technique: T.dump, alts: [T.five, T.cold] },
      { name: 'Worried', technique: T.five, alts: [T.dump, T.exhale] },
      { name: 'Racing thoughts', technique: T.dump, alts: [T.sound, T.five] },
      { name: 'Foggy', technique: T.cold, alts: [T.five, T.walk] },
      NOT_SURE,
    ],
  },
  throat: {
    label: 'Throat',
    emotions: [
      { name: 'Anxious', technique: T.exhale, alts: [T.hum, T.cold] },
      { name: 'Sad', technique: T.hum, alts: [T.heart, T.sound] },
      { name: 'Words stuck', technique: T.dump, alts: [T.hum, T.exhale] },
      NOT_SURE,
    ],
  },
  chest: {
    label: 'Chest',
    emotions: [
      { name: 'Panicked', technique: T.exhale, alts: [T.cold, T.ground] },
      { name: 'Afraid', technique: T.heart, alts: [T.five, T.sound] },
      { name: 'Heartbroken', technique: T.heart, alts: [T.sound, T.dump] },
      NOT_SURE,
    ],
  },
  stomach: {
    label: 'Stomach',
    emotions: [
      { name: 'Nervous', technique: T.belly, alts: [T.exhale, T.cold] },
      { name: 'Dread', technique: T.ground, alts: [T.belly, T.five] },
      { name: 'Guilty', technique: T.dump, alts: [T.heart, T.belly] },
      NOT_SURE,
    ],
  },
  arms: {
    label: 'Arms & hands',
    emotions: [
      { name: 'Angry', technique: T.squeeze, alts: [T.wall, T.cold] },
      { name: 'Frustrated', technique: T.wall, alts: [T.squeeze, T.exhale] },
      { name: 'Restless', technique: T.cold, alts: [T.squeeze, T.walk] },
      NOT_SURE,
    ],
  },
  legs: {
    label: 'Legs & feet',
    emotions: [
      { name: 'Jittery', technique: T.ground, alts: [T.squeeze, T.walk] },
      { name: 'Want to run', technique: T.walk, alts: [T.ground, T.wall] },
      { name: 'Ungrounded', technique: T.ground, alts: [T.five, T.heart] },
      NOT_SURE,
    ],
  },
};


// Plain-language meaning and an example for each feeling (shown on long press).
const ABOUT = {
  'Overwhelmed': ['Too many things at once, and your brain can\'t sort them.', 'Homework, chores and a text all pile up and you freeze.'],
  'Worried': ['Your mind keeps picturing something that might go wrong.', 'Lying awake thinking about a test tomorrow.'],
  'Racing thoughts': ['Thoughts come fast and jump around, and you can\'t slow them.', 'Trying to sleep while your brain replays the whole day.'],
  'Foggy': ['Your head feels cloudy and it\'s hard to focus or think.', 'Reading the same line three times and nothing sticks.'],
  'Not sure': ['It\'s okay to not have a word for it. A feeling can be there without a name.', 'Something just feels off, but you can\'t say what.'],
  'Anxious': ['A buzzing, uneasy feeling that something bad could happen.', 'Your stomach flips before speaking in front of the class.'],
  'Sad': ['A heavy, low feeling, often about a loss or a letdown.', 'A friend cancels plans and you feel flat and teary.'],
  'Words stuck': ['You want to say something but it won\'t come out.', 'You know what you want to tell someone, but your throat locks up.'],
  'Panicked': ['A sudden rush of fear: fast heart, fast breathing, wanting out.', 'Your heart pounds when you lose sight of someone in a crowd.'],
  'Afraid': ['Feeling unsafe or threatened, by something real or imagined.', 'Hearing a loud bang in the dark.'],
  'Heartbroken': ['A deep ache after losing someone or something you care about.', 'A close friendship ends, or a pet dies.'],
  'Nervous': ['Fluttery and unsure before something that matters.', 'Butterflies before a game or first day at a new place.'],
  'Dread': ['A sinking feeling about something coming up that you don\'t want to face.', 'Sunday evening, thinking about Monday.'],
  'Guilty': ['A heavy feeling that you did something wrong.', 'You said something unkind and keep replaying it.'],
  'Angry': ['Heat and tension when something feels unfair or hurtful.', 'Someone breaks your things or blames you for something you didn\'t do.'],
  'Frustrated': ['Stuck and annoyed because something won\'t work or go your way.', 'Trying a puzzle or a task again and again without success.'],
  'Restless': ['You can\'t settle and your body wants to move.', 'Sitting through a long class when you want to jump up.'],
  'Jittery': ['Shaky, wired energy, like too much fuel in your body.', 'Shaky legs after a scare or too much sugar.'],
  'Want to run': ['A strong urge to get away from what\'s happening.', 'A tense argument and you want to leave the room.'],
  'Ungrounded': ['Floaty or disconnected, like you aren\'t fully in the room.', 'Feeling far away after bad news.'],
};

const XP_PER_QUEST = 10;
const LONG_PRESS_MS = 500;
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
      showQuest(dialog, region, emotion, emotion.technique, []);
    });
    chips.append(chip);
  }
  dialog.append(chips, el('p', { class: 'hint' }, 'Not sure what a feeling means? Press and hold it.'));
}

function showAbout(dialog, region, emotion) {
  dialog.replaceChildren(...head(dialog, region, emotion.name));
  const [meaning, example] = ABOUT[emotion.name];
  const card = el('div', { class: 'card about' });
  card.append(
    el('p', { class: 'tag' }, 'What it means'),
    el('p', {}, meaning),
    el('p', { class: 'tag' }, 'For example'),
    el('p', {}, example),
  );
  const yes = el('button', { type: 'button', class: 'pill primary' }, 'This is how I feel');
  yes.addEventListener('click', () => showQuest(dialog, region, emotion, emotion.technique, []));
  const back = el('button', { type: 'button', class: 'pill' }, 'Back');
  back.addEventListener('click', () => showEmotions(dialog, region));
  dialog.append(card, yes, back);
  // Swallow the finger-lift from the long press so it can't tap a button in this new view.
  dialog.style.pointerEvents = 'none';
  setTimeout(() => { dialog.style.pointerEvents = ''; }, 400);
}

function showQuest(dialog, region, emotion, technique, tried) {
  const options = [emotion.technique, ...emotion.alts];
  const others = options.filter((t) => t !== technique);
  const isRecommended = technique === emotion.technique;
  dialog.replaceChildren(...head(dialog, region, `${emotion.name}? That's okay. Here's one thing to try.`));

  const card = el('div', { class: 'card' });
  card.append(
    el('p', { class: 'tag amber' }, isRecommended ? 'Recommended' : 'Your pick'),
    el('h2', {}, technique.name),
    el('p', {}, technique.steps),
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

  dialog.append(el('p', { class: 'alts-label' }, 'Or try'));
  const alts = el('div', { class: 'alts' });
  for (const alt of others) {
    const b = el('button', { type: 'button', class: 'alt' }, alt.name);
    b.addEventListener('click', () => {
      vibrate(10);
      showQuest(dialog, region, emotion, alt, tried);
    });
    alts.append(b);
  }
  dialog.append(alts);
  const feelKey = FEEL_KEYS[emotion.name];
  const more = el('a', { class: 'link more', href: `#library?feel=${feelKey || ''}&body=${region.id}` }, 'More ideas in the strategy library');
  dialog.append(more);
  const back = el('button', { type: 'button', class: 'link' }, 'Pick a different feeling');
  back.addEventListener('click', () => showEmotions(dialog, region));
  dialog.append(back);
}

function showDone(dialog, region, emotion, xp, tried) {
  dialog.replaceChildren(...head(dialog, region, 'Nice work. You did something for yourself.'));
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const leveled = xp % XP_PER_LEVEL === 0;
  dialog.append(el('p', { class: 'cheer' }, leveled ? `Level ${level} reached` : `+${XP_PER_QUEST} calm`));

  const next = [emotion.technique, ...emotion.alts].find((t) => !tried.includes(t));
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


// Body-map feeling names mapped to strategy library feeling keys (see js/strategies.js).
const FEEL_KEYS = {
  'Overwhelmed': 'overwhelmed', 'Worried': 'worried', 'Racing thoughts': 'racing', 'Foggy': 'ungrounded',
  'Not sure': 'unsure', 'Anxious': 'anxious', 'Sad': 'sad', 'Words stuck': 'unsure',
  'Panicked': 'panicked', 'Afraid': 'panicked', 'Heartbroken': 'sad', 'Nervous': 'anxious',
  'Dread': 'worried', 'Guilty': 'guilty', 'Angry': 'angry', 'Frustrated': 'frustrated',
  'Restless': 'restless', 'Jittery': 'restless', 'Want to run': 'panicked', 'Ungrounded': 'ungrounded',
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

function route() {
  const [name, query = ''] = location.hash.slice(1).split('?');
  const active = ROUTES.includes(name) ? name : 'home';
  for (const id of ROUTES) {
    document.getElementById(`view-${id}`).hidden = id !== active;
  }
  if (active === 'library' && applyLibrary) applyLibrary(new URLSearchParams(query));
}

const dialog = document.getElementById('helper-dialog');
document.getElementById('helper-open').addEventListener('click', () => {
  vibrate(10);
  dialog.showModal();
});
document.getElementById('helper-close').addEventListener('click', () => dialog.close());

for (const [id, region] of Object.entries(REGIONS)) region.id = id;
applyLibrary = initLibrary();
window.addEventListener('hashchange', route);
route();
initBodyMap();

})();
