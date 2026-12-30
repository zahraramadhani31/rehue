import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import { REMINDERS } from '../data/reminders.js';
import { canRemind, setReminder, stopReminder } from '../services/reminder.js';
import AppText from './AppText.jsx';
import Chips from './Chips.jsx';
import { colors } from './theme.js';

export default function ReminderSetting() {
  const { data, update, notify } = useWardrobe();
  const [error, setError] = useState('');

  async function choose(id) {
    setError('');
    const reminder = REMINDERS.find((entry) => entry.id === id);
    try {
      if (reminder.id === 'off') await stopReminder();
      else if (!(await setReminder(reminder))) {
        setError('Izin notifikasinya belum diberikan. Nyalakan lewat Pengaturan HP, lalu coba lagi.');
        return;
      }
      update({ reminder: id });
      notify(id === 'off' ? 'Pengingat dimatikan' : `Diingatkan setiap hari pukul ${reminder.label}`);
    } catch {
      setError('Pengingatnya gagal dipasang. Coba lagi.');
    }
  }

  return (
    <View style={styles.section}>
      <View>
        <AppText variant="heading">Pengingat harian</AppText>
        <AppText muted>{canRemind ? '“Hari ini pakai apa?” Bisa terlambat beberapa menit karena HP menghemat baterai.' : 'Pengingat hanya bisa dipakai di HP.'}</AppText>
      </View>
      {canRemind && <Chips label="Jam pengingat" options={REMINDERS} value={data.reminder} onChange={choose} />}
      {error !== '' && <AppText accessibilityLiveRegion="polite" style={styles.error}>{error}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  error: { color: colors.alert },
});
