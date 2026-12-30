// Kerangka halaman yang bisa digulir, dengan jarak aman dari kamera depan dan bilah status.
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from './theme.js';

export default function Page({ children, style, hasTabs = true }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.content, { paddingTop: top + 20, paddingBottom: hasTabs ? 28 : bottom + 28 }, style]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, gap: 24, flexGrow: 1 },
});
