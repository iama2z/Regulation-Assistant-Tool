// Artwork and copy for the calm buddy, one drawing per growth stage.
// Classic script (no modules) so the page also works from file://.
(function () {
'use strict';

// One color per rebirth. The list repeats after the last one.
const COLORS = ['#D94E28', '#2F9E8F', '#7B5CC4', '#C58A00', '#3B7FC4', '#D1467C'];

const art = (inner) => `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">${inner}</svg>`;
const leaf = (x, y, deg, scale = 1) =>
  `<path class="leaf" transform="translate(${x} ${y}) rotate(${deg}) scale(${scale})" d="M0 0C-9-5-10-15 0-22C10-15 9-5 0 0Z"/>`;
const eyes = (y, dx, r) =>
  `<ellipse class="eye" cx="${60 - dx}" cy="${y}" rx="${r}" ry="${r * 1.15}"/><ellipse class="eye" cx="${60 + dx}" cy="${y}" rx="${r}" ry="${r * 1.15}"/>`;
const smile = (y, w) => `<path class="line" d="M${60 - w} ${y}Q60 ${y + 6} ${60 + w} ${y}"/>`;
const cheeks = (y, dx) =>
  `<circle class="blush" cx="${60 - dx}" cy="${y}" r="4.5"/><circle class="blush" cx="${60 + dx}" cy="${y}" r="4.5"/>`;
// The star sits in a positioned wrapper because the twinkle animation replaces any transform on the star itself.
const sparkle = (x, y, s) =>
  `<g class="star" transform="translate(${x} ${y}) scale(${s})"><path class="spark" d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z"/></g>`;

const STAGES = [
  {
    name: 'Egg',
    note: 'Something is stirring inside. Try a strategy to help it hatch.',
    art: art(`
      <ellipse class="shadow" cx="60" cy="112" rx="27" ry="4.5"/>
      <g class="rock">
        <path class="body" d="M60 26C78 26 91 62 91 82C91 99 78 110 60 110C42 110 29 99 29 82C29 62 42 26 60 26Z"/>
        <g class="spots"><ellipse cx="46" cy="70" rx="5" ry="4"/><circle cx="73" cy="56" r="3.4"/><ellipse cx="73" cy="88" rx="5.5" ry="4.5"/><circle cx="47" cy="96" r="3.4"/><circle cx="61" cy="42" r="2.6"/></g>
        <path class="line crack c1" d="M52 31L58 40L52 48L59 56"/>
        <path class="line crack c2" d="M59 56L68 61L67 70L76 76"/>
      </g>`),
  },
  {
    name: 'Hatchling',
    grew: 'Your egg hatched.',
    note: 'Hello. You helped it hatch.',
    art: art(`
      <ellipse class="shadow" cx="60" cy="112" rx="31" ry="4.5"/>
      <g class="bob">
        <ellipse class="body" cx="60" cy="76" rx="29" ry="27"/>
        ${eyes(72, 10, 3.6)}${smile(81, 5)}${cheeks(80, 18)}
        <path class="shell" d="M26 92L35 84L44 93L52 84L60 93L68 84L76 93L85 84L94 92C94 103 80 110 60 110C40 110 26 103 26 92Z"/>
        <path class="shell" transform="rotate(-9 60 54)" d="M33 56C33 36 45 26 60 26C75 26 87 36 87 56L79 49L72 58L65 49L58 58L51 49L41 58Z"/>
      </g>`),
  },
  {
    name: 'Sprout',
    grew: 'Your buddy grew into a Sprout.',
    note: 'A little sprout is growing, just like your calm.',
    art: art(`
      <ellipse class="shadow" cx="60" cy="112" rx="34" ry="4.5"/>
      <g class="bob">
        <g class="sprout">
          <path class="stem" d="M60 52C60 46 60 42 60 36"/>
          ${leaf(60, 38, -44)}${leaf(60, 38, 44)}
        </g>
        <ellipse class="body" cx="26" cy="80" rx="7" ry="12" transform="rotate(18 26 80)"/>
        <ellipse class="body" cx="94" cy="80" rx="7" ry="12" transform="rotate(-18 94 80)"/>
        <ellipse class="body" cx="45" cy="105" rx="11" ry="6"/>
        <ellipse class="body" cx="75" cy="105" rx="11" ry="6"/>
        <ellipse class="body" cx="60" cy="80" rx="33" ry="29"/>
        <ellipse class="belly" cx="60" cy="90" rx="19" ry="14"/>
        ${eyes(74, 12, 4)}${smile(84, 6)}${cheeks(84, 22)}
      </g>`),
  },
  {
    name: 'Sapling',
    grew: 'Your buddy grew into a Sapling.',
    note: 'Taller and stronger. It likes it when you look after yourself.',
    art: art(`
      <ellipse class="shadow" cx="60" cy="112" rx="36" ry="4.5"/>
      <g class="bob">
        <g class="sprout">
          <path class="stem" d="M60 42L60 24"/><path class="stem" d="M60 34L49 26"/><path class="stem" d="M60 34L71 26"/>
          ${leaf(60, 25, 0, 0.95)}${leaf(49, 27, -58, 0.85)}${leaf(71, 27, 58, 0.85)}
        </g>
        <path class="body" d="M36 50C26 46 22 34 26 26C36 30 42 38 44 48Z"/>
        <path class="body" d="M84 50C94 46 98 34 94 26C84 30 78 38 76 48Z"/>
        <ellipse class="body" cx="25" cy="82" rx="7" ry="13" transform="rotate(16 25 82)"/>
        <ellipse class="body" cx="95" cy="82" rx="7" ry="13" transform="rotate(-16 95 82)"/>
        <ellipse class="body" cx="44" cy="106" rx="12" ry="6"/>
        <ellipse class="body" cx="76" cy="106" rx="12" ry="6"/>
        <ellipse class="body" cx="60" cy="78" rx="34" ry="32"/>
        <ellipse class="belly" cx="60" cy="90" rx="21" ry="16"/>
        ${eyes(70, 13, 4.6)}
        <circle class="glint" cx="${47 - 1.6}" cy="${70 - 1.8}" r="1.5"/><circle class="glint" cx="${73 - 1.6}" cy="${70 - 1.8}" r="1.5"/>
        ${smile(82, 7)}${cheeks(82, 24)}
      </g>`),
  },
  {
    name: 'Bloom',
    grew: "Your buddy is fully grown. Rebirth whenever you're ready.",
    note: "Fully grown and at peace. Rebirth whenever you're ready.",
    art: art(`
      <ellipse class="shadow" cx="60" cy="112" rx="38" ry="4.5"/>
      <circle class="aura" cx="60" cy="62" r="56"/>
      ${sparkle(16, 34, 1)}${sparkle(104, 28, 0.8)}${sparkle(14, 86, 0.65)}${sparkle(106, 80, 0.9)}
      <g class="bob">
        <path class="leaf" d="M30 78C14 76 8 62 12 50C26 52 34 64 34 76Z"/>
        <path class="leaf" d="M90 78C106 76 112 62 108 50C94 52 86 64 86 76Z"/>
        <ellipse class="body" cx="44" cy="106" rx="13" ry="6"/>
        <ellipse class="body" cx="76" cy="106" rx="13" ry="6"/>
        <ellipse class="body" cx="60" cy="76" rx="35" ry="33"/>
        <ellipse class="belly" cx="60" cy="88" rx="22" ry="16"/>
        <g transform="translate(60 31)">
          <g class="petals">
            <circle class="petal" cx="0" cy="-12" r="8.5"/>
            <circle class="petal" cx="0" cy="-12" r="8.5" transform="rotate(60)"/>
            <circle class="petal" cx="0" cy="-12" r="8.5" transform="rotate(120)"/>
            <circle class="petal" cx="0" cy="-12" r="8.5" transform="rotate(180)"/>
            <circle class="petal" cx="0" cy="-12" r="8.5" transform="rotate(240)"/>
            <circle class="petal" cx="0" cy="-12" r="8.5" transform="rotate(300)"/>
          </g>
          <circle class="core" cx="0" cy="0" r="7.5"/>
        </g>
        <path class="line" d="M43 72Q49 78 55 72"/><path class="line" d="M65 72Q71 78 77 72"/>
        <path class="line" d="M52 83Q60 91 68 83"/>
        ${cheeks(83, 25)}
      </g>`),
  },
];

window.CalmBuddy = { STAGES, COLORS };
})();
