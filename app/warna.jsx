// Color analysis: selfie, kuis singkat, tiga kali membandingkan, lalu hasilnya.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppText from '../components/AppText.jsx';
import Button from '../components/Button.jsx';
import Chips from '../components/Chips.jsx';
import DrapingPhoto from '../components/DrapingPhoto.jsx';
import Page from '../components/Page.jsx';
import PaletteGrid from '../components/PaletteGrid.jsx';
import PaletteStrip from '../components/PaletteStrip.jsx';
import { colors } from '../components/theme.js';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import { getPalette } from '../data/palettes.js';
import { choosePhoto, deleteTemporary } from '../services/photos.js';
import { QUESTIONS, ROUND_COUNT, getResult, getRoundOptions } from '../utils/draping.js';

const TIPS = ['Berdiri dekat jendela di siang hari, tanpa lampu kuning.', 'Tanpa filter, dan sebisa mungkin tanpa makeup.', 'Kalau berhijab, pakai warna putih atau netral.', 'Potong fotonya sampai wajah memenuhi kotak.'];
const LETTERS = ['A', 'B', 'C'];

export default function ColorPage() {
  const router = useRouter();
  const { mode } = useLocalSearchParams();
  const { data, update, notify } = useWardrobe();
  const [step, setStep] = useState(mode === 'semua' ? 'all' : 'photo'); // photo, quiz, compare, result, all
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({});
  const [choices, setChoices] = useState([]);

  const { palette, isAligned } = getResult(choices, answers);
  const isQuizDone = QUESTIONS.every(({ id }) => answers[id]);

  async function pick(source) {
    setError('');
    try {
      const result = await choosePhoto(source, { isSelfie: true });
      if (result === 'denied') setError('Kameranya belum diizinkan. Izinkan lewat Pengaturan HP, atau pilih dari galeri.');
      else if (result) setPhoto(result);
    } catch {
      setError('Fotonya tidak bisa dibuka. Coba foto lain.');
    }
  }

  function leave() {
    deleteTemporary(photo);
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function save(id) {
    update({ palette: id });
    notify(`Paletmu sekarang ${getPalette(id).label}`);
    leave();
  }

  function choose(id) {
    const next = [...choices, id];
    setChoices(next);
    if (next.length === ROUND_COUNT) setStep('result');
  }

  function goBack() {
    if (step === 'quiz') setStep('photo');
    else if (step === 'compare') {
      if (choices.length === 0) setStep('quiz');
      else setChoices(choices.slice(0, -1));
    } else if (step === 'result') {
      setChoices(choices.slice(0, -1));
      setStep('compare');
    } else if (step === 'all' && palette) setStep('result');
    else leave();
  }

  return (
    <Page key={`${step}-${choices.length}`} hasTabs={false}>
      <Button label={step === 'photo' ? 'Tutup' : 'Kembali'} icon={step === 'photo' ? 'close' : 'chevron-back'} kind="plain" small style={styles.back} onPress={goBack} />

      {step === 'photo' && (
        <>
          <View style={styles.text}>
            <AppText variant="title">Cari warna terbaikmu</AppText>
            <AppText muted>Selfie-mu akan dikelilingi warna yang berbeda-beda. Kamu tinggal pilih yang bikin wajah terlihat paling segar.</AppText>
          </View>
          <DrapingPhoto fan={getPalette('warm-spring').fan} photo={photo} style={styles.preview} />
          {!photo && <View style={styles.tips}>{TIPS.map((tip) => <AppText key={tip}>•  {tip}</AppText>)}</View>}
          {error !== '' && <AppText variant="label" accessibilityLiveRegion="assertive" style={styles.error}>{error}</AppText>}
          <View style={styles.actions}>
            {photo && <Button label="Lanjut" onPress={() => setStep('quiz')} />}
            <View style={styles.row}>
              <Button label={photo ? 'Ulang' : 'Ambil selfie'} icon="camera-outline" kind={photo ? 'soft' : 'primary'} style={styles.flex} onPress={() => pick('camera')} />
              <Button label="Galeri" icon="image-outline" kind="soft" style={styles.flex} onPress={() => pick('library')} />
            </View>
          </View>
          <AppText variant="small" muted>Fotonya hanya dipakai di HP ini, tidak dikirim ke mana pun, dan tidak disimpan ReHue setelah kamu selesai.</AppText>
        </>
      )}

      {step === 'quiz' && (
        <>
          <AppText variant="title">Tiga pertanyaan dulu</AppText>
          {QUESTIONS.map((question) => (
            <View key={question.id} style={styles.question}>
              <AppText variant="heading">{question.text}</AppText>
              <Chips label={question.text} options={question.options} value={answers[question.id]} onChange={(answer) => setAnswers({ ...answers, [question.id]: answer })} />
            </View>
          ))}
          <Button label="Mulai membandingkan" disabled={!isQuizDone} onPress={() => setStep('compare')} />
        </>
      )}

      {step === 'compare' && (
        <>
          <View style={styles.text}>
            <AppText muted>Perbandingan {choices.length + 1} dari {ROUND_COUNT}</AppText>
            <AppText variant="title">Mana yang bikin wajahmu lebih segar?</AppText>
            <AppText muted>Lihat wajahnya, bukan warnanya. Cari yang bikin kulit rata dan mata lebih hidup.</AppText>
          </View>
          {getRoundOptions(choices).map((option, index) => (
            <Pressable key={option.id} accessibilityRole="button" accessibilityLabel={`Pilihan ${LETTERS[index]}`} onPress={() => choose(option.id)} style={({ pressed }) => pressed && styles.pressed}>
              <DrapingPhoto fan={option.fan} photo={photo} style={styles.option} />
              <View style={styles.letter}><AppText variant="label">Pilih {LETTERS[index]}</AppText></View>
            </Pressable>
          ))}
        </>
      )}

      {step === 'result' && (
        <>
          <View style={styles.text}>
            <AppText muted>Palet yang kamu pilih</AppText>
            <AppText variant="title">{palette.label}</AppText>
            <AppText muted>{palette.about}.</AppText>
          </View>
          <DrapingPhoto fan={palette.fan} photo={photo} style={styles.preview} />
          <PaletteStrip colors={palette.clothes} height={56} />
          <View style={styles.note}>
            <AppText>
              {isAligned === true && 'Jawaban kuismu juga mengarah ke nuansa yang sama.'}
              {isAligned === false && 'Jawaban kuismu mengarah ke nuansa sebaliknya. Coba bandingkan lagi di cahaya lain, atau lihat semua palet.'}
              {isAligned === null && 'Jawaban kuismu seimbang antara hangat dan sejuk, jadi hasilnya dari perbandinganmu.'}
            </AppText>
            <AppText variant="small" muted>Ini panduan gaya, bukan ukuran ilmiah. Kamu tetap boleh pakai warna apa saja.</AppText>
          </View>
          <View style={styles.actions}>
            <Button label="Pakai palet ini" icon="checkmark" onPress={() => save(palette.id)} />
            <Button label="Bandingkan dengan 12 palet" kind="soft" onPress={() => setStep('all')} />
          </View>
        </>
      )}

      {step === 'all' && (
        <>
          <View style={styles.text}>
            <AppText variant="title">Semua palet</AppText>
            <AppText muted>Tekan satu untuk memakainya.</AppText>
          </View>
          {!photo && <Button label="Coba dengan selfie" icon="camera-outline" onPress={() => setStep('photo')} />}
          <PaletteGrid photo={photo} value={palette?.id ?? data.palette} onChoose={save} />
        </>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  back: { alignSelf: 'flex-start', marginLeft: -10, marginBottom: -16, paddingHorizontal: 10 },
  text: { gap: 6 },
  preview: { width: '100%', aspectRatio: 1.1, borderRadius: 28 },
  option: { width: '100%', aspectRatio: 1.35, borderRadius: 26 },
  letter: { position: 'absolute', right: 12, bottom: 12, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.surface },
  pressed: { opacity: 0.8 },
  tips: { gap: 6 },
  question: { gap: 12 },
  actions: { gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  note: { gap: 8, padding: 18, borderRadius: 20, backgroundColor: colors.surface },
  error: { color: colors.alert },
});
