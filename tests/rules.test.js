// Tes hitungan pemakaian, rekomendasi, dan penyimpanan. Jalankan dengan: npm test
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COLORS } from '../data/clothes.js';
import { PALETTES, SEASONS, getPalette } from '../data/palettes.js';
import { addDays, daysBetween, formatDay, formatDuration } from '../utils/dates.js';
import { createBackup, readBackup } from '../utils/backup.js';
import { getStats } from '../utils/stats.js';
import { pickColor } from '../utils/color.js';
import { ROUND_COUNT, getQuizTone, getResult, getRoundOptions } from '../utils/draping.js';
import { findCities, findNearest } from '../utils/cities.js';
import { CITIES } from '../data/cities.js';
import { MANUAL_WEATHER, getSky, isCool, isHot, isRainy, parseWeather } from '../utils/weather.js';
import { getOutfitReason, getOutfits } from '../utils/outfit.js';
import { cleanData, createItem, createSamples } from '../utils/wardrobe.js';
import { addWear, getUsage, getUsageText, removeWear } from '../utils/wear.js';

const TODAY = '2026-12-25';
const make = (changes = {}) => createItem({ name: 'Kemeja', category: 'atasan', color: 'putih', photo: null, lastWornDays: 0, ...changes }, TODAY);

describe('tanggal', () => {
  it('menghitung selisih hari, melewati bulan dan tahun', () => {
    assert.equal(daysBetween('2026-12-25', '2027-01-04'), 10);
    assert.equal(addDays('2027-03-01', -1), '2027-02-28');
    assert.equal(formatDay(TODAY), 'Jumat, 25 Desember 2026');
    assert.equal(formatDuration(215), '7 bulan');
  });
});

describe('pakaian yang lama tidak dipakai', () => {
  it('berganti status di hari ke-90 dan ke-180', () => {
    const statuses = [89, 90, 179, 180].map((lastWornDays) => getUsage(make({ lastWornDays }), TODAY));
    assert.deepEqual(statuses, ['ok', 'rare', 'rare', 'donate']);
  });

  it('kembali normal setelah dipakai, dan bisa dibatalkan', () => {
    const old = make({ lastWornDays: 200 });
    const worn = addWear(old, TODAY);
    assert.equal(getUsage(worn, TODAY), 'ok');
    assert.equal(getUsageText(worn, TODAY), 'Dipakai hari ini');
    assert.deepEqual(addWear(worn, TODAY).wornDates, [TODAY]); // ditekan dua kali tetap satu catatan
    assert.equal(getUsage(removeWear(worn, TODAY), TODAY), 'donate');
  });

  it('pakaian acara khusus tidak pernah ditandai', () => {
    assert.equal(getUsage(make({ lastWornDays: 900, isSpecial: true }), TODAY), 'ok');
  });

  it('yang belum pernah dipakai dihitung sejak ditambahkan', () => {
    const item = make({ lastWornDays: null });
    assert.equal(getUsageText(item, TODAY), 'Belum pernah dipakai');
    assert.equal(getUsage(item, addDays(TODAY, 180)), 'donate');
  });
});

describe('rekomendasi outfit', () => {
  const autumn = getPalette('autumn');

  it('memasangkan atasan dan bawahan, dan mengutamakan warna palet', () => {
    const outfits = getOutfits(createSamples(TODAY), autumn, TODAY);
    assert.equal(outfits.length, 3);
    for (const { items } of outfits) assert.deepEqual(items.map((item) => item.category), ['atasan', 'bawahan']);
    assert.equal(new Set(outfits.flatMap(({ items }) => items.map((item) => item.id))).size, 6);
    assert.match(getOutfitReason(outfits[0], autumn), /palet Warm Autumn/);
  });

  it('hasilnya berubah kalau paletnya berubah', () => {
    const items = createSamples(TODAY);
    const first = (id) => getOutfits(items, getPalette(id), TODAY)[0].id;
    assert.notEqual(first('autumn'), first('winter'));
  });

  it('tidak memakai pakaian khusus, yang didonasikan, atau yang baru dipakai', () => {
    const bottom = make({ name: 'Celana', category: 'bawahan' });
    const special = make({ isSpecial: true });
    const donated = { ...make(), status: 'donate' };
    assert.deepEqual(getOutfits([bottom, special, donated], autumn, TODAY), []);
    const fresh = make({ name: 'A' });
    const worn = addWear(make({ name: 'B' }), TODAY);
    assert.equal(getOutfits([worn, fresh, bottom], autumn, TODAY)[0].items[0].name, 'A');
  });

  it('terusan bisa jadi outfit sendiri, dan tetap jalan tanpa palet', () => {
    const [outfit] = getOutfits([make({ category: 'terusan' })], null, TODAY);
    assert.equal(outfit.items.length, 1);
    assert.equal(getOutfitReason(outfit, null), 'Paduan warnanya mudah dipakai.');
  });

  it('warna di setiap palet memang ada di daftar warna', () => {
    for (const palette of PALETTES) for (const id of palette.matches) assert.ok(COLORS.some((color) => color.id === id), id);
  });
});

