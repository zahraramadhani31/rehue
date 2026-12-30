// Dua belas palet, tiga untuk tiap musim. Ini panduan gaya, bukan ukuran ilmiah.
// fan = warna yang mengelilingi wajah saat dibandingkan. matches = id warna di data/clothes.js yang cocok.
export const SEASONS = [
  { id: 'spring', label: 'Spring', about: 'Hangat dan terang', tone: 'warm', lips: ['#E8735A', '#F08A7B', '#D9604C', '#F2A08D', '#E05A47'], nails: ['#F7B79C', '#EF7F5F', '#F9D5B5', '#E8694F', '#F4A259'] },
  { id: 'summer', label: 'Summer', about: 'Sejuk dan terang', tone: 'cool', lips: ['#C96F86', '#B65C7A', '#D98A9E', '#A84F6C', '#C77E93'], nails: ['#E3B6C6', '#C9A9CF', '#B9C6DD', '#C97C95', '#EBDCE4'] },
  { id: 'autumn', label: 'Autumn', about: 'Hangat dan gelap', tone: 'warm', lips: ['#A44933', '#B84033', '#C76A62', '#B63E2B', '#8C3D32'], nails: ['#C68356', '#B7492C', '#8A3E31', '#983726', '#B63E2B'] },
  { id: 'winter', label: 'Winter', about: 'Sejuk dan gelap', tone: 'cool', lips: ['#A3123A', '#7D1435', '#C21F55', '#8E1B4A', '#B01030'], nails: ['#8B0F2E', '#1F2A4D', '#B3123B', '#5B1A4A', '#2A2A2E'] },
];

