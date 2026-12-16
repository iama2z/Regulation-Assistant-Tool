// Content for the body map. Classic script (no modules) so the page also works from file://.
(function () {
'use strict';

// Energy 1 (lowest) to 5 (highest), shown as yellow to dark red. Colour describes energy, not good or bad.
const ENERGY = [null, '#FACC15', '#FB923C', '#FCA5A5', '#EF4444', '#B91C1C'];

const MODES = {
  move: 'Needs room to move',
  seated: 'Works sitting down',
  sound: 'Makes a little sound',
  hidden: 'No one will notice',
};

// Techniques use no materials. `tool` links to an in-app tool route.
const T = {};
function tech(id, name, mode, steps, tool) {
  T[id] = { name, mode, steps };
  if (tool) T[id].tool = tool;
}

// Moving
tech('shake', 'Shake it out', 'move', 'Stand up and shake your hands, arms, then legs for 20 seconds. Let it all go loose.');
tech('stomp', 'Stomp & push', 'move', 'Stomp your feet 10 times. Then push your palms hard into a wall or the air for 10 seconds. Let go slowly.');
tech('jacks', 'Burn it off', 'move', 'Do 15 jumping jacks or run in place for 30 seconds. Then stand still and notice your heartbeat.');
tech('walk', 'Slow walk', 'move', 'Walk slowly. Feel each heel, then each toe, for one minute.');
tech('stretch', 'Big stretch', 'move', 'Reach both arms up high and stretch tall. Then fold forward and let your arms hang. Repeat 3 times.');
tech('dance', 'Move with it', 'move', 'Play a song in your head or out loud and move however feels good for 30 seconds.');

// Seated
tech('chairpush', 'Chair push', 'seated', 'Press your palms down on the seat or your legs as hard as you can for 10 seconds. Then release and feel your arms go heavy.');
tech('palms', 'Palm press', 'seated', 'Press your palms together in front of your chest, hard, for 10 seconds. Release slowly.');
tech('squeeze', 'Squeeze & release', 'seated', 'Squeeze your fists tight for 5 seconds, then let go. Notice the difference.', 'pmr');
tech('rolls', 'Shoulder & neck rolls', 'seated', 'Roll your shoulders back 5 times. Then slowly tilt your head from ear to ear.');
tech('exhale', 'Long exhale', 'seated', 'Breathe in for 4, out slowly for 8. Repeat 5 times.');
tech('belly', 'Belly breathing', 'seated', 'Put a hand on your belly. Breathe in so the hand rises, then out slowly. 6 breaths.');
tech('heart', 'Hand on heart', 'seated', 'Rest a hand on your chest. Breathe out longer than you breathe in. Feel it slow.');
tech('hug', 'Butterfly hug', 'seated', 'Cross your arms over your chest and tap each shoulder slowly, left, right, left, right, for 30 seconds.');
tech('ground', 'Press & ground', 'seated', 'Sitting or standing, press both feet into the floor for 5 seconds, then release. Repeat 5 times.');
tech('savor', 'Soak it in', 'seated', 'Pause. Notice where you feel this in your body and let it grow for a few breaths.');
tech('share', 'Share it', 'seated', 'Tell someone you trust how you feel, or decide who you will tell later.');
tech('dump', 'Thought dump', 'seated', 'Write everything out of your head. Messy is fine. No one reads it.', 'dump');
tech('sound', 'Calming sound', 'seated', 'Put on a sound and just listen for one minute.', 'sound');

// Uses sound
tech('hum', 'Humming', 'sound', 'Breathe in, then hum low on the way out. Feel the buzz. Repeat 5 times.');
tech('sigh', 'Big sigh', 'sound', 'Breathe in through your nose, then let out a loud, slow sigh. Repeat 3 times.');

// Invisible to anyone nearby
tech('tongue', 'Tongue press', 'hidden', 'Press your tongue firmly to the roof of your mouth for 10 seconds. Then let it drop and relax your jaw.');
tech('eyes', 'Slow eye tracking', 'hidden', 'Without moving your head, slowly look left, then right, then up, then down. Take your time. 3 rounds.');
tech('toes', 'Toe curl', 'hidden', 'Inside your shoes, curl your toes tight for 5 seconds, then release. Repeat 5 times.');
tech('fingers', 'Finger taps', 'hidden', 'Touch your thumb to each fingertip, one by one, slowly. Count each tap in your head.');
tech('five', '5 things', 'hidden', 'Look around. Silently name 5 things you can see, one at a time.');
tech('box', 'Box breathing', 'hidden', 'Breathe in for 4, hold for 4, out for 4, hold for 4. Repeat 4 times, quietly.');
tech('jaw', 'Soften your face', 'hidden', 'Unclench your jaw, let your tongue rest, drop your shoulders, and soften your eyes.');
tech('name', 'Name it', 'hidden', 'In your head, say: "I notice I\'m feeling ___." Naming a feeling can make it smaller.');
tech('safe', 'Safe place', 'hidden', 'Soften your eyes and picture a place where you feel safe. Add one detail: a sound, a smell, a colour.');
tech('mdump', 'Mental dump', 'hidden', 'In your head, put each thought into a box and close the lid. You can open it later.');
tech('thanks', 'Three good things', 'hidden', 'Silently list three things, big or small, that are okay right now.');
tech('count', 'Count back', 'hidden', 'Count backward from 100 by 7s in your head. Slow and steady.');
tech('anchor', 'Feel your seat', 'hidden', 'Notice the chair or ground holding you up. Feel where your body touches it. Breathe out.');

// Options run from best fit (first, shown largest) to most discreet (last, shown smallest).
function E(name, energy, ids) {
  return {
    name,
    energy,
    options: ids.split(' ').map((id) => {
      if (!T[id]) throw new Error(`Unknown technique "${id}" for ${name}`);
      return T[id];
    }),
  };
}
const NOT_SURE = E('Not sure', null, 'exhale five name tongue');

const REGIONS = {
  head: {
    label: 'Head',
    emotions: [
      E('Bored', 1, 'walk rolls count fingers'),
      E('Foggy', 1, 'stretch rolls five tongue'),
      E('Confused', 2, 'dump name mdump eyes'),
      E('Distracted', 2, 'stretch rolls five fingers'),
      E('Focused', 2, 'savor rolls thanks eyes'),
      E('Worried', 3, 'five exhale mdump tongue'),
      E('Curious', 3, 'dump savor thanks fingers'),
      E('Overwhelmed', 4, 'dump exhale mdump eyes'),
      E('Racing thoughts', 4, 'dump sound count eyes'),
      NOT_SURE,
    ],
  },
  throat: {
    label: 'Throat',
    emotions: [
      E('Sad', 1, 'hug sound safe jaw'),
      E('Shy', 2, 'exhale anchor name toes'),
      E('Words stuck', 2, 'dump hum name jaw'),
      E('Embarrassed', 3, 'exhale hug name jaw'),
      E('Choked up', 3, 'sigh exhale hug tongue'),
      E('Anxious', 4, 'exhale hum box tongue'),
      E('Want to scream', 5, 'stomp sigh palms tongue'),
      NOT_SURE,
    ],
  },
  chest: {
    label: 'Chest',
    emotions: [
      E('Calm', 1, 'savor belly thanks eyes'),
      E('Content', 1, 'savor heart thanks jaw'),
      E('Lonely', 1, 'share hug heart safe'),
      E('Disappointed', 2, 'walk heart name jaw'),
      E('Grateful', 2, 'share savor thanks jaw'),
      E('Hopeful', 2, 'savor share thanks fingers'),
      E('Heartbroken', 2, 'heart hug sound safe'),
      E('Proud', 3, 'dance share savor thanks'),
      E('Afraid', 4, 'ground heart five toes'),
      E('Excited', 4, 'dance shake savor fingers'),
      E('Panicked', 5, 'exhale palms five toes'),
      NOT_SURE,
    ],
  },
  stomach: {
    label: 'Stomach',
    emotions: [
      E('Guilty', 2, 'dump heart name jaw'),
      E('Ashamed', 2, 'heart hug name jaw'),
      E('Nervous', 3, 'shake belly box toes'),
      E('Dread', 3, 'ground belly mdump toes'),
      E('Jealous', 3, 'dump exhale name jaw'),
      E('Disgusted', 3, 'shake sigh exhale five'),
      E('Butterflies', 3, 'shake belly savor toes'),
      E('Sick with worry', 4, 'belly dump box tongue'),
      E('Terrified', 5, 'exhale chairpush five toes'),
      NOT_SURE,
    ],
  },
  arms: {
    label: 'Arms & hands',
    emotions: [
      E('Annoyed', 1, 'shake squeeze exhale tongue'),
      E('Impatient', 2, 'walk rolls box fingers'),
      E('Restless', 2, 'walk squeeze rolls toes'),
      E('Frustrated', 3, 'stomp squeeze chairpush jaw'),
      E('Tense', 3, 'stretch squeeze rolls jaw'),
      E('Playful', 3, 'dance share savor fingers'),
      E('Angry', 4, 'stomp chairpush exhale tongue'),
      E('Determined', 4, 'jacks chairpush box eyes'),
      E('Rage', 5, 'jacks palms exhale tongue'),
      NOT_SURE,
    ],
  },
  legs: {
    label: 'Legs & feet',
    emotions: [
      E('Tired', 1, 'stretch belly anchor eyes'),
      E('Heavy', 1, 'walk rolls anchor toes'),
      E('Ungrounded', 2, 'ground anchor five toes'),
      E('Frozen', 2, 'shake ground name toes'),
      E('Jittery', 3, 'shake ground squeeze toes'),
      E('Energetic', 4, 'dance jacks savor fingers'),
      E('Want to run', 4, 'jacks ground chairpush toes'),
      NOT_SURE,
    ],
  },
};

// Plain-language meaning and an example for each feeling (shown on long press).
const ABOUT = {
  'Bored': ['Nothing feels interesting and your mind wants something to do.', 'A long wait with nothing to do.'],
  'Foggy': ['Your head feels cloudy and it\'s hard to focus or think.', 'Reading the same line three times and nothing sticks.'],
  'Confused': ['Things don\'t make sense and you can\'t tell what to do next.', 'Getting instructions that seem to say two different things.'],
  'Distracted': ['Your attention keeps sliding away from what you\'re doing.', 'Trying to listen while your mind drifts to something else.'],
  'Focused': ['Your mind is settled on one thing and it feels clear.', 'Getting lost in a drawing or a game.'],
  'Worried': ['Your mind keeps picturing something that might go wrong.', 'Lying awake thinking about a test tomorrow.'],
  'Curious': ['You want to know more and your mind feels open.', 'Wondering how something works and wanting to look closer.'],
  'Overwhelmed': ['Too many things at once, and your brain can\'t sort them.', 'Homework, chores and a text all pile up and you freeze.'],
  'Racing thoughts': ['Thoughts come fast and jump around, and you can\'t slow them.', 'Trying to sleep while your brain replays the whole day.'],
  'Not sure': ['It\'s okay to not have a word for it. A feeling can be there without a name.', 'Something just feels off, but you can\'t say what.'],
  'Sad': ['A heavy, low feeling, often about a loss or a letdown.', 'A friend cancels plans and you feel flat and teary.'],
  'Shy': ['Feeling unsure or small around other people.', 'Wanting to join in but staying quiet.'],
  'Words stuck': ['You want to say something but it won\'t come out.', 'You know what you want to tell someone, but your throat locks up.'],
  'Embarrassed': ['Hot and self-conscious because you feel others noticed a slip.', 'Tripping or saying the wrong thing in front of people.'],
  'Choked up': ['A tight throat when feelings get big, close to tears.', 'Trying not to cry while talking about something that matters.'],
  'Anxious': ['A buzzing, uneasy feeling that something bad could happen.', 'Your stomach flips before speaking in front of the class.'],
  'Want to scream': ['A huge feeling that needs to come out right now.', 'Everything piles up and you feel ready to burst.'],
  'Calm': ['Quiet and settled in your body, with nothing pulling at you.', 'Sitting by a window after a good day.'],
  'Content': ['Fine just as things are, with nothing missing.', 'Cozy and comfortable with nowhere else to be.'],
  'Lonely': ['Feeling alone or cut off, even if people are around.', 'Sitting at a table where nobody is talking to you.'],
  'Disappointed': ['Let down because something didn\'t go the way you hoped.', 'A plan you were looking forward to falls through.'],
  'Grateful': ['Warm thankfulness for someone or something.', 'A friend helps you out when you didn\'t expect it.'],
  'Hopeful': ['A light feeling that good things could happen.', 'Waiting for news you hope will be good.'],
  'Heartbroken': ['A deep ache after losing someone or something you care about.', 'A close friendship ends, or a pet dies.'],
  'Proud': ['Feeling good about something you did or who you are.', 'Finishing something that was hard.'],
  'Afraid': ['Feeling unsafe or threatened, by something real or imagined.', 'Hearing a loud bang in the dark.'],
  'Excited': ['Fizzy, energised and looking forward to something.', 'The night before a trip or a big event.'],
  'Panicked': ['A sudden rush of fear: fast heart, fast breathing, wanting out.', 'Your heart pounds when you lose sight of someone in a crowd.'],
  'Guilty': ['A heavy feeling that you did something wrong.', 'You said something unkind and keep replaying it.'],
  'Ashamed': ['Feeling bad about who you are, not just something you did.', 'Wanting to hide after a mistake others saw.'],
  'Nervous': ['Fluttery and unsure before something that matters.', 'Butterflies before a game or first day at a new place.'],
  'Dread': ['A sinking feeling about something coming up that you don\'t want to face.', 'Sunday evening, thinking about Monday.'],
  'Jealous': ['Wanting what someone else has, or fearing you\'ll lose your place.', 'A friend spends time with someone else and you feel left out.'],
  'Disgusted': ['A strong "yuck" reaction to something that feels wrong or gross.', 'Smelling something rotten, or seeing someone treated cruelly.'],
  'Butterflies': ['A fluttery mix of nervous and excited in your belly.', 'Waiting to go on stage or to see someone you like.'],
  'Sick with worry': ['Worry so strong it makes your body feel unwell.', 'Waiting for news about someone you care about.'],
  'Terrified': ['Extreme fear, as if you are in real danger.', 'A sudden scare, like nearly being hit by a car.'],
  'Annoyed': ['A small irritation, like a pebble in your shoe.', 'Someone keeps tapping their pen next to you.'],
  'Impatient': ['Wanting things to move faster than they are.', 'A slow line when you\'re in a hurry.'],
  'Restless': ['You can\'t settle and your body wants to move.', 'Sitting through a long class when you want to jump up.'],
  'Frustrated': ['Stuck and annoyed because something won\'t work or go your way.', 'Trying a puzzle or a task again and again without success.'],
  'Tense': ['Muscles tight and braced, like you\'re waiting for something.', 'Clenched hands and shoulders before a hard conversation.'],
  'Playful': ['Light, silly and ready for fun.', 'Joking around and laughing with friends.'],
  'Angry': ['Heat and tension when something feels unfair or hurtful.', 'Someone breaks your things or blames you for something you didn\'t do.'],
  'Determined': ['Strong drive to keep going and get something done.', 'Pushing to finish a hard level or a tough workout.'],
  'Rage': ['Overwhelming anger, so big it\'s hard to think.', 'Something very unfair happens and your whole body burns.'],
  'Tired': ['Low on energy; your body wants rest.', 'Heavy eyes after a long day.'],
  'Heavy': ['Your body feels weighed down and slow.', 'Hard to get up and start anything.'],
  'Ungrounded': ['Floaty or disconnected, like you aren\'t fully in the room.', 'Feeling far away after bad news.'],
  'Frozen': ['Stuck in place, not able to move or decide.', 'Freezing when someone puts you on the spot.'],
  'Jittery': ['Shaky, wired energy, like too much fuel in your body.', 'Shaky legs after a scare or too much sugar.'],
  'Energetic': ['Lots of energy and a body that wants to go.', 'Bouncing around after good news.'],
  'Want to run': ['A strong urge to get away from what\'s happening.', 'A tense argument and you want to leave the room.'],
};

window.CalmData = { ENERGY, MODES, REGIONS, ABOUT };
})();
