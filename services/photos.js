// Mengambil foto pakaian, mengecilkannya, lalu menyimpannya di folder aplikasi.
import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { SAMPLE_IMAGES } from '../data/images.js';
import { createId } from '../utils/wardrobe.js';

const FOLDER = 'pakaian';
const OPTIONS = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 5], quality: 1 };
const SELFIE_OPTIONS = { ...OPTIONS, aspect: [3, 4], cameraType: ImagePicker.CameraType.front };

const getFile = (name) => new File(Paths.document, FOLDER, name);

// source: 'camera' atau 'library'. Mengembalikan alamat foto sementara, null kalau batal, atau 'denied'.
export async function choosePhoto(source, { isSelfie = false } = {}) {
  if (source === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) return 'denied';
  }
  const open = source === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  const result = await open(isSelfie ? SELFIE_OPTIONS : OPTIONS);
  return result.canceled ? null : result.assets[0].uri;
}

// Menghapus salinan sementara, misalnya selfie. Foto asli di galeri tidak disentuh.
export function deleteTemporary(uri) {
  if (!uri || Platform.OS === 'web' || !uri.startsWith(Paths.cache.uri)) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}

// Menyiapkan folder dan nama file baru.
// Yang disimpan hanya nama filenya, karena alamat lengkapnya bisa berubah saat aplikasi diperbarui.
function prepareFile() {
  const folder = new Directory(Paths.document, FOLDER);
  if (!folder.exists) folder.create();
  return `${createId()}.jpg`;
}

export async function savePhoto(uri) {
  const image = await ImageManipulator.manipulate(uri).resize({ width: 720 }).renderAsync();
  const isWeb = Platform.OS === 'web';
  const saved = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG, base64: isWeb });
  if (isWeb) return { uri: `data:image/jpeg;base64,${saved.base64}` }; // hanya untuk mencoba di browser

  const name = prepareFile();
  new File(saved.uri).copy(getFile(name));
  return { file: name };
}

// Isi foto sebagai base64, untuk file cadangan.
export async function readPhoto(photo) {
  if (!photo?.file || Platform.OS === 'web') return null;
  const file = getFile(photo.file);
  return file.exists ? file.base64() : null;
}

export function writePhoto(content) {
  if (Platform.OS === 'web') return { uri: `data:image/jpeg;base64,${content}` };
  const name = prepareFile();
  const file = getFile(name);
  file.create();
  file.write(content, { encoding: 'base64' });
  return { file: name };
}

export function deletePhoto(photo) {
  if (!photo?.file) return;
  const file = getFile(photo.file);
  if (file.exists) file.delete();
}

export function getPhotoSource(photo) {
  if (!photo) return null;
  if (photo.sample) return SAMPLE_IMAGES[photo.sample] ?? null;
  return { uri: photo.uri ?? getFile(photo.file).uri };
}
