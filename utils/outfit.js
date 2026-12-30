// Rule-Based Filtering: menyusun outfit dari isi lemari dengan aturan yang jelas.
// Langkahnya: (1) saring, (2) pasangkan, (3) beri poin, (4) ambil yang tertinggi, (5) lengkapi.
import { getColor } from '../data/clothes.js';
import { daysBetween } from './dates.js';
import { getLastWorn, getUsage } from './wear.js';
import { isCool, isHot, isRainy } from './weather.js';

const RULES = {
  paletteMatch: 3, // warnanya ada di palet pengguna
  sameTone: 1, // nuansanya sama dengan palet, misalnya sama-sama hangat
  easyPair: 2, // salah satunya warna netral, jadi mudah dipadukan
  toneClash: -2, // warna hangat bertemu warna sejuk
  rarelyWorn: 2, // supaya pakaian yang jarang dipakai dapat giliran
  justWorn: -4, // baru dipakai dalam dua hari terakhir
  thinWhenHot: 2, // bahan tipis saat panas
  thickWhenHot: -3, // bahan tebal saat panas
  thickWhenCool: 2, // bahan tebal saat dingin
  paleWhenRainy: -2, // bawahan putih atau krem saat hujan
};

const PALE = ['putih', 'krem'];
const isAvailable = (item) => item.status === 'active' && !item.isSpecial;

function scoreItem(item, palette, today, weather) {
  let score = 0;
  const reasons = [];
  if (palette?.matches.includes(item.color)) {
    score += RULES.paletteMatch;
    reasons.push('palette');
  } else if (palette && getColor(item.color).tone === palette.tone) score += RULES.sameTone;

  if (getUsage(item, today) !== 'ok') {
    score += RULES.rarelyWorn;
    reasons.push('rare');
  }
  const lastWorn = item.wornDates.length > 0 && getLastWorn(item);
  if (lastWorn && daysBetween(lastWorn, today) < 2) score += RULES.justWorn;

  if (isHot(weather) && item.fabric === 'tipis') {
    score += RULES.thinWhenHot;
    reasons.push('hot');
  }
  if (isHot(weather) && item.fabric === 'tebal') score += RULES.thickWhenHot;
  if (isCool(weather) && item.fabric === 'tebal') {
    score += RULES.thickWhenCool;
    reasons.push('cool');
  }
  if (isRainy(weather) && item.category === 'bawahan' && PALE.includes(item.color)) score += RULES.paleWhenRainy;
  return { score, reasons };
}

function scorePair(first, second) {
  if (!second) return RULES.easyPair; // terusan sudah lengkap sendiri
  const tones = [getColor(first.color).tone, getColor(second.color).tone];
  if (tones.includes('neutral')) return RULES.easyPair;
  return tones[0] === tones[1] ? 0 : RULES.toneClash;
}

export function getOutfits(items, palette, today, weather = null, count = 3) {
  const available = items.filter(isAvailable);
  const pick = (category) => available.filter((item) => item.category === category);
  const pairs = [
    ...pick('atasan').flatMap((top) => pick('bawahan').map((bottom) => [top, bottom])),
    ...pick('terusan').map((dress) => [dress]),
  ];

  const ranked = pairs
    .map((pair) => {
      const scores = pair.map((item) => scoreItem(item, palette, today, weather));
      const average = scores.reduce((sum, { score }) => sum + score, 0) / pair.length;
      return {
        id: pair.map((item) => item.id).join('+'),
        items: pair,
        score: average + scorePair(...pair),
        reasons: [...new Set(scores.flatMap(({ reasons }) => reasons))],
      };
    })
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

  // Sebisa mungkin setiap pilihan memakai pakaian yang berbeda.
  const chosen = [];
  const used = new Set();
  for (const outfit of ranked) {
    if (chosen.length === count) break;
    if (outfit.items.some((item) => used.has(item.id))) continue;
    chosen.push(outfit);
    outfit.items.forEach((item) => used.add(item.id));
  }
  for (const outfit of ranked) {
    if (chosen.length === count) break;
    if (!chosen.includes(outfit)) chosen.push(outfit);
  }

  // Pelengkap: yang poinnya tertinggi dan paling serasi dengan atasannya.
  const needsOuter = isCool(weather) || isRainy(weather);
  const extras = [...(needsOuter ? ['luaran'] : []), 'hijab', 'sepatu'];
  return chosen.map((outfit) => ({
    ...outfit,
    extras: extras.flatMap((category) => {
      const rate = (item) => scoreItem(item, palette, today, weather).score + scorePair(outfit.items[0], item);
      return pick(category).sort((a, b) => rate(b) - rate(a) || a.id.localeCompare(b.id)).slice(0, 1);
    }),
  }));
}

export function getOutfitReason(outfit, palette, weather = null) {
  const parts = [];
  if (outfit.reasons.includes('palette')) parts.push(`warnanya cocok dengan palet ${palette.label}`);
  if (outfit.reasons.includes('hot')) parts.push('bahannya adem untuk hari panas');
  if (outfit.reasons.includes('cool')) parts.push('bahannya hangat untuk hari dingin');
  if (outfit.reasons.includes('rare')) parts.push('ada yang sudah lama tidak dipakai');
  if (outfit.extras.some((item) => item.category === 'luaran')) parts.push(`ada luaran karena ${isRainy(weather) ? 'mungkin hujan' : 'cuacanya dingin'}`);
  if (parts.length === 0) return 'Paduan warnanya mudah dipakai.';
  const text = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} dan ${parts.at(-1)}`;
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
