// Color analysis: kuis singkat, lalu tiga kali membandingkan warna di sekitar selfie.
// Pilihan saat membandingkan yang menentukan hasil. Kuis dipakai untuk mengecek apakah hasilnya searah.
import { PALETTES, SEASONS, getPalette, getSeasonPalettes } from '../data/palettes.js';

export const QUESTIONS = [
  { id: 'jewelry', text: 'Perhiasan mana yang lebih menyatu dengan kulitmu?', options: [{ id: 'warm', label: 'Emas' }, { id: 'cool', label: 'Perak' }, { id: 'unsure', label: 'Dua-duanya' }] },
  { id: 'sun', text: 'Setelah lama kena matahari, kulitmu biasanya…', options: [{ id: 'warm', label: 'Jadi cokelat' }, { id: 'cool', label: 'Kemerahan dulu' }, { id: 'unsure', label: 'Tidak yakin' }] },
  { id: 'white', text: 'Warna mana yang bikin wajahmu lebih segar?', options: [{ id: 'warm', label: 'Putih gading' }, { id: 'cool', label: 'Putih bersih' }, { id: 'unsure', label: 'Tidak yakin' }] },
];

// 'warm', 'cool', atau null kalau seimbang.
export function getQuizTone(answers) {
  const count = (tone) => Object.values(answers).filter((answer) => answer === tone).length;
  const difference = count('warm') - count('cool');
  if (difference === 0) return null;
  return difference > 0 ? 'warm' : 'cool';
}

// Menggabungkan dua kipas: warna ganjil dari yang pertama, genap dari yang kedua.
const mix = (first, second) => getPalette(first).fan.map((color, index) => (index % 2 ? getPalette(second).fan[index] : color));

const TONE_OPTIONS = [
  { id: 'warm', fan: mix('warm-spring', 'warm-autumn') },
  { id: 'cool', fan: mix('cool-summer', 'cool-winter') },
];
// Yang mewakili tiap musim saat membandingkan terang dan gelap.
const SEASON_FANS = { spring: 'light-spring', autumn: 'deep-autumn', summer: 'light-summer', winter: 'deep-winter' };

export const ROUND_COUNT = 3;

// choices = pilihan sejauh ini, misalnya ['warm', 'autumn']. Mengembalikan pilihan untuk ronde berikutnya.
export function getRoundOptions(choices) {
  const [tone, season] = choices;
  if (!tone) return TONE_OPTIONS;
  if (!season) return SEASONS.filter((entry) => entry.tone === tone).map(({ id }) => ({ id, fan: getPalette(SEASON_FANS[id]).fan }));
  return getSeasonPalettes(season).map(({ id, fan }) => ({ id, fan }));
}

export function getResult(choices, answers) {
  const palette = PALETTES.find(({ id }) => id === choices[ROUND_COUNT - 1]);
  if (!palette) return { palette: null, isAligned: null }; // perbandingannya belum selesai
  const quizTone = getQuizTone(answers);
  return { palette, isAligned: quizTone === null ? null : quizTone === palette.tone };
}
