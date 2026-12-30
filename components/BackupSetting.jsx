// Mencadangkan dan memulihkan data lewat satu file.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import { chooseBackup, shareBackup } from '../services/backup.js';
import { confirm } from '../utils/confirm.js';
import { formatDay } from '../utils/dates.js';
import AppText from './AppText.jsx';
import Button from './Button.jsx';
import { colors } from './theme.js';

export default function BackupSetting() {
  const { data, today, restore, notify } = useWardrobe();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action, message) {
    setIsBusy(true);
    setError('');
    try {
      await action();
    } catch {
      setError(message);
    }
    setIsBusy(false);
  }

  const save = () => run(() => shareBackup(data, today), 'Cadangannya gagal dibuat. Cek ruang penyimpanan HP-mu, lalu coba lagi.');

  const open = () => run(async () => {
    const backup = await chooseBackup();
    if (!backup) return;
    const { items } = backup.data;
    confirm({
      title: 'Ganti dengan isi cadangan?',
      text: `Cadangan ini berisi ${items.length} pakaian${backup.savedAt ? `, dibuat ${formatDay(backup.savedAt)}` : ''}. Isi lemari yang sekarang (${data.items.length} pakaian) akan diganti.`,
      action: 'Ganti',
      onConfirm: () => run(() => {
        restore(backup);
        notify(`${items.length} pakaian dipulihkan`);
      }, 'Cadangannya gagal dipulihkan. Lemarimu yang sekarang tidak berubah.'),
    });
  }, 'File itu bukan cadangan ReHue, atau isinya rusak.');

  return (
    <View style={styles.section}>
      <View>
        <AppText variant="heading">Cadangan</AppText>
        <AppText muted>Semua datamu hanya ada di HP ini. Simpan cadangannya ke Google Drive, atau sebelum ganti HP dan menghapus aplikasi.</AppText>
      </View>
      <Button label={isBusy ? 'Menyiapkan…' : 'Buat cadangan'} icon="download-outline" disabled={isBusy} onPress={save} />
      <Button label="Pulihkan dari file" icon="folder-open-outline" kind="soft" disabled={isBusy} onPress={open} />
      {error !== '' && <AppText accessibilityLiveRegion="polite" style={styles.error}>{error}</AppText>}
      <AppText variant="small" muted>File cadangan berisi nama panggilan, foto pakaian, dan catatanmu. Jangan dibagikan ke orang lain.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  error: { color: colors.alert },
});
