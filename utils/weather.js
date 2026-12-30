// Mengubah jawaban Open-Meteo menjadi data yang dipakai aplikasi.
export const HOT = 30; // suhu tertinggi hari ini, dalam derajat Celsius
export const COOL = 24;
export const RAINY = 60; // peluang hujan dalam persen

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

// Kode cuaca WMO: https://open-meteo.com/en/docs
export function getSky(code) {
  if (code === 0) return { label: 'Cerah', icon: 'sunny-outline' };
  if (code <= 2) return { label: 'Cerah berawan', icon: 'partly-sunny-outline' };
  if (code === 3) return { label: 'Berawan', icon: 'cloud-outline' };
  if (code <= 48) return { label: 'Berkabut', icon: 'cloud-outline' };
  if (code >= 95) return { label: 'Badai petir', icon: 'thunderstorm-outline' };
  return { label: 'Hujan', icon: 'rainy-outline' };
}

export function parseWeather(answer) {
  const weather = {
    now: answer?.current?.temperature_2m,
    code: answer?.current?.weather_code,
    max: answer?.daily?.temperature_2m_max?.[0],
    rain: answer?.daily?.precipitation_probability_max?.[0] ?? 0,
  };
  if (![weather.now, weather.code, weather.max].every(isNumber)) throw new Error('Jawaban cuaca tidak lengkap.');
  return weather;
}

// Dipilih sendiri kalau cuacanya tidak bisa dimuat. Berlaku untuk hari itu saja.
export const MANUAL_WEATHER = [
  { id: 'panas', label: 'Panas', weather: { now: null, code: 0, max: 33, rain: 0 } },
  { id: 'biasa', label: 'Biasa saja', weather: { now: null, code: 3, max: 27, rain: 0 } },
  { id: 'hujan', label: 'Hujan', weather: { now: null, code: 61, max: 27, rain: 100 } },
  { id: 'dingin', label: 'Dingin', weather: { now: null, code: 3, max: 21, rain: 0 } },
];

export const getManual = (id) => MANUAL_WEATHER.find((entry) => entry.id === id) ?? null;

export const isHot = (weather) => Boolean(weather) && weather.max >= HOT;
export const isCool = (weather) => Boolean(weather) && weather.max <= COOL;
export const isRainy = (weather) => Boolean(weather) && weather.rain >= RAINY;
