// Nama pembuat. Ubah di sini, berlaku di semua halaman yang memakainya.
import { StyleSheet } from 'react-native';
import AppText from './AppText.jsx';

export default function Credit() {
  return <AppText variant="small" muted style={styles.text}>© 2026 Zahra Ramadhani Putri</AppText>;
}

const styles = StyleSheet.create({ text: { textAlign: 'center' } });
