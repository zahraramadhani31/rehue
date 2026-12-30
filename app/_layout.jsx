import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import Toast from '../components/Toast.jsx';
import { colors } from '../components/theme.js';
import { WardrobeProvider, useWardrobe } from '../context/WardrobeContext.jsx';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <WardrobeProvider>
        <Screens />
      </WardrobeProvider>
    </SafeAreaProvider>
  );
}

function Screens() {
  const { data } = useWardrobe();
  const [hasFonts, fontError] = useFonts({ PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold });
  const isReady = data !== null && (hasFonts || fontError);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);
  if (!isReady) return null;

  return (
    <View style={styles.outside}>
      <View style={styles.app}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
        <Toast />
      </View>
    </View>
  );
}

// Di layar lebar, misalnya browser laptop, aplikasinya tetap selebar HP.
const styles = StyleSheet.create({
  outside: { flex: 1, alignItems: 'center', backgroundColor: colors.chip },
  app: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.background },
});
