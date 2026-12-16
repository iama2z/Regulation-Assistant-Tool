// Each region: label, SVG shape, and possible emotions with a recommended technique + alternatives.
// `tool` links to an in-app tool route when one exists; `altTools` maps an alternative's text to a route.
export const REGIONS = {
  head: {
    label: 'Head',
    shape: '<ellipse cx="100" cy="42" rx="26" ry="30"/>',
    emotions: ['Overwhelmed', 'Worried', 'Racing thoughts'],
    recommended: {
      name: 'Thought dump',
      steps: 'Write everything out of your head, messy is fine. No one reads it.',
      tool: 'dump',
    },
    alternatives: ['Press palms on your forehead for 10 seconds', 'Name 5 things you can see'],
  },
  throat: {
    label: 'Throat',
    shape: '<rect x="86" y="70" width="28" height="22" rx="5"/>',
    emotions: ['Anxious', 'Sad', 'Holding back words'],
    recommended: {
      name: 'Long exhale',
      steps: 'Breathe in for 4, hum out for 8. Feel the buzz in your throat. Repeat 5 times.',
    },
    alternatives: ['Sip cold water slowly', 'Gently hum a low note'],
  },
  shoulders: {
    label: 'Shoulders',
    shape: '<path d="M62 94 Q78 88 82 92 L82 112 L58 118 Q52 104 62 94Z M138 94 Q122 88 118 92 L118 112 L142 118 Q148 104 138 94Z"/>',
    emotions: ['Stressed', 'Burdened', 'On guard'],
    recommended: {
      name: 'Squeeze & release',
      steps: 'Shrug up to your ears, hold 5, drop them. Notice the difference.',
      tool: 'pmr',
    },
    alternatives: ['Slow shoulder rolls backward', 'Lean on a wall and let it take your weight'],
  },
  chest: {
    label: 'Chest',
    shape: '<path d="M84 94 L116 94 L116 140 L84 140Z"/>',
    emotions: ['Panicked', 'Afraid', 'Heartbroken'],
    recommended: {
      name: 'Hand on heart + slow breath',
      steps: 'Rest a hand on your chest. Breathe out longer than you breathe in. Feel it slow.',
    },
    alternatives: ['Calming sound', 'Feel your feet on the floor'],
    altTools: { 'Calming sound': 'sound' },
  },
  stomach: {
    label: 'Stomach',
    shape: '<path d="M84 144 L116 144 L116 190 L84 190Z"/>',
    emotions: ['Nervous', 'Dread', 'Guilty'],
    recommended: {
      name: 'Belly breathing',
      steps: 'Hand on your belly. Breathe in so the hand rises, out slowly. 6 breaths.',
    },
    alternatives: ['Warm drink or warm hands on belly', 'Gentle stretch: arms up, then fold forward'],
  },
  hands: {
    label: 'Hands & arms',
    shape: '<path d="M56 122 L40 190 L34 214 L48 216 L60 192 L72 130Z M144 122 L160 190 L166 214 L152 216 L140 192 L128 130Z"/>',
    emotions: ['Angry', 'Frustrated', 'Restless'],
    recommended: {
      name: 'Squeeze & release',
      steps: 'Make tight fists for 5 seconds, then open and let go. Repeat 3 times.',
      tool: 'pmr',
    },
    alternatives: ['Push your palms hard against a wall', 'Run cold water over your hands'],
  },
  legs: {
    label: 'Legs & feet',
    shape: '<path d="M86 196 L98 196 L96 300 L92 350 L74 352 L80 300Z M114 196 L102 196 L104 300 L108 350 L126 352 L120 300Z"/>',
    emotions: ['Jittery', 'Want to run', 'Ungrounded'],
    recommended: {
      name: 'Press & ground',
      steps: 'Push your feet into the floor for 5 seconds, release. Notice the weight. Repeat.',
    },
    alternatives: ['Walk slowly, feeling each step', 'Wall sit for 20 seconds'],
  },
};
