// Membaca lokasi satu kali untuk memilih kota terdekat. Titik GPS-nya tidak disimpan atau dikirim.
import * as Location from 'expo-location';
import { findNearest } from '../utils/cities.js';

const WAIT_TIME = 15000;

// Mengembalikan { city } atau { problem: 'denied' | 'off' | 'failed' | 'far' }
export async function getCurrentCity() {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return { problem: 'denied' };
  if (!(await Location.hasServicesEnabledAsync())) return { problem: 'off' };

  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(null), WAIT_TIME); });
  try {
    const position = (await Location.getLastKnownPositionAsync())
      ?? (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), timeout]));
    if (!position) return { problem: 'failed' };
    const city = findNearest(position.coords.latitude, position.coords.longitude);
    return city ? { city } : { problem: 'far' };
  } catch {
    return { problem: 'failed' };
  } finally {
    clearTimeout(timer);
  }
}
