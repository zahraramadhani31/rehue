// Statistik dari catatan pemakaian. Tidak ada angka perkiraan di sini.
import { CATEGORIES } from '../data/clothes.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function getStats(items, today) {
  const active = items.filter((item) => item.status === 'active');
  const worn = active.filter((item) => item.wornDates.length > 0);
  // Satu hari dihitung sekali walaupun memakai beberapa pakaian. Yang sudah didonasikan tetap ikut.
  const days = [...new Set(items.flatMap((item) => item.wornDates))];

  const [year, month] = today.split('-').map(Number);
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 6 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return { key, label: MONTHS[date.getMonth()], count: days.filter((day) => day.startsWith(key)).length };
  });

  return {
    total: active.length,
    dayCount: days.length,
    unwornCount: active.length - worn.length,
    top: [...worn].sort((a, b) => b.wornDates.length - a.wornDates.length || a.name.localeCompare(b.name)).slice(0, 5),
    months,
    categories: CATEGORIES
      .map(({ id, label }) => ({ id, label, count: active.filter((item) => item.category === id).length }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count),
  };
}
