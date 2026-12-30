import { Alert, Platform } from 'react-native';

// Meminta kepastian sebelum tindakan yang tidak bisa dibatalkan.
export function confirm({ title, text, action, onConfirm }) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${text}`)) onConfirm();
    return;
  }
  Alert.alert(title, text, [
    { text: 'Batal', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}
