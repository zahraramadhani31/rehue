import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getSky } from '../utils/weather.js';
import AppText from './AppText.jsx';
import { colors } from './theme.js';

function getTexts(city, { weather, manual, isLoading }) {
  if (manual) return { title: manual.label, note: 'Pilihanmu', icon: getSky(manual.weather.code).icon };
  if (weather) return { title: `${Math.round(weather.now)} °C`, note: getSky(weather.code).label, icon: getSky(weather.code).icon };
  if (!city) return { title: 'Pasang cuaca', note: 'Pilih kota', icon: 'partly-sunny-outline' };
  if (isLoading) return { title: 'Memuat…', note: city.name, icon: 'partly-sunny-outline' };
  return { title: 'Cuaca gagal', note: 'Tekan untuk cek', icon: 'cloud-offline-outline' };
}

export default function WeatherPill({ city, forecast }) {
  const router = useRouter();
  const { title, note, icon } = getTexts(city, forecast);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Cuaca: ${title}, ${note}`} onPress={() => router.push('/kota')} style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <View style={styles.text}>
        <AppText variant="label">{title}</AppText>
        <AppText variant="small" muted numberOfLines={1}>{note}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { minHeight: 48, maxWidth: 160, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.surface },
  text: { flexShrink: 1 },
  pressed: { opacity: 0.8 },
});
