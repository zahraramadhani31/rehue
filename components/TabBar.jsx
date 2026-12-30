// Menu bawah dengan tulisan, supaya tidak perlu menebak arti ikonnya.
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppText from './AppText.jsx';
import { colors, fonts } from './theme.js';

const TABS = {
  index: { label: 'Beranda', Icon: Ionicons, name: 'home-outline' },
  lemari: { label: 'Lemari', Icon: MaterialCommunityIcons, name: 'hanger' },
  donasi: { label: 'Donasi', Icon: Ionicons, name: 'gift-outline' },
  profil: { label: 'Profil', Icon: Ionicons, name: 'person-outline' },
};

export default function TabBar({ state, navigation }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(bottom, 12) }]}>
      {state.routes.map((route, index) => {
        const { label, Icon, name } = TABS[route.name];
        const isActive = index === state.index;
        const color = isActive ? colors.primary : colors.muted;
        return (
          <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: isActive }} accessibilityLabel={label} onPress={() => navigation.navigate(route.name)} style={styles.tab}>
            <View style={[styles.icon, isActive && styles.iconActive]}><Icon name={name} size={22} color={color} /></View>
            <AppText style={[styles.label, { color }, isActive && styles.labelActive]}>{label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 8, backgroundColor: colors.surface },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  icon: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  iconActive: { backgroundColor: colors.tile },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  labelActive: { fontFamily: fonts.heavy },
});
