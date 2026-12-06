// Original hand-drawn dress illustrations. Each submission gets its own
// dress, chosen from its id so it never changes between visits. The styles
// nod to theme-wedding bridesmaid looks; none copy art from the film.

const COLORS = ['#F7A8C8', '#F9C6A8', '#C9B6F2', '#A8E0D2', '#F6E08B', '#F4A6A0', '#B8D8F5', '#E9A8E0', '#FFB3D1', '#BFE3A8', '#FFD0A8', '#9FD6E8'];
const INK = '#141414';
const GOLD = '#C9A227';
const PINK = '#E4007C';

const BODICE = 'M38 33 Q50 28 62 33 L61 58 Q50 61 39 58 Z';
const sash = (c) => `<path d="M39 56 Q50 59 61 56 L61 61 Q50 64 39 61 Z" fill="${c}" stroke="${INK}" stroke-width="1.1"/>`;

function flower(x, y, r, fill) {
  const petals = [0, 72, 144, 216, 288].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `<circle cx="${(x + Math.cos(rad) * r).toFixed(1)}" cy="${(y + Math.sin(rad) * r).toFixed(1)}" r="${(r * 0.8).toFixed(1)}" fill="${fill}" stroke="${INK}" stroke-width="0.8"/>`;
  }).join('');
  return `${petals}<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="#F6E08B" stroke="${INK}" stroke-width="0.8"/>`;
}

