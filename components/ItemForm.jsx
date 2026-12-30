// Formulir pakaian, dipakai untuk menambah dan mengubah.
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, COLORS, FABRICS, LAST_WORN_OPTIONS, NAME_MAX, getColor } from '../data/clothes.js';
import { getPhotoColor } from '../services/photoColor.js';
import { choosePhoto, getPhotoSource, savePhoto } from '../services/photos.js';
import AppText from './AppText.jsx';
import Button from './Button.jsx';
import Chips from './Chips.jsx';
import { colors, fonts } from './theme.js';

export default function ItemForm({ item, submitLabel, onSubmit }) {
  const [photoUri, setPhotoUri] = useState(null); // foto baru yang belum disimpan
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState(item?.category ?? null);
  const [color, setColor] = useState(item?.color ?? null);
  const [isGuessed, setIsGuessed] = useState(false); // warnanya ditebak dari foto
  const [fabric, setFabric] = useState(item?.fabric ?? 'sedang');
  const [lastWorn, setLastWorn] = useState('recent');
  const [isSpecial, setIsSpecial] = useState(item?.isSpecial ?? false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const source = photoUri ? { uri: photoUri } : getPhotoSource(item?.photo);
  const isSample = !photoUri && Boolean(item?.photo?.sample);

  async function pick(from) {
    setError('');
    try {
      const result = await choosePhoto(from);
      if (result === 'denied') setError('Kameranya belum diizinkan. Izinkan lewat Pengaturan HP, atau pilih dari galeri.');
      else if (result) {
        setPhotoUri(result);
        // Kalau warnanya gagal dibaca, pengguna tetap bisa memilih sendiri.
        const guess = await getPhotoColor(result).catch(() => null);
        if (guess) {
          setColor(guess);
          setIsGuessed(true);
        }
      }
    } catch {
      setError('Fotonya tidak bisa dibuka. Coba foto lain.');
    }
  }

  async function submit() {
    if (!source) return setError('Tambahkan fotonya dulu.');
    if (!name.trim()) return setError('Beri nama pakaiannya dulu.');
    if (!category) return setError('Pilih jenis pakaiannya dulu.');
    if (!color) return setError('Pilih warna utamanya dulu.');
    setError('');
    setIsSaving(true);
    try {
      const photo = photoUri ? await savePhoto(photoUri) : item.photo;
      const days = LAST_WORN_OPTIONS.find((option) => option.id === lastWorn).days;
      onSubmit({ photo, name: name.trim(), category, color, fabric, isSpecial, ...(!item && { lastWornDays: days }) });
    } catch {
      setIsSaving(false);
      setError('Fotonya gagal disimpan. Cek ruang penyimpanan HP-mu, lalu coba lagi.');
    }
    return undefined;
  }

  return (
    <>
      <View style={styles.section}>
        {source ? <Image source={source} accessibilityLabel="Foto pakaian" resizeMode={isSample ? 'contain' : 'cover'} style={styles.photo} /> : (
          <View style={[styles.photo, styles.noPhoto]}>
            <Ionicons name="shirt-outline" size={44} color={colors.muted} />
            <AppText variant="small" muted style={styles.center}>Potret di tempat terang dengan latar polos.</AppText>
          </View>
        )}
        <View style={styles.photoButtons}>
          <Button label="Kamera" icon="camera-outline" kind="soft" small style={styles.flex} onPress={() => pick('camera')} />
          <Button label="Galeri" icon="image-outline" kind="soft" small style={styles.flex} onPress={() => pick('library')} />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">Nama</AppText>
        <TextInput accessibilityLabel="Nama pakaian" placeholder="Misalnya Kemeja linen biru" placeholderTextColor={colors.muted} value={name} onChangeText={setName} maxLength={NAME_MAX} style={styles.input} />
      </View>

      <View style={styles.section}>
        <AppText variant="heading">Jenis</AppText>
        <Chips label="Jenis pakaian" options={CATEGORIES} value={category} onChange={setCategory} />
      </View>

      <View style={styles.section}>
        <View>
          <AppText variant="heading">Warna utama{color && `: ${getColor(color).label}`}</AppText>
          {isGuessed && <AppText muted>Ditebak dari foto. Ganti kalau kurang pas.</AppText>}
        </View>
        <View style={styles.colors}>
          {COLORS.map((entry) => (
            <Pressable key={entry.id} accessibilityRole="radio" accessibilityState={{ checked: entry.id === color }} accessibilityLabel={entry.label} onPress={() => { setColor(entry.id); setIsGuessed(false); }} style={[styles.color, entry.id === color && styles.colorActive]}>
              <View style={[styles.dot, { backgroundColor: entry.hex }]} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">Bahan</AppText>
        <Chips label="Bahan" options={FABRICS} value={fabric} onChange={setFabric} />
      </View>

      {!item && (
        <View style={styles.section}>
          <View>
            <AppText variant="heading">Terakhir dipakai</AppText>
            <AppText muted>Perkiraan saja. Setelah ini dihitung dari catatanmu.</AppText>
          </View>
          <Chips label="Terakhir dipakai" options={LAST_WORN_OPTIONS} value={lastWorn} onChange={setLastWorn} />
        </View>
      )}

      <View style={styles.special}>
        <View style={styles.flex}>
          <AppText variant="label">Untuk acara khusus</AppText>
          <AppText variant="small" muted>Misalnya kebaya atau jas. Tidak akan disarankan untuk didonasikan.</AppText>
        </View>
        <Switch accessibilityLabel="Untuk acara khusus" value={isSpecial} onValueChange={setIsSpecial} trackColor={{ false: colors.border, true: colors.primary }} thumbColor="#FFFFFF" />
      </View>

      {error !== '' && <View accessibilityLiveRegion="assertive" style={styles.error}><AppText variant="label" style={styles.errorText}>{error}</AppText></View>}
      <Button label={isSaving ? 'Menyimpan…' : submitLabel} disabled={isSaving} onPress={submit} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  section: { gap: 12 },
  photo: { width: 208, height: 260, alignSelf: 'center', borderRadius: 24, backgroundColor: colors.tile },
  noPhoto: { alignItems: 'center', justifyContent: 'center', gap: 10, padding: 20 },
  photoButtons: { flexDirection: 'row', gap: 10 },
  input: { height: 52, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, color: colors.text, fontFamily: fonts.regular, fontSize: 16 },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginLeft: -4 },
  color: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent', borderRadius: 24 },
  colorActive: { borderColor: colors.primary },
  dot: { width: 34, height: 34, borderWidth: 1, borderColor: '#00000026', borderRadius: 17 },
  special: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 20, backgroundColor: colors.surface },
  error: { padding: 14, borderRadius: 14, backgroundColor: colors.alertSoft },
  errorText: { color: colors.alert },
});
