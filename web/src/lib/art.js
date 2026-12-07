// Turns the hand-drawn SVG strings from dresses.js into image URLs.
import { dressSvg, emptyHanger, doodleFlower } from './dresses.js';

function toUrl(svg) {
  const out = svg
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/class="dress-note"/g, 'font-family="-apple-system, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="500" fill="#D6246E"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(out)}`;
}

const cache = new Map();
export function dressUrl(id, state, look) {
  const key = `${id}|${state}|${look}`;
  if (!cache.has(key)) cache.set(key, toUrl(dressSvg(id, state, look)));
  return cache.get(key);
}
export const hangerUrl = toUrl(emptyHanger());
export const flowerUrl = (fill = '#FFFFFF') => toUrl(doodleFlower(40, fill));
