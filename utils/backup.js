// Isi file cadangan: data aplikasi, ditambah foto sebagai teks. Pemeriksaannya sama dengan data biasa.
import { cleanData } from './wardrobe.js';

const APP = 'rehue';
const PHOTO = /^[A-Za-z0-9+/]+=*$/;
const MAX_PHOTO = 3000000; // panjang teks satu foto, sekitar 2 MB

export const createBackup = (data, photos, today) => JSON.stringify({ app: APP, backup: 1, savedAt: today, data, photos });

// photos: { namaFile: base64 }. Melempar error kalau filenya bukan cadangan ReHue.
export function readBackup(text) {
  const value = JSON.parse(text);
  if (value?.app !== APP || typeof value.data !== 'object' || value.data === null) throw new Error('Bukan cadangan ReHue.');
  const data = cleanData(value.data);
  const saved = value.photos && typeof value.photos === 'object' ? value.photos : {};
  const photos = {};
  for (const item of data.items) {
    const name = item.photo?.file;
    const photo = name && Object.hasOwn(saved, name) ? saved[name] : null;
    if (typeof photo === 'string' && photo.length <= MAX_PHOTO && PHOTO.test(photo)) photos[name] = photo;
  }
  return { data, photos, savedAt: /^\d{4}-\d{2}-\d{2}$/.test(value.savedAt) ? value.savedAt : null };
}