// Each style returns the dress body. f = fill, a = accent, line = stroke attrs.
const STYLES = {
  belle: {
    name: 'Southern belle',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 Q98 108 94 150 Q50 161 6 150 Q2 108 39 58 Z" fill="${f}" ${line}/>
      <path d="M17 104 Q50 113 83 104 M10 128 Q50 138 90 128" fill="none" stroke="${INK}" stroke-width="1" opacity=".7"/>
      <ellipse cx="34" cy="37" rx="6" ry="5" fill="${f}" ${line}/><ellipse cx="66" cy="37" rx="6" ry="5" fill="${f}" ${line}/>
      <path d="${BODICE}" fill="${f}" ${line}/>
      <path d="M50 59 L41 53 L41 65 Z M50 59 L59 53 L59 65 Z" fill="${a}" stroke="${INK}" stroke-width="1"/>`,
  },
  sari: {
    name: 'Sari drape',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L66 150 Q50 154 34 150 Z" fill="${f}" ${line}/>
      <path d="${BODICE}" fill="${f}" ${line}/>
      <path d="M58 31 L64 34 L46 151 L37 150 Z" fill="${a}" ${line} opacity=".92"/>
      <path d="M34 148 Q50 152 66 148" fill="none" stroke="${GOLD}" stroke-width="3.2"/>
      <path d="M60 33 L42 150" fill="none" stroke="${GOLD}" stroke-width="1.6"/>`,
  },
  rodeo: {
    name: 'Rodeo',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L72 104 Q50 110 28 104 Z" fill="${f}" ${line}/>
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${30 + i * 4} ${104 + (i === 0 || i === 10 ? 0 : 1.5)} l0 11" stroke="${a === '#FFFFFF' || a === 'none' ? INK : a}" stroke-width="1.4" stroke-linecap="round"/>`).join('')}
      <path d="${BODICE}" fill="${f}" ${line}/>
      <path d="M44 36 l12 0 M44 42 l12 0" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/>
      <ellipse cx="50" cy="15" rx="17" ry="3.6" fill="#B7834A" stroke="${INK}" stroke-width="1.3"/>
      <path d="M41 14 Q42 5 50 6.5 Q58 5 59 14 Z" fill="#B7834A" stroke="${INK}" stroke-width="1.3"/>`,
  },
  luau: {
    name: 'Luau',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L70 146 Q50 150 30 146 Z" fill="${f}" ${line}/>
      <path d="${BODICE}" fill="${f}" ${line}/>
      ${flower(44, 86, 3.4, '#FFFFFF')}${flower(58, 112, 3.4, '#FFFFFF')}${flower(42, 128, 3, PINK)}
      <path d="M58 62 q8 6 4 14" fill="none" stroke="${INK}" stroke-width="1.4"/>
      ${[[40, 35], [42, 41], [46, 45], [50, 46], [54, 45], [58, 41], [60, 35]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${[PINK, '#F6E08B', '#FF8A3D'][i % 3]}" stroke="${INK}" stroke-width=".7"/>`).join('')}`,
  },
  bubble: {
    name: 'Bubble',
    draw: (f, a, line) => `
      <ellipse cx="33" cy="38" rx="9" ry="7.5" fill="${f}" ${line}/><ellipse cx="67" cy="38" rx="9" ry="7.5" fill="${f}" ${line}/>
      <path d="M39 58 L61 58 Q86 72 81 98 Q76 110 50 110 Q24 110 19 98 Q14 72 39 58 Z" fill="${f}" ${line}/>
      <path d="M22 100 Q50 112 78 100" fill="none" stroke="${INK}" stroke-width="1"/>
      <path d="${BODICE}" fill="${f}" ${line}/>${sash(a)}
      <path d="M50 59 l-8 -5 v10 z M50 59 l8 -5 v10 z" fill="${a}" stroke="${INK}" stroke-width="1"/>`,
  },
  tutu: {
    name: 'Ballet',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L64 62 L82 69 L73 74 L88 82 L75 85 L85 93 L64 91 L58 97 L50 91 L42 97 L36 91 L15 93 L25 85 L12 82 L27 74 L18 69 L36 62 Z" fill="${f}" ${line} opacity=".9"/>
      <path d="M39 60 L50 70 L61 60 M30 70 L50 82 L70 70" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>
      <path d="M38 33 Q50 28 62 33 L61 60 Q50 63 39 60 Z" fill="${f}" ${line}/>
      <path d="M41 33 L41 26 M59 33 L59 26" stroke="${INK}" stroke-width="1"/>`,
  },
  goddess: {
    name: 'Goddess',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 Q70 100 77 150 Q50 156 23 150 Q31 100 39 58 Z" fill="${f}" ${line}/>
      <path d="M46 64 Q44 110 38 150 M54 64 Q56 110 62 150 M50 64 L50 152" fill="none" stroke="${INK}" stroke-width=".8" opacity=".55"/>
      <path d="M38 36 L58 25 L62 32 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M39 56 Q50 59 61 56 L61 60 Q50 63 39 60 Z" fill="${f === 'none' ? 'none' : GOLD}" stroke="${INK}" stroke-width="1"/>
      <circle cx="58" cy="28" r="2.4" fill="${GOLD}" stroke="${INK}" stroke-width=".8"/>`,
  },
  mermaid: {
    name: 'Mermaid',
    draw: (f, a, line, pid) => `
      <defs><pattern id="${pid}s" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="${f}"/><path d="M0 5 Q3 0 6 5" fill="none" stroke="#FFFFFF" stroke-width=".9" opacity=".8"/></pattern></defs>
      <path d="M39 58 L61 58 Q65 108 57 124 L78 152 Q50 158 22 152 L43 124 Q35 108 39 58 Z" fill="url(#${pid}s)" ${line}/>
      <path d="${BODICE}" fill="url(#${pid}s)" ${line}/>`,
  },
  flapper: {
    name: 'Flapper',
    draw: (f, a, line) => `
      <path d="M38 33 Q50 28 62 33 L65 122 Q50 125 35 122 Z" fill="${f}" ${line}/>
      ${[78, 96, 114].map((y) => `<path d="M36.5 ${y} Q50 ${y + 3} 63.5 ${y}" fill="none" stroke="${INK}" stroke-width="1"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${38 + i * 3.4} ${y + 1} l0 7" stroke="${a === '#FFFFFF' || a === 'none' ? INK : a}" stroke-width="1.2"/>`).join('')}`).join('')}
      <path d="M38 66 L62 66" stroke="${a === 'none' ? INK : a}" stroke-width="3"/>
      <path d="M44 33 Q50 62 56 33" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-dasharray=".1 3" stroke-linecap="round"/>`,
  },
  classic: {
    name: 'Classic A-line',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 L82 150 Q50 157 18 150 Z" fill="${f}" ${line}/>
      <path d="${BODICE}" fill="${f}" ${line}/>${sash(a)}`,
  },
  tea: {
    name: 'Tea party',
    draw: (f, a, line, pid) => `
      <defs><pattern id="${pid}d" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${f}"/><circle cx="4" cy="4" r="1.4" fill="${INK}" opacity=".5"/></pattern></defs>
      <path d="M39 58 L61 58 L80 116 Q50 124 20 116 Z" fill="url(#${pid}d)" ${line}/>
      <path d="M22 114 Q50 126 78 114 L80 120 Q50 131 20 120 Z" fill="${f === 'none' ? 'none' : '#FFFFFF'}" stroke="${INK}" stroke-width="1"/>
      <path d="${BODICE}" fill="url(#${pid}d)" ${line}/>
      <path d="M40 34 L36 29 M60 34 L64 29" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>${sash(a)}`,
  },
  gown: {
    name: 'Ballgown',
    draw: (f, a, line, pid) => `
      <defs><pattern id="${pid}t" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="${f}"/><rect width="2.4" height="7" fill="#FFFFFF" opacity=".55"/></pattern></defs>
      <path d="M39 58 L61 58 Q94 98 89 150 Q50 160 11 150 Q6 98 39 58 Z" fill="url(#${pid}t)" ${line}/>
      <path d="${BODICE}" fill="${f}" ${line}/>${sash(a)}`,
  },
};
const STYLE_KEYS = Object.keys(STYLES);
const BRIDE = {
  name: 'The bride',
  draw: (f, a, line) => `
    <path d="M50 21 Q16 62 22 128 Q38 116 46 62 M50 21 Q84 62 78 128 Q62 116 54 62" fill="#FFFFFF" fill-opacity=".55" stroke="${INK}" stroke-width=".8" stroke-dasharray="2 2"/>
    <path d="M39 58 L61 58 Q94 98 89 150 Q50 160 11 150 Q6 98 39 58 Z" fill="#FFFFFF" ${line}/>
    <path d="M24 120 Q50 130 76 120 M16 140 Q50 151 84 140" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>
    <path d="${BODICE}" fill="#FFFFFF" ${line}/>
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
  const color = COLORS[(h >>> 5) % COLORS.length];
  const accent = [PINK, INK, '#FFFFFF', GOLD][(h >>> 9) % 4];
  const sketch = state === 'pending' || state === 'returned';
  const pid = `d${h.toString(36)}`;
  const line = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"${sketch ? ' stroke-dasharray="3 3"' : ''}`;
  let body = style.draw(sketch ? 'none' : color, sketch ? 'none' : accent, line, pid);
  if (sketch) body = body.replace(/fill="url\(#[^)]+\)"/g, 'fill="none"').replace(/<defs>[\s\S]*?<\/defs>/g, '');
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
