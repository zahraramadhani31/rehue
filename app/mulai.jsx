// Pembuka: tiga halaman pengenalan, lalu nama panggilan.
import { useState } from 'react';
import { Image, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import AppText from '../components/AppText.jsx';
import Button from '../components/Button.jsx';
import Credit from '../components/Credit.jsx';
import Page from '../components/Page.jsx';
import { colors, fonts } from '../components/theme.js';
import { useWardrobe } from '../context/WardrobeContext.jsx';

const SLIDES = [
  { title: 'Kenali warna terbaikmu', text: 'Bandingkan warna di sekitar selfie-mu, lalu pakai paletnya sebagai panduan memadukan baju.', image: require('../assets/images/onboarding1.png') },
  { title: 'Lemari yang rapi', text: 'Potret pakaianmu, catat kapan dipakai, dan lihat ide outfit dari isi lemarimu sendiri.', image: require('../assets/images/onboarding2.png') },
  { title: 'Beri kehidupan kedua', text: 'ReHue mengingatkan pakaian yang lama tidak dipakai, supaya bisa kamu pakai lagi atau donasikan.', image: require('../assets/images/onboarding3.png') },
];

export default function StartPage() {
  const router = useRouter();
  const { update, addSamples } = useWardrobe();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const slide = SLIDES[step];

  function finish(withSamples) {
    if (withSamples) addSamples();
    update({ name: name.trim(), isReady: true });
    router.replace('/');
  }

  return (
    <Page hasTabs={false} style={styles.page}>
      <View style={styles.brand}>
        <Image source={require('../assets/images/icon.png')} style={styles.logo} />
        <AppText variant="heading">ReHue</AppText>
      </View>

      {slide ? (
        <>
          <View style={styles.picture}><Image source={slide.image} accessibilityIgnoresInvertColors resizeMode="contain" style={styles.image} /></View>
          <View style={styles.text}>
            <AppText variant="title">{slide.title}</AppText>
            <AppText muted>{slide.text}</AppText>
          </View>
          <View style={styles.dots} accessibilityLabel={`Halaman ${step + 1} dari ${SLIDES.length}`}>
            {SLIDES.map((entry, index) => <View key={entry.title} style={[styles.dot, index === step && styles.dotActive]} />)}
          </View>
          <Button label="Lanjut" onPress={() => setStep(step + 1)} />
        </>
      ) : (
        <>
          <View style={styles.text}>
            <AppText variant="title">Mau dipanggil siapa?</AppText>
            <AppText muted>Boleh dikosongkan. Pakaian dan fotomu hanya disimpan di HP ini.</AppText>
          </View>
          <TextInput accessibilityLabel="Nama panggilan" placeholder="Nama panggilan" placeholderTextColor={colors.muted} value={name} onChangeText={setName} maxLength={30} style={styles.input} />
          <View style={styles.actions}>
            <Button label="Mulai isi lemariku" onPress={() => finish(false)} />
            <Button label="Coba dengan 8 pakaian contoh" kind="soft" onPress={() => finish(true)} />
          </View>
        </>
      )}
      <Credit />
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { gap: 22 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 32, height: 32 },
  picture: { flex: 1, minHeight: 280, borderRadius: 28, padding: 24, backgroundColor: colors.sage },
  image: { width: '100%', height: '100%' },
  text: { gap: 6 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { width: 28, backgroundColor: colors.primary },
  input: { height: 54, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, color: colors.text, fontFamily: fonts.regular, fontSize: 16 },
  actions: { gap: 10 },
});
