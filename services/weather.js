// Cuaca dari Open-Meteo (gratis, tanpa kunci). Yang dikirim hanya titik tengah kota, bukan lokasi HP.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toDayText } from '../utils/dates.js';
import { getManual, parseWeather } from '../utils/weather.js';

const KEY = 'rehue-cuaca';
const FRESH_TIME = 60 * 60 * 1000;
const WAIT_TIME = 20000;
const FIELDS = 'current=temperature_2m,weather_code&daily=temperature_2m_max,precipitation_probability_max&timezone=auto&forecast_days=1';

async function request(city) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WAIT_TIME);
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&${FIELDS}`, { signal: controller.signal });
    if (!response.ok) throw Object.assign(new Error(), { problem: `server ${response.status}` });
    return parseWeather(await response.json());
  } catch (error) {
    throw Object.assign(new Error(), { problem: controller.signal.aborted ? 'timeout' : error.problem ?? 'offline' });
  } finally {
    clearTimeout(timer);
  }
}

async function readSaved() {
  try {
    const saved = JSON.parse(await AsyncStorage.getItem(KEY));
    return saved?.day === toDayText() ? saved : null;
  } catch {
    return null;
  }
}

export const chooseWeather = (manual) => AsyncStorage.setItem(KEY, JSON.stringify({ day: toDayText(), manual }));
export const forgetWeather = () => AsyncStorage.removeItem(KEY);

// { weather, manual, problem }. problem: 'offline', 'timeout', atau 'server 500'.
export async function getWeather(city) {
  const saved = await readSaved();
  const manual = getManual(saved?.manual);
  if (manual) return { weather: manual.weather, manual, problem: null };

  const isSame = saved?.cityId === city?.id && Boolean(saved?.weather);
  if (!city) return { weather: null, manual: null, problem: null };
  if (isSame && Date.now() - saved.savedAt < FRESH_TIME) return { weather: saved.weather, manual: null, problem: null };
  try {
    const weather = await request(city).catch((error) => (error.problem === 'offline' ? request(city) : Promise.reject(error))); // sinyal HP kadang putus sebentar
    await AsyncStorage.setItem(KEY, JSON.stringify({ cityId: city.id, day: toDayText(), savedAt: Date.now(), weather }));
    return { weather, manual: null, problem: null };
  } catch (error) {
    return { weather: isSame ? saved.weather : null, manual: null, problem: error.problem ?? 'offline' };
  }
}
