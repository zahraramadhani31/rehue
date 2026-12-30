// Menebak warna utama pakaian dari titik-titik gambar. Hasilnya saran, pengguna tetap bisa menggantinya.
import { COLORS } from '../data/clothes.js';

// Lab membuat jarak antarwarna mendekati yang dilihat mata.
function toLab([red, green, blue]) {
  const [r, g, b] = [red, green, blue].map((value) => {
    const part = value / 255;
    return part > 0.04045 ? ((part + 0.055) / 1.055) ** 2.4 : part / 12.92;
  });
  const curve = (value) => (value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116);
  const x = curve((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = curve(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = curve((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

const getDistance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const fromHex = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const REFERENCES = COLORS.map((color) => ({ id: color.id, lab: toLab(fromHex(color.hex)) }));

const BACKGROUND_DISTANCE = 14;
const MIN_SHARE = 0.12; // kalau hampir semua mirip latar, pakaiannya memang sewarna dengan latar

// pixels = RGBA berurutan.
export function pickColor(pixels, width, height) {
  const read = (x, y) => {
    const start = (y * width + x) * 4;
    return toLab([pixels[start], pixels[start + 1], pixels[start + 2]]);
  };
  const edge = Math.max(1, Math.round(width * 0.06));
  const corners = [[edge, edge], [width - 1 - edge, edge], [edge, height - 1 - edge], [width - 1 - edge, height - 1 - edge]].map(([x, y]) => read(x, y));

  // Pakaian biasanya di tengah foto, jadi pinggirnya tidak dihitung.
  const middle = [];
  for (let y = Math.round(height * 0.2); y < height * 0.8; y += 1) {
    for (let x = Math.round(width * 0.22); x < width * 0.78; x += 1) middle.push(read(x, y));
  }
  const clothes = middle.filter((lab) => corners.every((corner) => getDistance(lab, corner) > BACKGROUND_DISTANCE));
  const used = clothes.length > middle.length * MIN_SHARE ? clothes : middle;

  const votes = {};
  for (const lab of used) {
    const nearest = REFERENCES.reduce((best, entry) => (getDistance(lab, entry.lab) < getDistance(lab, best.lab) ? entry : best));
    votes[nearest.id] = (votes[nearest.id] ?? 0) + 1;
  }
  return Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
}
