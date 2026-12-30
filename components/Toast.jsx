import { StyleSheet, View } from 'react-native';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import AppText from './AppText.jsx';
import { colors } from './theme.js';

export default function Toast() {
  const { message } = useWardrobe();
  return (
    <View pointerEvents="none" accessibilityLiveRegion="polite" style={styles.layer}>
      {message !== '' && <View style={styles.toast}><AppText variant="label" style={styles.text}>{message}</AppText></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', right: 20, bottom: 110, left: 20, alignItems: 'center' },
  toast: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14, backgroundColor: colors.text },
  text: { color: '#FFFFFF', textAlign: 'center' },
});
