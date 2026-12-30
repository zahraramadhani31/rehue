// Statistik lemari, semuanya dari catatan "Pakai hari ini".
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import AppText from '../components/AppText.jsx';
import BackButton from '../components/BackButton.jsx';
import Bars from '../components/Bars.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Page from '../components/Page.jsx';
import { colors } from '../components/theme.js';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import { getStats } from '../utils/stats.js';

export default function StatsPage() {
  const router = useRouter();
  const { data, today } = useWardrobe();
  const stats = getStats(data.items, today);
  const facts = [
    { label: 'pakaian di lemari', value: stats.total },
    { label: 'hari dicatat', value: stats.dayCount },
    { label: 'belum pernah dicatat dipakai', value: stats.unwornCount },
  ];

  return (
    <Page hasTabs={false}>
      <View>
        <BackButton />
        <AppText variant="title">Statistik lemari</AppText>
        <AppText muted>Dihitung dari catatan “Pakai hari ini”.</AppText>
      </View>

      <View style={styles.facts}>
        {facts.map((fact) => (
          <View key={fact.label} style={styles.fact}>
            <AppText variant="title">{fact.value}</AppText>
            <AppText variant="small">{fact.label}</AppText>
          </View>
        ))}
      </View>

      {stats.dayCount === 0 ? (
        <EmptyState title="Belum ada catatan" text="Tekan “Pakai hari ini” di Beranda atau di halaman pakaian. Setelah beberapa hari, kamu bisa lihat mana yang paling sering dipakai.">
          <Button label="Lihat outfit hari ini" onPress={() => router.dismissTo('/')} />
        </EmptyState>
      ) : (
        <>
          {stats.top.length > 0 && (
            <View style={styles.section}>
              <AppText variant="heading">Paling sering dipakai</AppText>
              <Bars unit="kali" rows={stats.top.map((item) => ({ id: item.id, label: item.name, count: item.wornDates.length }))} />
            </View>
          )}
          <View style={styles.section}>
            <View>
              <AppText variant="heading">6 bulan terakhir</AppText>
              <AppText muted>Banyaknya hari yang kamu catat.</AppText>
            </View>
            <Bars unit="hari" rows={stats.months.map(({ key, label, count }) => ({ id: key, label, count }))} />
          </View>
        </>
      )}

      {stats.categories.length > 0 && (
        <View style={styles.section}>
          <AppText variant="heading">Isi lemarimu</AppText>
          <Bars unit="pakaian" rows={stats.categories} />
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  facts: { flexDirection: 'row', gap: 10 },
  fact: { flex: 1, padding: 14, borderRadius: 20, backgroundColor: colors.sage },
  section: { gap: 12 },
});
