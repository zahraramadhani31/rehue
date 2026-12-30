// Tanggal disimpan sebagai teks 'YYYY-MM-DD' menurut jam HP, supaya tidak bergeser karena zona waktu.
const DAY = 24 * 60 * 60 * 1000;

const toDate = (text) => {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export function toDayText(date = new Date()) {
  const two = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function addDays(text, count) {
  const date = toDate(text);
  date.setDate(date.getDate() + count);
  return toDayText(date);
}

export const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / DAY);

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// "Jumat, 25 Desember 2026"
export function formatDay(text) {
  const date = toDate(text);
  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

// 12 menjadi "12 hari", 215 menjadi "7 bulan"
export function formatDuration(days) {
  return days < 30 ? `${days} hari` : `${Math.floor(days / 30)} bulan`;
}

export function getGreeting(hour) {
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}
