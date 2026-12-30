// Profil: nama, palet, dan data.
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import AppText from '../../components/AppText.jsx';
import BackupSetting from '../../components/BackupSetting.jsx';
import Button from '../../components/Button.jsx';
import Credit from '../../components/Credit.jsx';
import NameField from '../../components/NameField.jsx';
import Page from '../../components/Page.jsx';
import DrapingPhoto from '../../components/DrapingPhoto.jsx';
import ReminderSetting from '../../components/ReminderSetting.jsx';
import { colors } from '../../components/theme.js';
import { useWardrobe } from '../../context/WardrobeContext.jsx';
import { getPalette } from '../../data/palettes.js';
import { confirm } from '../../utils/confirm.js';
import { openLink } from '../../utils/links.js';

export default function ProfilePage() {
  const router = useRouter();
  const { data, reset } = useWardrobe();
  const palette = getPalette(data.palette);
  const count = data.items.filter((item) => item.status === 'active').length;
  const wears = data.items.reduce((sum, item) => sum + item.wornDates.length, 0);

  function askReset() {
    confirm({
      title: 'Hapus semua data?',
      text: 'Nama, palet, kota, foto, dan catatan pakaianmu di HP ini akan dihapus. Buat cadangan dulu kalau masih perlu, karena tindakan ini tidak bisa dibatalkan.',
      action: 'Hapus semua',
      onConfirm: () => { reset(); router.replace('/mulai'); },
    });
  }

  return (
    <Page>
      <View>
        <AppText variant="title">Profil</AppText>
        <AppText muted>{count} pakaian di lemari, {wears} kali dicatat dipakai.</AppText>
      </View>

      <Button label="Lihat statistik lemari" icon="stats-chart-outline" kind="soft" onPress={() => router.push('/statistik')} />

      <View style={styles.section}>
        <AppText variant="heading">Nama panggilan</AppText>
        <NameField key={data.name} />
      </View>

      <View style={styles.section}>
        <View>
          <AppText variant="heading">Palet warnamu</AppText>
          <AppText muted>Dipakai untuk menyusun ide outfit. Ini panduan gaya, jadi boleh diganti kapan saja.</AppText>
        </View>
        {palette && (
          <View style={styles.palette}>
            <DrapingPhoto fan={palette.fan} style={styles.fan} />
            <View style={styles.flex}>
              <AppText variant="heading">{palette.label}</AppText>
              <AppText variant="small" muted>{palette.about}</AppText>
            </View>
          </View>
        )}
        <Button label={palette ? 'Ulangi color analysis' : 'Mulai color analysis'} icon="color-palette-outline" onPress={() => router.push('/warna')} />
        <Button label="Lihat semua palet" kind="soft" onPress={() => router.push('/warna?mode=semua')} />
      </View>

      <View style={styles.section}>
        <View>
          <AppText variant="heading">Cuaca</AppText>
          <AppText muted>{data.city ? `Outfit disesuaikan dengan cuaca ${data.city.name}.` : 'Pilih kota supaya outfit-nya sesuai cuaca.'}</AppText>
        </View>
        <Button label={data.city ? 'Atur cuaca' : 'Pilih kota'} icon="location-outline" kind="soft" onPress={() => router.push('/kota')} />
        <Pressable accessibilityRole="link" onPress={() => openLink('https://open-meteo.com')} style={styles.credit}><AppText variant="small" muted style={styles.link}>Data cuaca dari Open-Meteo.com</AppText></Pressable>
        <Pressable accessibilityRole="link" onPress={() => openLink('https://github.com/yusufsyaifudin/wilayah-indonesia')} style={styles.credit}><AppText variant="small" muted style={styles.link}>Daftar kota dari wilayah-indonesia (ODbL)</AppText></Pressable>
      </View>

      <ReminderSetting />
      <BackupSetting />

      <View style={styles.section}>
        <AppText variant="heading">Mulai dari awal</AppText>
        <AppText muted>Menghapus semua isi ReHue di HP ini.</AppText>
        <Button label="Hapus semua data" kind="danger" onPress={askReset} style={styles.reset} />
      </View>

      <Credit />
    </Page>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  flex: { flex: 1 },
  palette: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 22, backgroundColor: colors.surface },
  fan: { width: 72, height: 72, borderRadius: 36 },
  credit: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { textDecorationLine: 'underline' },
  reset: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
