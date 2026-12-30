// Menghitung pakaian yang lama tidak dipakai. Semua angkanya berasal dari catatan pemakaian.
import { daysBetween, formatDuration } from './dates.js';

export const RARE_DAYS = 90; // 3 bulan: "Jarang dipakai"
export const DONATE_DAYS = 180; // 6 bulan: "Pertimbangkan donasi"

// Tanggal terakhir dipakai: dari catatan, atau perkiraan yang diisi saat pakaian ditambahkan.
export const getLastWorn = (item) => item.wornDates.at(-1) ?? item.firstLastWorn ?? null;

// Pakaian yang belum pernah dipakai dihitung sejak ditambahkan ke lemari.
export const getUnusedDays = (item, today) => Math.max(0, daysBetween(getLastWorn(item) ?? item.addedAt, today));

// 'ok', 'rare', atau 'donate'. Pakaian acara khusus tidak pernah ditandai.
export function getUsage(item, today) {
  if (item.isSpecial) return 'ok';
  const days = getUnusedDays(item, today);
  if (days >= DONATE_DAYS) return 'donate';
  return days >= RARE_DAYS ? 'rare' : 'ok';
}

export function getUsageText(item, today) {
  const lastWorn = getLastWorn(item);
  if (!lastWorn) return 'Belum pernah dipakai';
  const days = getUnusedDays(item, today);
  if (days === 0) return 'Dipakai hari ini';
  const isGuess = item.wornDates.length === 0;
  return `${isGuess ? 'Sekitar ' : ''}${formatDuration(days)} tidak dipakai`;
}

export const isWornOn = (item, day) => item.wornDates.includes(day);

export function addWear(item, day) {
  return isWornOn(item, day) ? item : { ...item, wornDates: [...item.wornDates, day].sort() };
}

export const removeWear = (item, day) => ({ ...item, wornDates: item.wornDates.filter((worn) => worn !== day) });
