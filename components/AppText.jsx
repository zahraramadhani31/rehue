// Semua teks memakai komponen ini, supaya font dan ukurannya seragam.
import { StyleSheet, Text } from 'react-native';
import { colors, fonts } from './theme.js';

export default function AppText({ variant = 'body', muted = false, style, ...props }) {
  const isHeading = variant === 'title' || variant === 'heading';
  return <Text accessibilityRole={isHeading ? 'header' : undefined} style={[styles[variant], muted && styles.muted, style]} {...props} />;
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.heavy, fontSize: 28, lineHeight: 36, letterSpacing: -0.5, color: colors.text },
  heading: { fontFamily: fonts.heavy, fontSize: 18, lineHeight: 26, letterSpacing: -0.2, color: colors.text },
  label: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 19, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.text },
  muted: { color: colors.muted },
});
