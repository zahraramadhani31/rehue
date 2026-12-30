// Pengingat harian. Dijadwalkan di HP, jadi tidak lewat server.
// Diimpor per bagian, karena pintu utama paketnya ikut menyalakan push notification yang tidak didukung Expo Go.
import { Platform } from 'react-native';

const ID = 'rehue-harian';
const CHANNEL = 'pengingat';

const load = async () => {
  const [permissions, schedule, cancel, channel, types] = await Promise.all([
    import('expo-notifications/build/NotificationPermissions'),
    import('expo-notifications/build/scheduleNotificationAsync'),
    import('expo-notifications/build/cancelScheduledNotificationAsync'),
    import('expo-notifications/build/setNotificationChannelAsync'),
    import('expo-notifications/build/Notifications.types'),
  ]);
  return { ...permissions, schedule: schedule.default, cancel: cancel.default, setChannel: channel.default, types };
};

export const canRemind = Platform.OS !== 'web';

// Mengembalikan false kalau izinnya ditolak.
export async function setReminder({ hour, minute }) {
  const { requestPermissionsAsync, schedule, cancel, setChannel, types } = await load();
  if (Platform.OS === 'android') await setChannel(CHANNEL, { name: 'Pengingat outfit', importance: 5 }); // Android 13 baru meminta izin setelah ini ada
  const { granted } = await requestPermissionsAsync();
  if (!granted) return false;
  await cancel(ID).catch(() => {});
  await schedule({
    identifier: ID,
    content: { title: 'Hari ini pakai apa?', body: 'Lihat ide outfit-mu, lalu catat yang kamu pakai.' },
    trigger: { type: types.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
  });
  return true;
}

export async function stopReminder() {
  if (!canRemind) return;
  const { cancel } = await load();
  await cancel(ID).catch(() => {});
}
