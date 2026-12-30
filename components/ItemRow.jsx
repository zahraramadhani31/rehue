// Satu pakaian dalam bentuk baris, dengan tombol di kanan.
import { StyleSheet, View } from 'react-native';
import AppText from './AppText.jsx';
import ItemPhoto from './ItemPhoto.jsx';
import { colors } from './theme.js';

export default function ItemRow({ item, note, isAlert = false, children }) {
  return (
    <View style={styles.row}>
      <ItemPhoto item={item} radius={16} tint={isAlert ? colors.alertSoft : colors.tile} style={styles.photo} />
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={2}>{item.name}</AppText>
        <AppText variant="small" muted style={isAlert && styles.alert}>{note}</AppText>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 22, backgroundColor: colors.surface },
  photo: { width: 68, height: 80 },
  text: { flex: 1, gap: 2 },
  alert: { color: colors.alert },
});
