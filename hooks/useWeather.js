import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getWeather } from '../services/weather.js';

const EMPTY = { weather: null, manual: null, problem: null };

// Dimuat setiap kali halamannya dibuka, supaya perubahan dari halaman Pilih kota langsung terlihat.
export function useWeather(city, today) {
  const [result, setResult] = useState({ key: null, ...EMPTY });
  const [attempt, setAttempt] = useState(0);
  const key = `${city?.id} ${today} ${attempt}`;

  useFocusEffect(useCallback(() => {
    let isCurrent = true;
    getWeather(city).then((answer) => isCurrent && setResult({ key, ...answer }));
    return () => { isCurrent = false; };
  }, [city, key]));

  const isLoading = result.key !== key;
  return { ...(isLoading ? { ...EMPTY } : result), isLoading, reload: () => setAttempt(attempt + 1) };
}