describe('data tersimpan', () => {
  it('data yang benar tidak berubah, yang rusak dibuang', () => {
    const data = { version: 1, name: 'Zahra', palette: 'warm-autumn', city: { id: '1', name: 'Tasikmalaya', area: 'Jawa Barat', latitude: -7.3, longitude: 108.2 }, reminder: '0600', isReady: true, items: createSamples(TODAY) };
    assert.deepEqual(cleanData(JSON.parse(JSON.stringify(data))), data);
    assert.deepEqual(cleanData({ ...data, palette: 'x', items: [{ id: 'a' }, null] }).items, []);
    assert.equal(cleanData('rusak').isReady, false);
  });

  it('data dari tahap 1 tetap terbaca', () => {
    const { fabric, ...old } = createSamples(TODAY)[0];
    const data = cleanData({ version: 1, name: 'Zahra', palette: 'autumn', isReady: true, items: [old] });
    assert.equal(data.palette, 'warm-autumn');
    assert.equal(data.items[0].fabric, 'sedang');
    assert.equal(data.city, null);
  });
});

describe('cuaca', () => {
  const answer = (max, rain) => ({ current: { temperature_2m: 27.4, weather_code: 61 }, daily: { temperature_2m_max: [max], precipitation_probability_max: [rain] } });
  const hot = parseWeather(answer(33, 10));
  const rainy = parseWeather(answer(27, 80));

  it('membaca jawaban Open-Meteo, dan menolak yang tidak lengkap', () => {
    assert.deepEqual(hot, { now: 27.4, code: 61, max: 33, rain: 10 });
    assert.equal(getSky(61).label, 'Hujan');
    assert.throws(() => parseWeather({ error: true }));
  });

  it('hari panas mengutamakan bahan tipis', () => {
    const items = [make({ name: 'Sweater', fabric: 'tebal' }), make({ name: 'Linen', fabric: 'tipis' }), make({ category: 'bawahan' })];
    const [outfit] = getOutfits(items, null, TODAY, hot);
    assert.equal(outfit.items[0].name, 'Linen');
    assert.match(getOutfitReason(outfit, null, hot), /adem/);
  });

  it('hujan menambah luaran, sedangkan hijab dan sepatu selalu ikut kalau ada', () => {
    const items = [make(), make({ category: 'bawahan' }), ...['luaran', 'hijab', 'sepatu', 'aksesori'].map((category) => make({ category }))];
    const extras = (weather) => getOutfits(items, null, TODAY, weather)[0].extras.map((item) => item.category);
    assert.deepEqual(extras(rainy), ['luaran', 'hijab', 'sepatu']);
    assert.deepEqual(extras(null), ['hijab', 'sepatu']);
  });
});

describe('color analysis', () => {
  it('setiap jalur pilihan berakhir di palet yang benar, dan semua palet bisa tercapai', () => {
    const reached = new Set();
    const walk = (choices) => {
      if (choices.length === ROUND_COUNT) {
        const { palette } = getResult(choices, {});
        assert.equal(palette.season, choices[1]);
        assert.equal(palette.tone, choices[0]);
        reached.add(palette.id);
        return;
      }
      const options = getRoundOptions(choices);
      assert.equal(options.length, choices.length === 2 ? 3 : 2);
      for (const option of options) {
        assert.equal(option.fan.length, 12);
        walk([...choices, option.id]);
      }
    };
    walk([]);
    assert.equal(reached.size, PALETTES.length);
    assert.equal(PALETTES.length, SEASONS.length * 3);
  });

  it('kuis hanya mengecek apakah hasilnya searah', () => {
    const answers = { jewelry: 'warm', sun: 'warm', white: 'cool' };
    assert.equal(getQuizTone(answers), 'warm');
    assert.equal(getQuizTone({ jewelry: 'warm', sun: 'cool', white: 'unsure' }), null);
    assert.equal(getResult(['warm', 'autumn', 'soft-autumn'], answers).isAligned, true);
    assert.equal(getResult(['cool', 'winter', 'deep-winter'], answers).isAligned, false);
    assert.equal(getResult(['cool', 'winter', 'deep-winter'], {}).isAligned, null);
    assert.deepEqual(getResult([], { jewelry: 'warm' }), { palette: null, isAligned: null }); // saat kuis baru dijawab satu
  });
});

