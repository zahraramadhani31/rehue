// Membuat file cadangan untuk disimpan pengguna sendiri, dan membacanya lagi.
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { createBackup, readBackup } from '../utils/backup.js';
import { readPhoto, writePhoto } from './photos.js';

const TYPE = 'application/json';

export async function shareBackup(data, today) {
  const photos = {};
  for (const { photo } of data.items) {
    const content = await readPhoto(photo);
    if (content) photos[photo.file] = content;
  }
  const text = createBackup(data, photos, today);
  const name = `rehue-cadangan-${today}.json`;

  if (Platform.OS === 'web') { // hanya untuk mencoba di browser
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: TYPE }));
    link.download = name;
    link.click();
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: TYPE, dialogTitle: 'Simpan cadangan ReHue' });
}

// Mengembalikan isi cadangan, atau null kalau batal. Melempar error kalau filenya tidak bisa dipakai.
export async function chooseBackup() {
  // Sebagian aplikasi HP menandai file .json dengan jenis lain, jadi semua jenis diterima lalu isinya diperiksa.
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (result.canceled) return null;
  const { uri } = result.assets[0];
  return readBackup(Platform.OS === 'web' ? await (await fetch(uri)).text() : await new File(uri).text());
}

// Menulis foto dari cadangan dengan nama baru, supaya foto yang sekarang tidak tertimpa.
export function restorePhotos({ data, photos }) {
  const items = data.items.map((item) => {
    if (!item.photo?.file) return item;
    const content = photos[item.photo.file];
    return { ...item, photo: content ? writePhoto(content) : null };
  });
  return { ...data, items };
}
