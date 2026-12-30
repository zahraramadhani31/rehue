import { StyleSheet, View } from 'react-native';
import AppText from './AppText.jsx';
import { colors } from './theme.js';

export default function EmptyState({ title, text, children }) {
  return (
    <View style={styles.box}>
      <AppText variant="heading">{title}</AppText>
      <AppText muted>{text}</AppText>
      {children && <View style={styles.actions}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 22, gap: 6, borderRadius: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  actions: { marginTop: 14, gap: 8 },
});
