// Bentuk data aplikasi, dan pemeriksaannya saat dibaca dari penyimpanan.
import { CATEGORIES, COLORS, FABRICS, NAME_MAX } from '../data/clothes.js';
import { REMINDERS } from '../data/reminders.js';
import { getPalette } from '../data/palettes.js';
import { SAMPLES } from '../data/samples.js';
import { addDays } from './dates.js';

const STATUSES = ['active', 'donate', 'donated']; // di lemari, di kotak donasi, sudah didonasikan
const isDay = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const has = (list, id) => list.some((entry) => entry.id === id);

export const createId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const createDefaultData = () => ({ version: 1, name: '', palette: null, city: null, reminder: 'off', isReady: false, items: [] });

export function createItem({ name, category, color, photo, fabric = 'sedang', isSpecial = false, lastWornDays }, today) {
  return {
    id: createId(),
    name: name.trim(),
    category,
    color,
    fabric,
    photo, // { sample: 'baju1' } atau { file: 'abc.jpg' }
    isSpecial,
    addedAt: today,
    firstLastWorn: lastWornDays === null ? null : addDays(today, -lastWornDays),
    wornDates: [],
    status: 'active',
    donatedAt: null,
  };
}

export const createSamples = (today) =>
  SAMPLES.map(({ image, lastWorn, ...rest }) => createItem({ ...rest, photo: { sample: image }, lastWornDays: lastWorn }, today));

function cleanItem(item) {
  if (!item || typeof item.id !== 'string' || typeof item.name !== 'string' || !item.name.trim()) return null;
  if (!has(CATEGORIES, item.category) || !has(COLORS, item.color) || !isDay(item.addedAt)) return null;
  const photo = ['sample', 'file', 'uri'].find((key) => typeof item.photo?.[key] === 'string');
  return {
    id: item.id,
    name: item.name.slice(0, NAME_MAX),
    category: item.category,
    color: item.color,
    fabric: has(FABRICS, item.fabric) ? item.fabric : 'sedang',
    photo: photo ? { [photo]: item.photo[photo] } : null,
    isSpecial: item.isSpecial === true,
    addedAt: item.addedAt,
    firstLastWorn: isDay(item.firstLastWorn) ? item.firstLastWorn : null,
    wornDates: Array.isArray(item.wornDates) ? [...new Set(item.wornDates.filter(isDay))].sort() : [],
    status: STATUSES.includes(item.status) ? item.status : 'active',
    donatedAt: isDay(item.donatedAt) ? item.donatedAt : null,
  };
}

function cleanCity(city) {
  if (typeof city?.id !== 'string' || typeof city.name !== 'string') return null;
  if (!Number.isFinite(city.latitude) || !Number.isFinite(city.longitude)) return null;
  return { id: city.id, name: city.name, area: String(city.area ?? ''), latitude: city.latitude, longitude: city.longitude };
}

export function cleanData(value) {
  const base = createDefaultData();
  if (!value || typeof value !== 'object') return base;
  return {
    ...base,
    name: typeof value.name === 'string' ? value.name.slice(0, 30) : '',
    palette: getPalette(value.palette)?.id ?? null,
    city: cleanCity(value.city),
    reminder: has(REMINDERS, value.reminder) ? value.reminder : 'off',
    isReady: value.isReady === true,
    items: Array.isArray(value.items) ? value.items.map(cleanItem).filter(Boolean) : [],
  };
}
