// Dua belas palet dalam dua kolom, dikelompokkan per musim.
import { Pressable, StyleSheet, View } from 'react-native';
import { SEASONS, getSeasonPalettes } from '../data/palettes.js';
import AppText from './AppText.jsx';
import DrapingPhoto from './DrapingPhoto.jsx';
import { colors } from './theme.js';

export default function PaletteGrid({ photo, value, onChoose }) {
  return SEASONS.map((season) => (
    <View key={season.id} style={styles.season}>
      <View>
        <AppText variant="heading">{season.label}</AppText>
        <AppText muted>{season.about}</AppText>
      </View>
      <View style={styles.grid}>
        {getSeasonPalettes(season.id).map((palette) => {
          const isActive = palette.id === value;
          return (
            <Pressable key={palette.id} accessibilityRole="radio" accessibilityState={{ checked: isActive }} accessibilityLabel={`${palette.label}, ${palette.about}`} onPress={() => onChoose(palette.id)} style={[styles.cell, isActive && styles.active]}>
              <DrapingPhoto fan={palette.fan} photo={photo} faceWidth="48%" style={styles.fan} />
              <AppText variant="label" style={styles.label}>{palette.label}{isActive && ' ✓'}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  ));
}

const styles = StyleSheet.create({
  season: { gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '48%', padding: 6, borderWidth: 3, borderColor: 'transparent', borderRadius: 24, backgroundColor: colors.surface },
  active: { borderColor: colors.primary },
  fan: { width: '100%', aspectRatio: 1.15, borderRadius: 16 },
  label: { paddingTop: 8, paddingBottom: 4, textAlign: 'center' },
});
