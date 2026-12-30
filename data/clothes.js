// Pilihan tetap untuk pakaian. Ubah di sini, berlaku di semua halaman.
export const CATEGORIES = [
  { id: 'atasan', label: 'Atasan' },
  { id: 'bawahan', label: 'Bawahan' },
  { id: 'terusan', label: 'Terusan' },
  { id: 'luaran', label: 'Luaran' },
  { id: 'hijab', label: 'Hijab' },
  { id: 'sepatu', label: 'Sepatu' },
  { id: 'aksesori', label: 'Aksesori' },
];

// Dipakai untuk menyesuaikan outfit dengan cuaca.
export const FABRICS = [
  { id: 'tipis', label: 'Tipis, adem' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'tebal', label: 'Tebal, hangat' },
];

// tone dipakai untuk mencocokkan pakaian dengan palet dan dengan pakaian lain.
export const COLORS = [
  { id: 'putih', label: 'Putih', hex: '#FAFAF7', tone: 'neutral' },
  { id: 'krem', label: 'Krem', hex: '#E9D9BF', tone: 'warm' },
  { id: 'cokelat', label: 'Cokelat', hex: '#8A5A3B', tone: 'warm' },
  { id: 'abu', label: 'Abu-abu', hex: '#9A9DA1', tone: 'neutral' },
  { id: 'hitam', label: 'Hitam', hex: '#1E1E20', tone: 'neutral' },
  { id: 'denim', label: 'Denim', hex: '#4F7196', tone: 'neutral' },
  { id: 'biru-muda', label: 'Biru muda', hex: '#A9C7DE', tone: 'cool' },
  { id: 'biru', label: 'Biru', hex: '#2F62B5', tone: 'cool' },
  { id: 'navy', label: 'Navy', hex: '#1F2A4D', tone: 'cool' },
  { id: 'hijau', label: 'Hijau', hex: '#2F8F5B', tone: 'cool' },
  { id: 'zaitun', label: 'Zaitun', hex: '#8E9A5B', tone: 'warm' },
  { id: 'kuning', label: 'Kuning', hex: '#E8B93A', tone: 'warm' },
  { id: 'oranye', label: 'Oranye', hex: '#D9783A', tone: 'warm' },
  { id: 'merah', label: 'Merah', hex: '#C2352F', tone: 'warm' },
  { id: 'marun', label: 'Marun', hex: '#6B2430', tone: 'cool' },
  { id: 'pink', label: 'Pink', hex: '#E59BB4', tone: 'cool' },
  { id: 'ungu', label: 'Ungu', hex: '#7B5AA6', tone: 'cool' },
];

// Perkiraan terakhir dipakai saat pakaian baru ditambahkan. days = berapa hari yang lalu.
export const LAST_WORN_OPTIONS = [
  { id: 'recent', label: 'Bulan ini', days: 0 },
  { id: 'months', label: '1–3 bulan lalu', days: 60 },
  { id: 'long', label: '3–6 bulan lalu', days: 120 },
  { id: 'verylong', label: 'Lebih dari 6 bulan', days: 200 },
  { id: 'never', label: 'Belum pernah', days: null },
];

const find = (list) => (id) => list.find((entry) => entry.id === id);
export const getCategory = find(CATEGORIES);
export const getColor = find(COLORS);

export const NAME_MAX = 40;
