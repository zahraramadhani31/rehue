// Mencari kota dari daftar di dalam aplikasi, jadi tidak perlu internet.
import { CITIES } from '../data/cities.js';

const MAX_DISTANCE = 300; // kilometer. Lebih jauh dari ini berarti di luar daftar.

// "Kab. Tasik" menjadi { kind: 'kabupaten', text: 'tasik' }
function readQuery(value) {
  const text = value.trim().toLowerCase();
  const match = text.match(/^(kota|kabupaten|kab)\.?\s+(.*)$/);
  if (!match) return { kind: null, text };
  return { kind: match[1] === 'kota' ? 'kota' : 'kabupaten', text: match[2] };
}

const isTown = (city) => city.name.startsWith('Kota ');
const getBaseName = (city) => city.name.toLowerCase().replace(/^(kota|kabupaten) /, '');

export function findCities(value, limit = 12) {
  const { kind, text } = readQuery(value);
  if (!text) return [];
  const rate = (city) => {
    const base = getBaseName(city);
    if (base.startsWith(text)) return 0;
    if (base.includes(` ${text}`)) return 1;
    return text.length > 2 && base.includes(text) ? 2 : null;
  };
  return CITIES
    .filter((city) => !kind || city.name.toLowerCase().startsWith(kind))
    .map((city) => ({ city, rank: rate(city), base: getBaseName(city) }))
    .filter(({ rank }) => rank !== null)
    // Baru satu atau dua huruf: kota dulu, karena pilihannya masih banyak. Setelah itu urut nama.
    .sort((a, b) => a.rank - b.rank || (text.length < 3 && isTown(b.city) - isTown(a.city)) || a.base.localeCompare(b.base) || b.city.name.localeCompare(a.city.name))
    .slice(0, limit)
    .map(({ city }) => city);
}

function getDistance(from, to) {
  const toRadian = (degree) => (degree * Math.PI) / 180;
  const part = Math.sin(toRadian(to.latitude - from.latitude) / 2) ** 2
    + Math.cos(toRadian(from.latitude)) * Math.cos(toRadian(to.latitude)) * Math.sin(toRadian(to.longitude - from.longitude) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(part));
}

export function findNearest(latitude, longitude) {
  const [nearest] = CITIES
    .map((city) => ({ city, distance: getDistance({ latitude, longitude }, city) }))
    .sort((a, b) => a.distance - b.distance);
  return nearest.distance <= MAX_DISTANCE ? nearest.city : null;
}
