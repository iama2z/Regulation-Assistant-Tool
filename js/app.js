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

const NOT_SURE = { name: 'Not sure', technique: T.exhale, alts: [T.five.name, T.cold.name] };

// Each emotion has one recommended technique and a few smaller alternatives.
const REGIONS = {
  head: {
    label: 'Head',
    emotions: [
      { name: 'Overwhelmed', technique: T.dump, alts: [T.five.name, T.cold.name] },
      { name: 'Worried', technique: T.five, alts: [T.dump.name, T.exhale.name] },
      { name: 'Racing thoughts', technique: T.dump, alts: [T.sound.name, T.five.name] },
      { name: 'Foggy', technique: T.cold, alts: [T.five.name, T.walk.name] },
      NOT_SURE,
    ],
  },
  throat: {
    label: 'Throat',
    emotions: [
      { name: 'Anxious', technique: T.exhale, alts: [T.hum.name, T.cold.name] },
      { name: 'Sad', technique: T.hum, alts: [T.heart.name, T.sound.name] },
      { name: 'Words stuck', technique: T.dump, alts: [T.hum.name, T.exhale.name] },
      NOT_SURE,
    ],
  },
  chest: {
    label: 'Chest',
    emotions: [
      { name: 'Panicked', technique: T.exhale, alts: [T.cold.name, T.ground.name] },
      { name: 'Afraid', technique: T.heart, alts: [T.five.name, T.sound.name] },
      { name: 'Heartbroken', technique: T.heart, alts: [T.sound.name, T.dump.name] },
      NOT_SURE,
    ],
  },
  stomach: {
    label: 'Stomach',
    emotions: [
      { name: 'Nervous', technique: T.belly, alts: [T.exhale.name, T.cold.name] },
      { name: 'Dread', technique: T.ground, alts: [T.belly.name, T.five.name] },
      { name: 'Guilty', technique: T.dump, alts: [T.heart.name, T.belly.name] },
      NOT_SURE,
    ],
  },
  arms: {
    label: 'Arms & hands',
    emotions: [
      { name: 'Angry', technique: T.squeeze, alts: [T.wall.name, T.cold.name] },
      { name: 'Frustrated', technique: T.wall, alts: [T.squeeze.name, T.exhale.name] },
      { name: 'Restless', technique: T.cold, alts: [T.squeeze.name, T.walk.name] },
      NOT_SURE,
    ],
  },
  legs: {
    label: 'Legs & feet',
    emotions: [
      { name: 'Jittery', technique: T.ground, alts: [T.squeeze.name, T.walk.name] },
      { name: 'Want to run', technique: T.walk, alts: [T.ground.name, T.wall.name] },
      { name: 'Ungrounded', technique: T.ground, alts: [T.five.name, T.heart.name] },
      NOT_SURE,
    ],
  },
};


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
