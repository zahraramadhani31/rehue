// Membaca warna dari foto langsung di HP. Fotonya dikecilkan dulu supaya cepat.
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import decode from 'jpeg-js/lib/decoder';
import { pickColor } from '../utils/color.js';

export async function getPhotoColor(uri) {
  const image = await ImageManipulator.manipulate(uri).resize({ width: 64 }).renderAsync();
  const { base64 } = await image.saveAsync({ compress: 0.95, format: SaveFormat.JPEG, base64: true });
  const bytes = Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));
  const { data, width, height } = decode(bytes, { useTArray: true });
  return pickColor(data, width, height);
}
