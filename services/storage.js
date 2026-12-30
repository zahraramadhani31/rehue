// Menyimpan data di HP. Tidak ada yang dikirim ke server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanData, createDefaultData } from '../utils/wardrobe.js';

const KEY = 'rehue';

export async function loadData() {
  const text = await AsyncStorage.getItem(KEY);
  if (!text) return createDefaultData();
  try {
    return cleanData(JSON.parse(text));
  } catch {
    await AsyncStorage.setItem(`${KEY}-rusak`, text); // data yang tidak terbaca tidak langsung dibuang
    return createDefaultData();
  }
}

export const saveData = (data) => AsyncStorage.setItem(KEY, JSON.stringify(data));
