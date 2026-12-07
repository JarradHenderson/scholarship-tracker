// Original hand-drawn dress illustrations. Each submission gets its own dress,
// chosen from its id so it never changes between visits. The silhouettes and
// colours are inspired by the bridesmaid dresses in 27 Dresses (the beach
// lineup and the try-on montage); every drawing here is our own.

const INK = '#141414';
const GOLD = '#C9A227';
const PINK = '#E4007C';

function flower(x, y, r, fill) {
  const petals = [0, 72, 144, 216, 288].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `<circle cx="${(x + Math.cos(rad) * r).toFixed(1)}" cy="${(y + Math.sin(rad) * r).toFixed(1)}" r="${(r * 0.8).toFixed(1)}" fill="${fill}" stroke="${INK}" stroke-width="0.8"/>`;
  }).join('');
  return `${petals}<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="#F6E08B" stroke="${INK}" stroke-width="0.8"/>`;
}
const rose = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width=".8"/><path d="M${x - r * 0.5} ${y} q${r * 0.5} ${-r * 0.7} ${r} 0 q${-r * 0.5} ${r * 0.6} ${-r * 0.3} ${-r * 0.1}" fill="none" stroke="${INK}" stroke-width=".7"/>`;
const STRAPLESS = 'M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z';
const glove = (x, c) => `<path d="M${x} 24 l3 -1 l2 30 q1 5 -2 6 q-4 1 -4 -4 Z" fill="${c}" stroke="${INK}" stroke-width="1"/>`;

// Each style: name, the colours it is drawn in, and its drawing.
// f = main fill, a = accent fill, line = outline attributes.
const STYLES = {
  belle: {
    name: 'Southern belle',
    f: '#F6DE7A', a: '#F2873A',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q96 104 94 150 Q50 160 6 150 Q4 104 40 58 Z" fill="${f}" ${line}/>
      ${[96, 112, 128, 144].map((y, i) => `<path d="M${18 - i * 3} ${y} Q50 ${y + 9} ${82 + i * 3} ${y}" fill="none" stroke="${INK}" stroke-width="1" opacity=".75"/>`).join('')}
      <path d="M33 34 Q50 40 67 34 L62 39 Q50 43 38 39 Z" fill="#FFF7DA" ${line}/>
      <path d="M38 38 Q50 41 62 38 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      ${rose(50, 46, 3.4, a)}${rose(30, 104, 3.2, a)}${rose(70, 104, 3.2, a)}${rose(18, 136, 3, a)}${rose(82, 136, 3, a)}${rose(50, 122, 3.2, a)}
      <ellipse cx="50" cy="15" rx="15" ry="3.4" fill="#F6E9B8" stroke="${INK}" stroke-width="1.1"/>
      <path d="M43 14 Q44 7 50 7.5 Q56 7 57 14 Z" fill="#F6E9B8" stroke="${INK}" stroke-width="1.1"/>${rose(57, 11, 2.2, a)}`,
  },
  rodeo: {
    name: 'Rodeo',
    f: '#2BB3C0', a: '#FFFFFF',
    draw: (f, a, line) => `
      <path d="M41 60 L59 60 Q84 86 86 112 Q50 122 14 112 Q16 86 41 60 Z" fill="${f}" ${line}/>
      <path d="M20 106 Q50 115 80 106" fill="none" stroke="${INK}" stroke-width="1"/>
      <path d="M30 35 Q50 31 70 35 L66 46 Q60 44 60 50 L60 61 Q50 63 40 61 L40 50 Q40 44 34 46 Z" fill="${a}" ${line}/>
      <path d="M30 35 Q50 40 70 35" fill="none" stroke="${INK}" stroke-width=".9" stroke-dasharray="1.5 2"/>
      <path d="M44 38 L50 46 L56 38 Z" fill="#2BB3C0" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="50" cy="15" rx="17" ry="3.6" fill="#F3EEE4" stroke="${INK}" stroke-width="1.3"/>
      <path d="M41 14 Q42 5 50 6.5 Q58 5 59 14 Z" fill="#F3EEE4" stroke="${INK}" stroke-width="1.3"/><path d="M41 12.5 Q50 14 59 12.5" stroke="#E07BA4" stroke-width="1.4" fill="none"/>`,
  },
  sari: {
    name: 'Sari',
    f: '#F0A23A', a: '#D6176B',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 L66 150 Q50 154 34 150 Z" fill="${a}" ${line}/>
      <path d="${STRAPLESS}" fill="${f}" ${line}/>
      <path d="M38 34 Q30 40 28 70 Q34 110 40 151 L48 151 Q44 100 62 36 Z" fill="${a}" ${line} opacity=".95"/>
      <path d="M29 70 Q35 110 41 150" fill="none" stroke="${GOLD}" stroke-width="2.4"/>
      <path d="M34 148 Q50 152 66 148" fill="none" stroke="${GOLD}" stroke-width="3"/>`,
  },
  kimono: {
    name: 'Kimono',
    f: '#C9B6E4', a: '#7B4FA8',
    draw: (f, a, line) => `
      <path d="M38 33 L22 40 L18 78 L32 80 L37 52 L36 150 Q50 154 64 150 L63 52 L68 80 L82 78 L78 40 L62 33 Q50 29 38 33 Z" fill="${f}" ${line}/>
      <path d="M44 33 L50 60 L56 33" fill="none" stroke="${INK}" stroke-width="1.2"/>
      <path d="M50 60 L50 152" stroke="${INK}" stroke-width="1"/>
      <rect x="37" y="58" width="26" height="9" rx="1" fill="${a}" stroke="${INK}" stroke-width="1.1"/>
      ${flower(44, 92, 2.6, '#F7A8C8')}${flower(57, 112, 2.6, '#FFFFFF')}${flower(43, 132, 2.4, '#F7A8C8')}${flower(26, 62, 2.4, '#FFFFFF')}${flower(74, 64, 2.4, '#F7A8C8')}`,
  },
  fuchsia: {
    name: 'Fuchsia mini',
    f: '#D7286E', a: '#9E1650',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L68 100 Q50 105 32 100 Z" fill="${f}" ${line}/>
      <path d="M45 62 Q44 80 40 101 M55 62 Q56 80 60 101" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>
      <path d="${STRAPLESS}" fill="${f}" ${line}/>
      <path d="M39 56 Q50 59 61 56 L61 60 Q50 63 39 60 Z" fill="${a}" stroke="${INK}" stroke-width="1"/>`,
  },
  blush: {
    name: 'Blush tulle',
    f: '#F6C9D6', a: '#FFFFFF',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q80 100 82 150 Q50 156 18 150 Q20 100 40 58 Z" fill="${f}" ${line} opacity=".95"/>
      <path d="M40 64 Q34 110 28 150 M50 62 L50 154 M60 64 Q66 110 72 150" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".8"/>
      <path d="M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z" fill="${a}" ${line}/>
      <path d="M41 34 l0 -8 M59 34 l0 -8" stroke="${INK}" stroke-width=".9"/>`,
  },
  olive: {
    name: 'Olive slip',
    f: '#8E8B48', a: '#6B6833',
    draw: (f, a, line) => `
      <path d="M39 33 Q50 38 61 33 L64 150 Q50 154 36 150 Z" fill="${f}" ${line}/>
      <path d="M41 34 L44 25 M59 34 L56 25" stroke="${INK}" stroke-width="1"/>
      <path d="M44 60 Q45 110 42 150 M56 60 Q55 110 58 150" fill="none" stroke="${a}" stroke-width="1.2" opacity=".8"/>`,
  },
  plum: {
    name: 'Plum wrap',
    f: '#9C85B8', a: '#6E5689',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q70 104 74 150 Q50 156 26 150 Q30 104 40 58 Z" fill="${f}" ${line}/>
      <path d="${STRAPLESS}" fill="${f}" ${line}/>
      <path d="M30 34 Q50 46 70 34 Q72 44 66 52 Q50 44 34 52 Q28 44 30 34 Z" fill="${a}" ${line}/>
      <path d="M66 52 Q72 80 70 96 M34 52 Q28 80 30 96" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M50 62 Q48 110 46 152" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>`,
  },
  gothic: {
    name: 'Gothic',
    f: '#2A2230', a: '#6C3D86',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q84 100 88 152 Q50 158 12 152 Q16 100 40 58 Z" fill="${f}" ${line}/>
      <path d="M40 34 Q50 30 60 34 L61 60 Q50 63 39 60 Z" fill="${a}" ${line}/>
      <path d="M44 37 L56 44 M56 37 L44 44 M44 44 L56 51 M56 44 L44 51 M44 51 L56 58 M56 51 L44 58" stroke="#FFFFFF" stroke-width=".7" opacity=".85"/>
      <path d="M42 34 L42 24 M58 34 L58 24" stroke="${INK}" stroke-width="1.4"/>
      <path d="M43 20 Q50 23 57 20" fill="none" stroke="${INK}" stroke-width="2.4"/>
      <path d="M22 130 Q50 142 78 130" fill="none" stroke="#5A4A66" stroke-width="1.2"/>`,
  },
  emerald: {
    name: 'Emerald puff',
    f: '#1F9A72', a: '#141414',
    draw: (f, a, line) => `
      <path d="M39 70 L61 70 L72 98 Q50 104 28 98 Z" fill="${f}" ${line}/>
      <path d="M28 96 L72 96 L76 120 Q50 127 24 120 Z" fill="${f}" ${line}/>
      <path d="M38 33 Q50 29 62 33 L62 72 Q50 75 38 72 Z" fill="${f}" ${line}/>
      <path d="M38 34 Q22 22 24 40 Q26 48 38 44 Z M62 34 Q78 22 76 40 Q74 48 62 44 Z" fill="${f}" ${line}/>
      <path d="M40 36 Q50 42 60 36" fill="none" stroke="${INK}" stroke-width="1"/>
      ${glove(17, a)}${glove(80, a)}`,
  },
  prom: {
    name: 'Prom ruffles',
    f: '#F28CC0', a: '#FFD94A',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q90 100 86 150 Q50 158 14 150 Q10 100 40 58 Z" fill="${a}" ${line}/>
      ${[[74, f], [92, a], [110, f], [128, a], [144, f]].map(([y, c], i) => `<path d="M${36 - i * 5} ${y} Q50 ${y + 10} ${64 + i * 5} ${y} L${66 + i * 5} ${y + 10} Q50 ${y + 20} ${34 - i * 5} ${y + 10} Z" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join('')}
      <path d="${STRAPLESS}" fill="${f}" ${line}/>
      ${flower(44, 44, 2.2, '#FFD94A')}${flower(56, 50, 2.2, '#FFFFFF')}${flower(50, 38, 2, '#FFD94A')}`,
  },
  sunshine: {
    name: 'Sunshine',
    f: '#F8E14A', a: '#F2A12E',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q80 92 80 128 Q50 134 20 128 Q20 92 40 58 Z" fill="${f}" ${line}/>
      <path d="M22 124 Q50 132 78 124 L80 130 Q50 138 20 130 Z" fill="#FFF5B8" stroke="${INK}" stroke-width="1"/>
      <path d="${STRAPLESS}" fill="${f}" ${line}/>
      ${flower(57, 58, 3.6, a)}
      ${glove(17, f)}${glove(80, f)}`,
  },
  aqua: {
    name: 'Aqua suit',
    f: '#5BC8C6', a: '#3EA9A8',
    draw: (f, a, line) => `
      <path d="M40 60 L60 60 Q64 110 66 150 Q50 154 34 150 Q36 110 40 60 Z" fill="${f}" ${line}/>
      <path d="M60 120 L66 150 M58 128 Q62 136 64 148" fill="none" stroke="${INK}" stroke-width=".8"/>
      <path d="M36 32 Q50 28 64 32 L68 64 Q50 68 32 64 Z" fill="${f}" ${line}/>
      <path d="M36 33 L26 40 L22 74 L30 75 L34 46 M64 33 L74 40 L78 74 L70 75 L66 46" fill="${f}" ${line}/>
      <path d="M44 33 L50 46 L56 33" fill="${a}" stroke="${INK}" stroke-width="1"/>
      <circle cx="50" cy="52" r="1.4" fill="${INK}"/><circle cx="50" cy="59" r="1.4" fill="${INK}"/>`,
  },
  powder: {
    name: 'Powder blue ruffle',
    f: '#9CC3E6', a: '#7BA7D4',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L68 96 Q50 100 32 96 Z" fill="${f}" ${line}/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${28 + i * 5.5}" cy="${98 + (i % 2) * 2}" r="4.2" fill="${a}" stroke="${INK}" stroke-width=".9"/>`).join('')}
      <path d="M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M38 33 Q44 40 50 34 Q56 40 62 33" fill="none" stroke="${INK}" stroke-width=".9"/>
      <path d="M41 42 Q50 46 59 42 M40 50 Q50 54 60 50" fill="none" stroke="${a}" stroke-width="1.2"/>`,
  },
  coral: {
    name: 'Coral drape',
    f: '#F27D6B', a: '#E0614F',
    draw: (f, a, line) => `
      <path d="M38 58 L62 58 Q70 76 66 92 L60 104 Q50 108 40 104 L34 92 Q30 76 38 58 Z" fill="${f}" ${line}/>
      <path d="M38 62 Q56 70 64 64 M36 72 Q54 82 66 74 M35 84 Q52 94 66 86" fill="none" stroke="${a}" stroke-width="1.6"/>
      <path d="M62 64 Q72 80 66 98" fill="none" stroke="${INK}" stroke-width="1.1"/>
      <path d="M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M39 40 Q50 44 61 40 M39 48 Q50 52 61 48" fill="none" stroke="${a}" stroke-width="1.3"/>`,
  },
};
const STYLE_KEYS = Object.keys(STYLES);
const BRIDE = {
  name: 'The bride',
  f: '#FFFFFF', a: PINK,
  draw: (f, a, line) => `
    <path d="M50 21 Q16 62 22 128 Q38 116 46 62 M50 21 Q84 62 78 128 Q62 116 54 62" fill="#FFFFFF" fill-opacity=".55" stroke="${INK}" stroke-width=".8" stroke-dasharray="2 2"/>
    <path d="M39 58 L61 58 Q94 98 89 150 Q50 160 11 150 Q6 98 39 58 Z" fill="${f}" ${line}/>
    <path d="M24 120 Q50 130 76 120 M16 140 Q50 151 84 140" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>
    <path d="${STRAPLESS}" fill="${f}" ${line}/>
    ${flower(46, 70, 3.4, PINK)}${flower(54, 72, 3.4, '#F7A8C8')}${flower(50, 77, 3, PINK)}
    <path d="M50 98 l3 6 6.6 1 -4.8 4.6 1.2 6.6 -6 -3.2 -6 3.2 1.2 -6.6 -4.8 -4.6 6.6 -1 z" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>`,
};

