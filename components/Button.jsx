import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText.jsx';
import { colors } from './theme.js';

const KINDS = {
  primary: { background: colors.primary, text: '#FFFFFF' },
  soft: { background: colors.chip, text: colors.text },
  alert: { background: colors.alert, text: '#FFFFFF' },
  plain: { background: 'transparent', text: colors.primary },
  danger: { background: 'transparent', text: colors.alert },
};

export default function Button({ label, icon, kind = 'primary', small = false, disabled = false, onPress, style }) {
  const { background, text } = KINDS[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, small && styles.small, { backgroundColor: background, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}
    >
      {icon && <Ionicons name={icon} size={20} color={text} />}
      <AppText variant="label" style={{ color: text }}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 50, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  small: { minHeight: 44, paddingHorizontal: 16, borderRadius: 14 },
});
