// Cuaca: pilih kota dengan mengetik atau GPS, lihat hasilnya, atau tentukan sendiri kalau gagal dimuat.
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from '../components/AppText.jsx';
import BackButton from '../components/BackButton.jsx';
import Button from '../components/Button.jsx';
import Chips from '../components/Chips.jsx';
import Page from '../components/Page.jsx';
import { colors, fonts } from '../components/theme.js';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import { useWeather } from '../hooks/useWeather.js';
import { getCurrentCity } from '../services/location.js';
import { chooseWeather, forgetWeather } from '../services/weather.js';
import { findCities } from '../utils/cities.js';
import { MANUAL_WEATHER, getSky } from '../utils/weather.js';

const LOCATION_PROBLEMS = {
  denied: 'Izin lokasinya belum diberikan. Ketik nama kotamu saja.',
  off: 'Lokasi HP-mu sedang mati. Nyalakan dulu, atau ketik nama kotamu.',
  failed: 'Lokasinya belum ketemu. Coba lagi di dekat jendela, atau ketik nama kotamu.',
  far: 'Lokasimu di luar daftar kota Indonesia.',
};

function getProblemText(problem) {
  if (problem === 'timeout') return 'Layanan cuacanya terlalu lama menjawab.';
  if (problem?.startsWith('server')) return `Layanan cuacanya sedang bermasalah (${problem.replace('server ', 'kode ')}).`;
  return 'HP-mu tidak bisa menghubungi layanan cuaca. Cek internet, atau coba ganti dari Wi-Fi ke data seluler.';
}

export default function CityPage() {
  const { data, today, update, notify } = useWardrobe();
  const { weather, manual, problem, isLoading, reload } = useWeather(data.city, today);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const cities = findCities(name);

  async function choose(city) {
    await forgetWeather();
    update({ city });
    setName('');
    setMessage('');
    reload();
    if (city) notify(`Kotamu sekarang ${city.name}`);
  }

  async function locate() {
    setIsLocating(true);
    setMessage('');
    const result = await getCurrentCity().catch(() => ({ problem: 'failed' }));
    setIsLocating(false);
    if (result.city) choose(result.city);
    else setMessage(LOCATION_PROBLEMS[result.problem]);
  }

  async function setManual(id) {
    await (id === manual?.id ? forgetWeather() : chooseWeather(id));
    reload();
  }

  return (
    <Page hasTabs={false}>
      <View>
        <BackButton />
        <AppText variant="title">Cuaca</AppText>
        <AppText muted>Dipakai untuk menyesuaikan outfit-mu.</AppText>
      </View>

      <View style={styles.section}>
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput accessibilityLabel="Cari kota atau kabupaten" placeholder="Ketik kota atau kabupaten" placeholderTextColor={colors.muted} value={name} onChangeText={setName} autoCorrect={false} style={styles.input} />
        </View>
        {name.trim() === '' ? (
          <Button label={isLocating ? 'Mencari lokasi…' : 'Pakai lokasi sekarang'} icon="navigate-outline" kind="soft" disabled={isLocating} onPress={locate} />
        ) : (
          <View style={styles.list}>
            {cities.map((city, index) => (
              <Pressable key={city.id} accessibilityRole="button" onPress={() => choose(city)} style={[styles.city, index > 0 && styles.line]}>
                <AppText variant="label">{city.name}</AppText>
                <AppText variant="small" muted>{city.area}</AppText>
              </Pressable>
            ))}
            {cities.length === 0 && <AppText muted style={styles.city}>Tidak ada yang cocok. Coba ejaan lain.</AppText>}
          </View>
        )}
        {message !== '' && <AppText accessibilityLiveRegion="polite" style={styles.alert}>{message}</AppText>}
      </View>

      {data.city && !manual && (
        <View accessibilityLiveRegion="polite" style={styles.result}>
          <AppText variant="heading">{data.city.name}</AppText>
          {isLoading && <AppText muted>Memuat cuaca…</AppText>}
          {weather && <AppText>{getSky(weather.code).label}, sekarang {Math.round(weather.now)} °C. Tertinggi {Math.round(weather.max)} °C, peluang hujan {Math.round(weather.rain)}%.</AppText>}
          {problem && (
            <>
              <AppText style={styles.alert}>{getProblemText(problem)}</AppText>
              <Button label="Coba lagi" icon="refresh" kind="soft" small onPress={reload} style={styles.retry} />
            </>
          )}
        </View>
      )}

      <View style={styles.section}>
        <View>
          <AppText variant="heading">Tentukan sendiri</AppText>
          <AppText muted>{manual ? 'Berlaku untuk hari ini. Tekan lagi untuk membatalkan.' : 'Kalau cuacanya tidak termuat atau kurang pas. Berlaku untuk hari ini.'}</AppText>
        </View>
        <Chips label="Cuaca hari ini" options={MANUAL_WEATHER} value={manual?.id} onChange={setManual} />
      </View>

      <AppText variant="small" muted>Lokasi HP-mu hanya dibaca saat tombolnya ditekan, untuk mencari kota terdekat. Titiknya tidak disimpan atau dikirim.</AppText>
      {data.city && <Button label={`Hapus ${data.city.name}`} kind="danger" onPress={() => choose(null)} />}
    </Page>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface },
  input: { flex: 1, height: '100%', color: colors.text, fontFamily: fonts.regular, fontSize: 16 },
  list: { paddingHorizontal: 18, borderRadius: 22, backgroundColor: colors.surface },
  city: { paddingVertical: 13 },
  line: { borderTopWidth: 1, borderTopColor: colors.chip },
  result: { gap: 6, padding: 18, borderRadius: 22, backgroundColor: colors.sage },
  retry: { alignSelf: 'flex-start', marginTop: 6 },
  alert: { color: colors.alert },
});
