// Original hand-drawn style dress illustrations. Each submission gets its own
// dress, picked from its id so it never changes between visits.

const COLORS = ['#F7A8C8', '#F9C6A8', '#C9B6F2', '#A8E0D2', '#F6E08B', '#F4A6A0', '#B8D8F5', '#E9A8E0', '#FFB3D1', '#BFE3A8'];
const ACCENTS = ['#E4007C', '#141414', '#FFFFFF', '#C9A227'];
const SKIRTS = {
  aline: 'M39 58 L61 58 L82 150 Q50 157 18 150 Z',
  ballgown: 'M39 58 L61 58 Q94 98 89 150 Q50 160 11 150 Q6 98 39 58 Z',
  mermaid: 'M39 58 L61 58 Q65 108 57 124 L78 152 Q50 158 22 152 L43 124 Q35 108 39 58 Z',
  tea: 'M39 58 L61 58 L80 116 Q50 124 20 116 Z',
  sheath: 'M39 58 L61 58 L65 150 Q50 154 35 150 Z',
  ruffle: 'M39 58 L61 58 L70 92 Q76 96 74 100 L82 130 Q86 136 82 140 Q50 150 18 140 Q14 136 18 130 L26 100 Q24 96 30 92 Z',
};
const SHAPES = Object.keys(SKIRTS);

function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const flower = (x, y, r, fill) => {
  const petals = [0, 72, 144, 216, 288].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `<circle cx="${(x + Math.cos(rad) * r).toFixed(1)}" cy="${(y + Math.sin(rad) * r).toFixed(1)}" r="${(r * 0.8).toFixed(1)}" fill="${fill}" stroke="#141414" stroke-width="0.8"/>`;
  }).join('');
  return `${petals}<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="#F6E08B" stroke="#141414" stroke-width="0.8"/>`;
};

// state: 'approved' | 'pending' | 'won' | 'returned'
export function dressSvg(id, state = 'approved') {
  const h = hash(id);
  const won = state === 'won';
  const color = won ? '#FFFFFF' : COLORS[h % COLORS.length];
  const shape = won ? 'ballgown' : SHAPES[(h >>> 4) % SHAPES.length];
  const accent = won ? '#C9A227' : ACCENTS[(h >>> 8) % ACCENTS.length];
  const pattern = won ? 'none' : ['none', 'dots', 'none', 'stripes', 'none'][(h >>> 11) % 5];
  const straps = (h >>> 14) % 3 === 0;
  const pid = `p${h.toString(36)}`;
  const sketch = state === 'pending' || state === 'returned';
  const fill = sketch ? 'none' : pattern === 'none' ? color : `url(#${pid})`;
  const dash = sketch ? ' stroke-dasharray="3 3"' : '';
  const defs = pattern === 'dots'
    ? `<pattern id="${pid}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${color}"/><circle cx="4" cy="4" r="1.4" fill="${accent === '#FFFFFF' ? '#FFFFFF' : '#141414'}" opacity=".55"/></pattern>`
    : pattern === 'stripes'
      ? `<pattern id="${pid}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="${color}"/><rect width="2.4" height="7" fill="#FFFFFF" opacity=".6"/></pattern>`
      : '';

  return `<svg viewBox="0 0 100 162" class="dress-svg" role="img" aria-hidden="true">
  <defs>${defs}</defs>
  <path d="M50 3 q7 0 7 6.5 q0 5 -7 7.5 v4" fill="none" stroke="#141414" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M22 31 L50 20 L78 31" fill="none" stroke="#141414" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  ${straps ? `<path d="M40 34 L36 29 M60 34 L64 29" stroke="#141414" stroke-width="1.6" stroke-linecap="round"/>` : ''}
  <path d="${SKIRTS[shape]}" fill="${fill}" stroke="#141414" stroke-width="1.7" stroke-linejoin="round"${dash}/>
  <path d="M38 33 Q50 28 62 33 L61 58 Q50 61 39 58 Z" fill="${fill}" stroke="#141414" stroke-width="1.7" stroke-linejoin="round"${dash}/>
  ${!sketch ? `<path d="M39 56 Q50 59 61 56 L61 61 Q50 64 39 61 Z" fill="${accent}" stroke="#141414" stroke-width="1.2"/>` : ''}
  ${!sketch && (won || (h >>> 17) % 3 === 0) ? flower(58, 58, 3.4, won ? '#E4007C' : '#FFFFFF') : ''}
  ${won ? '<path d="M50 96 l3 6 6.6 1 -4.8 4.6 1.2 6.6 -6 -3.2 -6 3.2 1.2 -6.6 -4.8 -4.6 6.6 -1 z" fill="#C9A227" stroke="#141414" stroke-width="1"/>' : ''}
  ${state === 'pending' ? '<text x="50" y="108" text-anchor="middle" class="dress-note">at the tailor</text>' : ''}
  ${state === 'returned' ? '<text x="50" y="108" text-anchor="middle" class="dress-note">needs a fix</text>' : ''}
</svg>`;
}

export function emptyHanger() {
  return `<svg viewBox="0 0 100 40" class="dress-svg empty" aria-hidden="true">
  <path d="M50 3 q7 0 7 6.5 q0 5 -7 7.5 v4" fill="none" stroke="#B9AEB4" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M22 31 L50 20 L78 31 Z" fill="none" stroke="#B9AEB4" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;
}

export function doodleFlower(size = 28, fill = 'none') {
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" class="doodle" aria-hidden="true">${flower(20, 20, 7, fill)}</svg>`;
}
