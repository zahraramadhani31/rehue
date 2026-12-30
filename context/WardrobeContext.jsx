// Satu sumber data untuk semua halaman. Setiap perubahan langsung disimpan di HP.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { restorePhotos } from '../services/backup.js';
import { stopReminder } from '../services/reminder.js';
import { loadData, saveData } from '../services/storage.js';
import { deletePhoto } from '../services/photos.js';
import { toDayText } from '../utils/dates.js';
import { addWear, removeWear } from '../utils/wear.js';
import { createDefaultData, createItem, createSamples } from '../utils/wardrobe.js';

const WardrobeContext = createContext(null);
export const useWardrobe = () => useContext(WardrobeContext);

const MESSAGE_TIME = 2800;

export function WardrobeProvider({ children }) {
  const [data, setData] = useState(null); // null = masih dibaca
  const [today, setToday] = useState(() => toDayText());
  const [message, setMessage] = useState('');
  const isFirst = useRef(true);
  const timer = useRef(null);

  const notify = useCallback((text) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), MESSAGE_TIME);
  }, []);

  useEffect(() => {
    loadData().then(setData, () => {
      setData(createDefaultData());
      notify('Data tersimpan tidak bisa dibaca.');
    });
    // Aplikasi yang dibuka lagi besok harus memakai tanggal baru.
    const listener = AppState.addEventListener('change', (state) => state === 'active' && setToday(toDayText()));
    return () => {
      listener.remove();
      clearTimeout(timer.current);
    };
  }, [notify]);

  useEffect(() => {
    if (!data) return;
    if (isFirst.current) {
      isFirst.current = false; // baru dibaca, belum ada yang perlu disimpan
      return;
    }
    saveData(data).catch(() => notify('Perubahan belum tersimpan. Cek ruang penyimpanan HP-mu.'));
  }, [data, notify]);

  const update = (changes) => setData((current) => ({ ...current, ...changes }));
  const changeItems = (change) => setData((current) => ({ ...current, items: change(current.items) }));
  const changeItem = (ids, change) => changeItems((items) => items.map((item) => (ids.includes(item.id) ? change(item) : item)));

  const value = {
    data,
    today,
    message,
    notify,
    update,
    addItem: (values) => changeItems((items) => [createItem(values, today), ...items]),
    editItem: (id, values) => changeItem([id], (item) => ({ ...item, ...values })),
    wear: (ids) => changeItem(ids, (item) => addWear(item, today)),
    unwear: (ids) => changeItem(ids, (item) => removeWear(item, today)),
    setStatus: (ids, status) => changeItem(ids, (item) => ({ ...item, status, donatedAt: status === 'donated' ? today : null })),
    addSamples: () => changeItems((items) => [...createSamples(today), ...items]),
    removeItem: (item) => {
      changeItems((items) => items.filter(({ id }) => id !== item.id));
      deletePhoto(item.photo);
    },
    // Foto baru ditulis dulu. Kalau gagal, data yang sekarang tetap utuh.
    restore: (backup) => {
      const next = restorePhotos(backup);
      data.items.forEach((item) => deletePhoto(item.photo));
      setData({ ...next, isReady: true, reminder: data.reminder }); // pengingat mengikuti HP ini
    },
    reset: () => {
      stopReminder().catch(() => {});
      data.items.forEach((item) => deletePhoto(item.photo));
      setData(createDefaultData());
    },
  };
  return <WardrobeContext.Provider value={value}>{children}</WardrobeContext.Provider>;
}