const TYPES = [
  { id: 'light-spring', season: 'spring', label: 'Light Spring', about: 'Hangat, lembut, dan paling terang', matches: ['krem', 'kuning', 'pink', 'biru-muda'], clothes: ['#FBE3B5', '#F9B7A0', '#F7D560', '#A8DDB5', '#9BD3E6'], fan: ['#FFF3C9', '#FBD78B', '#F9B7A0', '#F58F84', '#F7A8B8', '#E9C3E0', '#B9C9F0', '#9BD3E6', '#8FDCD0', '#A8DDB5', '#CDE79A', '#F7E77C'] },
  { id: 'warm-spring', season: 'spring', label: 'Warm Spring', about: 'Hangat dan cerah keemasan', matches: ['krem', 'kuning', 'oranye', 'zaitun', 'cokelat'], clothes: ['#F6C04D', '#F08A4B', '#F9E4B7', '#8CB84E', '#4FB5AE'], fan: ['#FCE8B0', '#F9C846', '#F5A336', '#EF7F3C', '#E9604A', '#F29C84', '#D9A66B', '#A9743F', '#4FB5AE', '#58A85C', '#9CC24A', '#DCD645'] },
  { id: 'clear-spring', season: 'spring', label: 'Clear Spring', about: 'Hangat, terang, dan kontras', matches: ['putih', 'kuning', 'merah', 'biru', 'hijau'], clothes: ['#FFD21F', '#FF6B4A', '#FFFDF2', '#13A89E', '#2D7DD2'], fan: ['#FFF9DE', '#FFE02E', '#FFB000', '#FF7A3D', '#F23D3D', '#FF5C8A', '#C13FA8', '#5B4BC4', '#1F7AE0', '#00A6B8', '#12A86B', '#8ED02F'] },
  { id: 'light-summer', season: 'summer', label: 'Light Summer', about: 'Sejuk, lembut, dan paling terang', matches: ['biru-muda', 'pink', 'putih', 'abu'], clothes: ['#BFD9EE', '#E8C3D6', '#F4F1F6', '#B9B5DE', '#A9D8CF'], fan: ['#F7F4FA', '#F6D9E4', '#EFB2CB', '#D99CC4', '#C5A9DC', '#A9A6DE', '#9DBCE8', '#A6D8EF', '#9FDCD6', '#BFE3CC', '#E9EDB9', '#D5DAE6'] },
  { id: 'cool-summer', season: 'summer', label: 'Cool Summer', about: 'Sejuk dan tenang', matches: ['biru-muda', 'navy', 'pink', 'ungu', 'abu'], clothes: ['#6F95C4', '#C97FA5', '#F0EEF4', '#7E72B0', '#4F8F93'], fan: ['#ECEAF2', '#E6A9C4', '#CF6F9B', '#A8487F', '#8A5AA6', '#665FAF', '#4568A8', '#5F9BCB', '#4E9AA0', '#5FA58C', '#8793A8', '#4A5672'] },
  { id: 'soft-summer', season: 'summer', label: 'Soft Summer', about: 'Sejuk, kalem, dan sedikit abu', matches: ['abu', 'denim', 'biru-muda', 'ungu', 'marun'], clothes: ['#8FA3BF', '#B98FA3', '#E3DEE0', '#8B86A8', '#7F9C93'], fan: ['#E3DEE0', '#D3B2BE', '#B98798', '#95627A', '#8F7C9E', '#74759C', '#6F8CAB', '#7FA5AE', '#74978D', '#93A992', '#A69E98', '#6B6F7A'] },
  { id: 'soft-autumn', season: 'autumn', label: 'Soft Autumn', about: 'Hangat, kalem, dan membumi', matches: ['krem', 'cokelat', 'zaitun', 'denim', 'abu'], clothes: ['#C9A27E', '#A98B5D', '#EFE0C8', '#8B9470', '#B97F6B'], fan: ['#EFE0C8', '#DDBE93', '#C9A27E', '#C58D72', '#B2705F', '#94655A', '#8A7A5C', '#A79A62', '#8B9470', '#6E8576', '#628488', '#7D6A72'] },
  { id: 'warm-autumn', season: 'autumn', label: 'Warm Autumn', about: 'Hangat dan pekat keemasan', matches: ['krem', 'cokelat', 'zaitun', 'oranye', 'kuning'], clothes: ['#9B6133', '#C9702B', '#DFB992', '#6E7A35', '#8A3B24'], fan: ['#F2D9A8', '#E0A93B', '#D48A25', '#C8642A', '#A93F24', '#7C3322', '#8A5A2E', '#6B4A2A', '#5E6B2C', '#8C9138', '#3F6F5C', '#1F6B70'] },
  { id: 'deep-autumn', season: 'autumn', label: 'Deep Autumn', about: 'Hangat dan paling gelap', matches: ['cokelat', 'zaitun', 'marun', 'hitam', 'krem'], clothes: ['#5C2C28', '#4A533E', '#FAEDDF', '#9B4A20', '#2F4A45'], fan: ['#FAEDDF', '#D99A2B', '#B85A1E', '#9A2F1F', '#6B1F24', '#5C2C28', '#4A2D1C', '#2F2A22', '#4A533E', '#2E5A3A', '#174A4E', '#4B2747'] },
  { id: 'clear-winter', season: 'winter', label: 'Clear Winter', about: 'Sejuk, terang, dan kontras', matches: ['putih', 'hitam', 'biru', 'merah', 'hijau', 'pink'], clothes: ['#FFFFFF', '#111114', '#E0115F', '#0057D9', '#009E73'], fan: ['#FFFFFF', '#FFF04D', '#FF3D7F', '#E0115F', '#C8102E', '#8E1FB0', '#4B2BB8', '#0057D9', '#00A3E0', '#00A88F', '#008A4E', '#111114'] },
  { id: 'cool-winter', season: 'winter', label: 'Cool Winter', about: 'Sejuk dan tegas', matches: ['hitam', 'putih', 'navy', 'biru', 'ungu', 'pink'], clothes: ['#1F2A6D', '#B3123B', '#F7F8FB', '#6A1B7A', '#0F6E8C'], fan: ['#F7F8FB', '#F2B8D0', '#E0468E', '#C2185B', '#8C1246', '#6A1B7A', '#3F2A8C', '#1F3FA8', '#1479C4', '#0F6E8C', '#0B6B57', '#22242C'] },
  { id: 'deep-winter', season: 'winter', label: 'Deep Winter', about: 'Sejuk dan paling gelap', matches: ['hitam', 'navy', 'marun', 'putih', 'hijau'], clothes: ['#15161B', '#1B2350', '#6D0F2B', '#0B4F43', '#F4F5F8'], fan: ['#F4F5F8', '#C9184A', '#9B0F33', '#6D0F2B', '#5A1247', '#3A1A5E', '#1B2350', '#123C7A', '#0A4C5E', '#0B4F43', '#14381F', '#15161B'] },
];

const getSeason = (id) => SEASONS.find((season) => season.id === id);

export const PALETTES = TYPES.map((type) => {
  const { tone, lips, nails } = getSeason(type.season);
  return { ...type, tone, lips, nails };
});

// Data tahap 1 menyimpan nama musimnya saja.
const OLD_IDS = { spring: 'warm-spring', summer: 'cool-summer', autumn: 'warm-autumn', winter: 'cool-winter' };

export const getPalette = (id) => PALETTES.find((palette) => palette.id === (OLD_IDS[id] ?? id)) ?? null;
export const getSeasonPalettes = (season) => PALETTES.filter((palette) => palette.season === season);
