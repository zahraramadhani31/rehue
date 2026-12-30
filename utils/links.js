import { Linking } from 'react-native';

// Mengembalikan false kalau tidak ada aplikasi yang bisa membukanya.
export const openLink = (url) => Linking.openURL(url).then(() => true, () => false);
