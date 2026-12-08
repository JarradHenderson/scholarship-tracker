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
  flapper: {
    name: 'Flapper fringe',
    f: '#E8C766', a: '#B8912E',
    draw: (f, a, line) => `
      <path d="M38 33 Q50 29 62 33 L64 84 Q50 88 36 84 Z" fill="${f}" ${line}/>
      ${[84, 98, 112].map((y) => `<path d="M${35} ${y} L65 ${y} L66 ${y + 16} L34 ${y + 16} Z" fill="${f}" stroke="${INK}" stroke-width=".9"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${36 + i * 2.8} ${y + 2} l0 14" stroke="${a}" stroke-width=".9"/>`).join('')}`).join('')}
      <path d="M36 80 Q50 84 64 80" fill="none" stroke="${a}" stroke-width="2.6"/>
      <path d="M42 34 L42 25 M58 34 L58 25" stroke="${INK}" stroke-width="1"/>
      <path d="M44 22 Q50 26 56 22" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="1 1.6"/>`,
  },
  mermaid: {
    name: 'Mermaid',
    f: '#2E8FA3', a: '#7FD0D6',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 Q64 90 58 112 Q72 132 80 152 Q50 158 20 152 Q28 132 42 112 Q36 90 39 58 Z" fill="${f}" ${line}/>
      <path d="M42 112 Q50 116 58 112" fill="none" stroke="${INK}" stroke-width="1"/>
      ${[[44, 76], [54, 86], [46, 98], [56, 70]].map(([x, y]) => `<path d="M${x} ${y} q3 -3 6 0" fill="none" stroke="${a}" stroke-width="1.2"/>`).join('')}
      <path d="M30 140 Q40 132 46 152 M70 140 Q60 132 54 152" fill="none" stroke="${a}" stroke-width="1.2"/>
      <path d="M38 34 Q44 30 50 36 Q56 30 62 34 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>`,
  },
  ballet: {
    name: 'Ballet tutu',
    f: '#F9D3DF', a: '#E79AB4',
    draw: (f, a, line) => `
      <path d="M38 33 Q50 29 62 33 L61 62 Q50 65 39 62 Z" fill="${f}" ${line}/>
      <path d="M39 62 Q16 66 12 80 Q30 88 50 86 Q70 88 88 80 Q84 66 61 62 Z" fill="${f}" ${line}/>
      <path d="M36 66 Q24 74 18 80 M44 66 Q38 76 34 85 M56 66 Q62 76 66 85 M64 66 Q76 74 82 80" fill="none" stroke="${a}" stroke-width="1.1"/>
      <path d="M41 34 L44 24 M59 34 L56 24" stroke="${INK}" stroke-width=".9"/>
      ${rose(50, 61, 2.6, a)}`,
  },
  goddess: {
    name: 'Grecian goddess',
    f: '#F3EAD7', a: GOLD,
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q68 104 72 150 Q50 155 28 150 Q32 104 40 58 Z" fill="${f}" ${line}/>
      <path d="M44 62 Q42 110 38 150 M50 62 L50 153 M56 62 Q58 110 62 150" fill="none" stroke="${INK}" stroke-width=".7" opacity=".45"/>
      <path d="M38 36 L58 24 Q63 26 62 34 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M41 40 Q52 34 60 30 M40 47 Q52 40 61 37" fill="none" stroke="${INK}" stroke-width=".7" opacity=".5"/>
      <path d="M39 55 Q50 58 61 55 L61 60 Q50 63 39 60 Z" fill="${a}" stroke="${INK}" stroke-width="1"/>`,
  },
  polka: {
    name: 'Polka swing',
    f: '#E2453C', a: '#FFFFFF',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q86 90 84 118 Q50 126 16 118 Q14 90 40 58 Z" fill="${f}" ${line}/>
      ${[[30, 96], [46, 104], [62, 96], [74, 110], [26, 110], [52, 84], [38, 80], [66, 82], [50, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${a}"/>`).join('')}
      <path d="M38 33 Q50 38 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M38 33 L34 26 M62 33 L66 26" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M39 56 Q50 59 61 56 L61 61 Q50 64 39 61 Z" fill="${INK}"/>`,
  },
  halter: {
    name: 'Navy halter',
    f: '#26386B', a: '#B9C6E8',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q63 104 66 150 Q50 154 34 150 Q37 104 40 58 Z" fill="${f}" ${line}/>
      <path d="M40 34 L50 22 L60 34 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M50 24 L50 58" stroke="${a}" stroke-width="1"/>
      <path d="M39 57 Q50 60 61 57" fill="none" stroke="${a}" stroke-width="1.8"/>
      <path d="M58 100 L64 150" stroke="${a}" stroke-width=".9"/>`,
  },
  boho: {
    name: 'Boho tiers',
    f: '#D9895B', a: '#F3D3B5',
    draw: (f, a, line) => `
      ${[[58, 86, 40, 60, 34, 66], [86, 116, 34, 66, 26, 74], [116, 150, 26, 74, 16, 84]].map(([y1, y2, x1, x2, x3, x4], i) => `<path d="M${x1} ${y1} L${x2} ${y1} L${x4} ${y2} Q50 ${y2 + 5} ${x3} ${y2} Z" fill="${i % 2 ? a : f}" ${line}/>`).join('')}
      <path d="M38 36 Q50 42 62 36 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M38 36 Q30 34 28 44 Q34 46 39 44 M62 36 Q70 34 72 44 Q66 46 61 44" fill="${a}" ${line}/>
      <path d="M50 40 L50 50" stroke="${INK}" stroke-width=".9"/>`,
  },
  hibiscus: {
    name: 'Hibiscus sheath',
    f: '#F79A3E', a: '#E5306B',
    draw: (f, a, line) => `
      <path d="M39 33 Q50 29 61 33 L64 128 Q50 132 36 128 Z" fill="${f}" ${line}/>
      ${[[45, 50], [56, 76], [44, 100], [57, 118]].map(([x, y]) => flower(x, y, 3.4, a)).join('')}
      <path d="M41 34 L43 25 M59 34 L57 25" stroke="${INK}" stroke-width="1"/>
      <path d="M58 106 L62 128" stroke="${INK}" stroke-width=".9"/>`,
  },
  velvet: {
    name: 'Velvet off-shoulder',
    f: '#7C1F3C', a: '#A8455F',
    draw: (f, a, line) => `
      <path d="M40 60 L60 60 Q74 104 78 150 Q50 156 22 150 Q26 104 40 60 Z" fill="${f}" ${line}/>
      <path d="M46 64 Q44 110 40 150 M56 64 Q58 110 62 150" fill="none" stroke="${a}" stroke-width="1.4" opacity=".8"/>
      <path d="M26 36 Q50 44 74 36 L70 44 Q62 42 61 48 L61 60 Q50 63 39 60 L39 48 Q38 42 30 44 Z" fill="${f}" ${line}/>
      <path d="M28 38 Q50 46 72 38" fill="none" stroke="${a}" stroke-width="1.6"/>`,
  },
  sequin: {
    name: 'Silver sequin',
    f: '#C7CBD6', a: '#FFFFFF',
    draw: (f, a, line) => `
      <path d="M39 33 Q50 29 61 33 L66 98 Q50 102 34 98 Z" fill="${f}" ${line}/>
      ${Array.from({ length: 22 }, (_, i) => `<circle cx="${40 + (i * 7) % 22}" cy="${38 + Math.floor(i / 3) * 8.6}" r="1.1" fill="${a}" stroke="${INK}" stroke-width=".4"/>`).join('')}
      <path d="M42 34 L42 24 M58 34 L58 24" stroke="${INK}" stroke-width=".8"/>
      <path d="M58 40 l1.4 3 3 .4 -2.2 2.1 .5 3 -2.7 -1.4 -2.7 1.4 .5 -3 -2.2 -2.1 3 -.4 z" fill="#FFFFFF" stroke="${INK}" stroke-width=".6"/>`,
  },
  gingham: {
    name: 'Gingham picnic',
    f: '#C6B7EA', a: '#8F7BC9',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q80 94 80 124 Q50 130 20 124 Q20 94 40 58 Z" fill="${f}" ${line}/>
      ${[68, 78, 88, 98, 108, 118].map((y) => { const hw = 10 + ((y - 58) / 66) * 20; return `<path d="M${(50 - hw + 1).toFixed(1)} ${y} L${(50 + hw - 1).toFixed(1)} ${y}" stroke="${a}" stroke-width="2" opacity=".55"/>`; }).join('')}
      ${[30, 38, 46, 54, 62, 70].map((x) => `<path d="M${x} 62 L${x + (x - 50) * 0.25} 124" stroke="${a}" stroke-width="2" opacity=".55"/>`).join('')}
      <path d="M38 36 Q50 40 62 36 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M38 36 Q34 30 38 26 Q42 30 40 36 M62 36 Q66 30 62 26 Q58 30 60 36" fill="${a}" stroke="${INK}" stroke-width=".9"/>`,
  },
  cape: {
    name: 'Sage cape',
    f: '#A9C2A0', a: '#D9E6D2',
    draw: (f, a, line) => `
      <path d="M34 36 Q18 70 22 112 Q34 104 40 64 M66 36 Q82 70 78 112 Q66 104 60 64" fill="${a}" fill-opacity=".85" stroke="${INK}" stroke-width="1"/>
      <path d="M40 58 L60 58 Q68 104 70 150 Q50 155 30 150 Q32 104 40 58 Z" fill="${f}" ${line}/>
      <path d="M38 33 Q50 38 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M34 34 Q50 42 66 34" fill="none" stroke="${INK}" stroke-width="1.2"/>`,
  },
  peplum: {
    name: 'Mint peplum',
    f: '#9FE0C6', a: '#5FB596',
    draw: (f, a, line) => `
      <path d="M41 66 L59 66 Q61 104 62 140 Q50 143 38 140 Q39 104 41 66 Z" fill="${f}" ${line}/>
      <path d="M39 58 L61 58 Q74 64 76 74 Q50 80 24 74 Q26 64 39 58 Z" fill="${f}" ${line}/>
      <path d="M32 70 q2 4 0 6 M42 70 q1 5 0 8 M58 70 q-1 5 0 8 M68 70 q-2 4 0 6" fill="none" stroke="${a}" stroke-width="1"/>
      <path d="M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M39 33 L35 26 M61 33 L65 26" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  bubble: {
    name: 'Lilac bubble',
    f: '#C9A6E8', a: '#9B6FCB',
    draw: (f, a, line) => `
      <path d="M39 58 L61 58 Q82 70 80 92 Q78 106 64 104 Q50 110 36 104 Q22 106 20 92 Q18 70 39 58 Z" fill="${f}" ${line}/>
      <path d="M36 104 Q38 96 36 88 M50 108 L50 96 M64 104 Q62 96 64 88" fill="none" stroke="${a}" stroke-width="1.1"/>
      <path d="M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M38 56 Q50 60 62 56" fill="none" stroke="${a}" stroke-width="2.2"/>
      ${rose(60, 57, 2.6, a)}`,
  },
  lace: {
    name: 'Champagne lace',
    f: '#EAD7B7', a: '#C7A878',
    draw: (f, a, line) => `
      <path d="M40 58 L60 58 Q74 96 76 132 Q50 138 24 132 Q26 96 40 58 Z" fill="${f}" ${line}/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M${25 + i * 5.2} 131 q2.6 5 5.2 0" fill="none" stroke="${INK}" stroke-width=".8"/>`).join('')}
      ${[[38, 90], [50, 100], [62, 90], [44, 116], [56, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="${a}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="1" fill="${a}"/>`).join('')}
      <path d="M38 33 Q50 29 62 33 L61 58 Q50 61 39 58 Z" fill="${f}" ${line}/>
      <path d="M38 33 L34 50 M62 33 L66 50" stroke="${a}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <path d="M39 57 Q50 60 61 57" fill="none" stroke="${a}" stroke-width="1.6"/>`,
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
    ${flower(46, 70, 3.4, a)}${flower(54, 72, 3.4, '#F7A8C8')}${flower(50, 77, 3, a)}
    <path d="M50 98 l3 6 6.6 1 -4.8 4.6 1.2 6.6 -6 -3.2 -6 3.2 1.2 -6.6 -4.8 -4.6 6.6 -1 z" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>`,
};

// Repeat rounds: once every style hangs in the closet, styles come back in a
// new colourway, so no two hangers ever match.
const COLOURWAYS = [
  { name: 'rose', f: '#F4A6B8', a: '#C94F75' },
  { name: 'ocean', f: '#6FA8DC', a: '#2F5F98' },
  { name: 'marigold', f: '#F4B942', a: '#B9771A' },
  { name: 'mint', f: '#9EDDC0', a: '#3E9A74' },
  { name: 'lavender', f: '#B9A3E3', a: '#6E50B0' },
  { name: 'coral', f: '#F48A7A', a: '#B8473A' },
  { name: 'midnight', f: '#3A3F6B', a: '#9CA6E0' },
  { name: 'blush', f: '#F7D1DA', a: '#D17A93' },
  { name: 'jade', f: '#3FA88B', a: '#1E6B56' },
  { name: 'plum', f: '#8E4C8F', a: '#D7A6D8' },
];
function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Gives each dress in the closet its own look number. Pass the ids in closet
// order (oldest submission first) so earlier dresses keep their look when
// new ones arrive. Looks 0..29 are the 30 styles; 30 and up are the same
// styles in new colourways. Every id gets a different look.
export function closetLooks(ids) {
  const n = STYLE_KEYS.length;
  const taken = new Set();
  const out = new Map();
  for (const id of ids) {
    if (out.has(id)) continue;
    const round = Math.floor(taken.size / n);
    const start = hash(id) % n;
    let look = null;
    for (let k = 0; k < n && look == null; k++) {
      const candidate = round * n + ((start + k) % n);
      if (!taken.has(candidate)) look = candidate;
    }
    taken.add(look);
    out.set(id, look);
  }
  return out;
}

function lookOf(id, look) {
  const n = STYLE_KEYS.length;
  const l = Number.isInteger(look) && look >= 0 ? look : hash(id) % n;
  const style = STYLES[STYLE_KEYS[l % n]];
  const round = Math.floor(l / n);
  if (round === 0) return { name: style.name, f: style.f, a: style.a, draw: style.draw, l };
  const cw = COLOURWAYS[((l % n) * 3 + round - 1) % COLOURWAYS.length];
  return { name: `${style.name}, ${cw.name}`, f: cw.f, a: cw.a, draw: style.draw, l };
}

// A win turns the dress into a bride's gown. The bouquet keeps the colours
// and the name of the dress it replaced, so every gown is different too.
function brideOf(lk) {
  return { name: `${BRIDE.name} (${lk.name})`, a: lk.f === '#FFFFFF' ? PINK : lk.f, b: lk.a };
}

// look: optional number from closetLooks(). Without it the style comes from the id.
export function dressStyle(id, state = 'approved', look) {
  const lk = lookOf(id, look);
  if (state === 'won') return brideOf(lk).name;
  return lk.name;
}

const HANGER = `<path d="M50 3 q7 0 7 6.5 q0 5 -7 7.5 v4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M22 31 L50 20 L78 31" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

// state: 'approved' | 'pending' | 'won' | 'returned'; look: optional, from closetLooks()
export function dressSvg(id, state = 'approved', look) {
  const lk = lookOf(id, look);
  const sketch = state === 'pending' || state === 'returned';
  const line = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"${sketch ? ' stroke-dasharray="3 3"' : ''}`;
  let name = lk.name;
  let body;
  if (state === 'won') {
    const br = brideOf(lk);
    name = br.name;
    body = BRIDE.draw(BRIDE.f, br.a, line).replace(/#F7A8C8/g, br.b);
  } else {
    body = lk.draw(sketch ? 'none' : lk.f, sketch ? 'none' : lk.a, line);
  }
  if (sketch) body = body.replace(/fill="(?!none)[^"]*"/g, 'fill="none"');
  return `<svg viewBox="0 0 100 162" class="dress-svg${sketch ? ' sketch' : ''}" role="img" aria-label="${name} dress">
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
