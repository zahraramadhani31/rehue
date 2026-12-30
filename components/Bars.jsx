// Diagram batang mendatar. Angkanya selalu tertulis, jadi tidak perlu menebak dari panjang batang.
import { StyleSheet, View } from 'react-native';
import AppText from './AppText.jsx';
import { colors } from './theme.js';

export default function Bars({ rows, unit }) {
  const highest = Math.max(1, ...rows.map((row) => row.count));
  return (
    <View style={styles.card}>
      {rows.map((row) => (
        <View key={row.id} accessible accessibilityLabel={`${row.label}: ${row.count} ${unit}`} style={styles.row}>
          <View style={styles.text}>
            <AppText variant="label" numberOfLines={1} style={styles.label}>{row.label}</AppText>
            <AppText variant="small" muted>{row.count} {unit}</AppText>
          </View>
          <View style={styles.track}><View style={[styles.bar, { width: `${(row.count / highest) * 100}%` }]} /></View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 16, padding: 18, borderRadius: 22, backgroundColor: colors.surface },
  row: { gap: 6 },
  text: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  label: { flex: 1 },
  track: { height: 10, overflow: 'hidden', borderRadius: 5, backgroundColor: colors.background },
  bar: { height: '100%', borderRadius: 5, backgroundColor: colors.primary },
});
