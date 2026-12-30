// Pilihan berbentuk tombol kecil: satu aktif dalam satu waktu.
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import AppText from './AppText.jsx';
import { colors } from './theme.js';

export default function Chips({ options, value, onChange, label, scroll = false }) {
  const chips = options.map((option) => {
    const isActive = option.id === value;
    return (
      <Pressable
        key={option.id ?? 'semua'}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={() => onChange(option.id)}
        style={[styles.chip, isActive && styles.active]}
      >
        <AppText variant="label" style={isActive && styles.activeText}>{option.label}</AppText>
      </Pressable>
    );
  });
  if (!scroll) return <View accessibilityLabel={label} style={styles.wrap}>{chips}</View>;
  return (
    <ScrollView horizontal accessibilityLabel={label} showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scroll: { flexGrow: 0 },
  row: { gap: 8, paddingHorizontal: 20 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.chip, justifyContent: 'center' },
  active: { backgroundColor: colors.primary },
  activeText: { color: '#FFFFFF' },
});