describe('warna dari foto', () => {
  // Foto buatan: latar satu warna, pakaian di tengah.
  const paint = (background, clothes, size = 50) => {
    const pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const isInside = x > size * 0.25 && x < size * 0.75 && y > size * 0.15 && y < size * 0.85;
        const noise = ((x * 7 + y * 13) % 11) - 5;
        (isInside ? clothes : background).forEach((value, index) => { pixels[(y * size + x) * 4 + index] = Math.max(0, Math.min(255, value + noise)); });
      }
    }
    return pickColor(pixels, size, size);
  };
  it('membaca pakaian, bukan latarnya', () => {
    assert.equal(paint([240, 238, 232], [45, 95, 178]), 'biru');
    assert.equal(paint([240, 238, 232], [32, 32, 36]), 'hitam');
    assert.equal(paint([120, 85, 60], [232, 216, 190]), 'krem');
    assert.equal(paint([245, 245, 245], [250, 250, 247]), 'putih');
  });
});

describe('kota', () => {
  const names = (text) => findCities(text).map((city) => city.name);

  it('satu huruf sudah memunculkan pilihan, dan yang cocok di depan didahulukan', () => {
    assert.ok(names('T').length > 0);
    for (const name of names('T')) assert.match(name, /^(Kota|Kabupaten) T/);
    for (const name of ['Kota Tasikmalaya', 'Kota Tangerang']) assert.ok(names('t').includes(name));
    assert.deepEqual(names('tasik'), ['Kota Tasikmalaya', 'Kabupaten Tasikmalaya']);
    assert.deepEqual(names(' Kab. tasik '), ['Kabupaten Tasikmalaya']);
    assert.ok(names('tange').includes('Kota Tangerang'));
    assert.deepEqual(names('zzzz'), []);
    assert.deepEqual(names(''), []);
  });

  it('menemukan kota terdekat dari titik GPS', () => {
    assert.equal(findNearest(-7.33, 108.22).name, 'Kota Tasikmalaya');
    assert.equal(findNearest(-6.92, 107.61).name, 'Kota Bandung');
    assert.equal(findNearest(51.5, -0.1), null); // jauh dari Indonesia
  });

  it('semua titiknya ada di Indonesia', () => {
    assert.equal(CITIES.length, 514);
    for (const { name, latitude, longitude } of CITIES) assert.ok(latitude > -11.5 && latitude < 6.5 && longitude > 94 && longitude < 142, name);
  });

  it('cuaca yang dipilih sendiri dibaca benar', () => {
    const check = (test) => MANUAL_WEATHER.filter(({ weather }) => test(weather)).map(({ id }) => id);
    assert.deepEqual([check(isHot), check(isRainy), check(isCool)], [['panas'], ['hujan'], ['dingin']]);
  });
});

describe('cadangan', () => {
  const data = cleanData({ name: 'Zahra', palette: 'deep-autumn', isReady: true, items: [{ ...make(), photo: { file: 'a.jpg' }, wornDates: ['2026-12-20'] }, ...createSamples(TODAY)] });

  it('isinya kembali sama persis', () => {
    const backup = readBackup(createBackup(data, { 'a.jpg': '/9j/4AAQ' }, TODAY));
    assert.deepEqual(backup, { data, photos: { 'a.jpg': '/9j/4AAQ' }, savedAt: TODAY });
  });

  it('menolak file lain, dan membuang foto yang tidak wajar', () => {
    assert.throws(() => readBackup('halo'));
    assert.throws(() => readBackup('{"app":"lain","data":{}}'));
    assert.throws(() => readBackup('null'));
    const backup = readBackup(createBackup(data, { 'a.jpg': '<script>', '../b.jpg': 'AAAA' }, 'x'));
    assert.deepEqual([backup.photos, backup.savedAt], [{}, null]);
  });
});

describe('statistik', () => {
  it('semua angkanya dari catatan', () => {
    const items = [
      { ...make({ name: 'A' }), wornDates: ['2026-10-31', '2026-12-01', '2026-12-02'] },
      { ...make({ name: 'B', category: 'bawahan' }), wornDates: ['2026-12-01'] },
      { ...make({ name: 'C' }), wornDates: ['2026-07-01'], status: 'donated' },
      make({ name: 'D' }),
    ];
    const stats = getStats(items, TODAY);
    assert.deepEqual([stats.total, stats.dayCount, stats.unwornCount], [3, 4, 1]);
    assert.deepEqual(stats.top.map((item) => item.name), ['A', 'B']);
    assert.deepEqual(stats.months.map(({ label, count }) => [label, count]), [['Jul', 1], ['Agu', 0], ['Sep', 0], ['Okt', 1], ['Nov', 0], ['Des', 2]]);
    assert.deepEqual(stats.categories.map(({ id, count }) => [id, count]), [['atasan', 2], ['bawahan', 1]]);
    assert.equal(getStats([], '2027-02-10').months[0].key, '2026-09'); // melewati tahun
  });
});