function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function dressStyle(id, state = 'approved') {
  if (state === 'won') return BRIDE.name;
  return STYLES[STYLE_KEYS[hash(id) % STYLE_KEYS.length]].name;
}

const HANGER = `<path d="M50 3 q7 0 7 6.5 q0 5 -7 7.5 v4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M22 31 L50 20 L78 31" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

// state: 'approved' | 'pending' | 'won' | 'returned'
export function dressSvg(id, state = 'approved') {
  const h = hash(id);
  const style = state === 'won' ? BRIDE : STYLES[STYLE_KEYS[h % STYLE_KEYS.length]];
  const sketch = state === 'pending' || state === 'returned';
  const line = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"${sketch ? ' stroke-dasharray="3 3"' : ''}`;
  let body = style.draw(sketch ? 'none' : style.f, sketch ? 'none' : style.a, line);
  if (sketch) body = body.replace(/fill="(?!none)[^"]*"/g, 'fill="none"');
  return `<svg viewBox="0 0 100 162" class="dress-svg${sketch ? ' sketch' : ''}" role="img" aria-label="${style.name} dress">
  ${HANGER}${body}
  ${state === 'pending' ? '<text x="50" y="142" text-anchor="middle" class="dress-note">at the tailor</text>' : ''}
  ${state === 'returned' ? '<text x="50" y="142" text-anchor="middle" class="dress-note">needs a fix</text>' : ''}
</svg>`;
}

export function emptyHanger() {
  return `<svg viewBox="0 0 100 40" class="dress-svg empty" aria-hidden="true">
  <path d="M50 3 q7 0 7 6.5 q0 5 -7 7.5 v4" fill="none" stroke="#B9AEB4" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M22 31 L50 20 L78 31 Z" fill="none" stroke="#B9AEB4" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;
}

export function doodleFlower(size = 28, fill = '#FFFFFF') {
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" class="doodle" aria-hidden="true">${flower(20, 20, 7, fill)}</svg>`;
}

export function styleNames() {
  return [...STYLE_KEYS.map((k) => STYLES[k].name), BRIDE.name];
}
