import { StyleSheet, View } from 'react-native';

export default function PaletteStrip({ colors, height = 84 }) {
  return (
    <View style={[styles.strip, { height, borderRadius: Math.min(20, height / 3) }]}>
      {colors.map((color, index) => <View key={`${color}-${index}`} style={[styles.color, { backgroundColor: color }]} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', overflow: 'hidden' },
  color: { flex: 1 },
});
