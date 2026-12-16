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
export const REGIONS = {
  head: {
    label: 'Head',
    shape: '<circle cx="100" cy="46" r="34"/>',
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
    shape: '<rect x="86" y="82" width="28" height="22" rx="7"/>',
    emotions: [
      { name: 'Anxious', technique: T.exhale, alts: [T.hum.name, T.cold.name] },
      { name: 'Sad', technique: T.hum, alts: [T.heart.name, T.sound.name] },
      { name: 'Words stuck', technique: T.dump, alts: [T.hum.name, T.exhale.name] },
      NOT_SURE,
    ],
  },
  chest: {
    label: 'Chest',
    shape: '<path d="M72 108 Q100 100 128 108 L124 162 L76 162Z"/>',
    emotions: [
      { name: 'Panicked', technique: T.exhale, alts: [T.cold.name, T.ground.name] },
      { name: 'Afraid', technique: T.heart, alts: [T.five.name, T.sound.name] },
      { name: 'Heartbroken', technique: T.heart, alts: [T.sound.name, T.dump.name] },
      NOT_SURE,
    ],
  },
  stomach: {
    label: 'Stomach',
    shape: '<path d="M76 166 L124 166 L121 216 L79 216Z"/>',
    emotions: [
      { name: 'Nervous', technique: T.belly, alts: [T.exhale.name, T.cold.name] },
      { name: 'Dread', technique: T.ground, alts: [T.belly.name, T.five.name] },
      { name: 'Guilty', technique: T.dump, alts: [T.heart.name, T.belly.name] },
      NOT_SURE,
    ],
  },
  arms: {
    label: 'Arms & hands',
    shape: '<path d="M66 110 Q52 112 49 128 L38 196 Q35 216 47 222 Q60 226 62 208 L73 142Z M134 110 Q148 112 151 128 L162 196 Q165 216 153 222 Q140 226 138 208 L127 142Z"/>',
    emotions: [
      { name: 'Angry', technique: T.squeeze, alts: [T.wall.name, T.cold.name] },
      { name: 'Frustrated', technique: T.wall, alts: [T.squeeze.name, T.exhale.name] },
      { name: 'Restless', technique: T.cold, alts: [T.squeeze.name, T.walk.name] },
      NOT_SURE,
    ],
  },
  legs: {
    label: 'Legs & feet',
    shape: '<path d="M80 220 L99 220 L97 300 L96 344 L68 352 L70 336 L80 300Z M120 220 L101 220 L103 300 L104 344 L132 352 L130 336 L120 300Z"/>',
    emotions: [
      { name: 'Jittery', technique: T.ground, alts: [T.squeeze.name, T.walk.name] },
      { name: 'Want to run', technique: T.walk, alts: [T.ground.name, T.wall.name] },
      { name: 'Ungrounded', technique: T.ground, alts: [T.five.name, T.heart.name] },
      NOT_SURE,
    ],
  },
};
