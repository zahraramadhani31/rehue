// Lemari: semua pakaian, dengan pencarian dan saringan jenis.
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppText from '../../components/AppText.jsx';
import Button from '../../components/Button.jsx';
import Chips from '../../components/Chips.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ItemPhoto from '../../components/ItemPhoto.jsx';
import { colors, fonts } from '../../components/theme.js';
import { useWardrobe } from '../../context/WardrobeContext.jsx';
import { CATEGORIES, getCategory, getColor } from '../../data/clothes.js';
import { getUsage, getUsageText } from '../../utils/wear.js';

const COLUMNS = 3;

export default function WardrobePage() {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const { data, today, addSamples } = useWardrobe();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);

  const all = data.items.filter((item) => item.status === 'active');
  const text = query.trim().toLowerCase();
  const items = all.filter((item) => (!category || item.category === category)
    && `${item.name} ${getColor(item.color).label} ${getCategory(item.category).label}`.toLowerCase().includes(text));
  const unused = all.filter((item) => getUsage(item, today) === 'donate').length;
  // Kotak kosong di baris terakhir menjaga lebar pakaian tetap sama.
  const blanks = Array.from({ length: (COLUMNS - (items.length % COLUMNS)) % COLUMNS }, (_, index) => ({ id: `blank-${index}`, isBlank: true }));

  function showAll() {
    setQuery('');
    setCategory(null);
  }

  return (
    <View style={[styles.page, { paddingTop: top + 20 }]}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="title">Lemari</AppText>
          <AppText muted accessibilityLiveRegion="polite">{items.length} pakaian</AppText>
        </View>
        <Button label="Tambah" icon="add" small onPress={() => router.push('/pakaian/tambah')} />
      </View>

      {all.length === 0 ? (
        <View style={styles.side}>
          <EmptyState title="Belum ada pakaian" text="Mulai dari yang paling sering kamu pakai. Potret di tempat terang dengan latar polos.">
            <Button label="Tambah pakaian" icon="add" onPress={() => router.push('/pakaian/tambah')} />
            <Button label="Coba dengan 8 pakaian contoh" kind="soft" onPress={addSamples} />
          </EmptyState>
        </View>
      ) : (
        <>
          <View style={styles.search}>
            <Ionicons name="search" size={20} color={colors.muted} />
            <TextInput accessibilityLabel="Cari pakaian" placeholder="Cari nama atau warna" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} returnKeyType="search" style={styles.input} />
            {query !== '' && (
              <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" hitSlop={12} onPress={() => setQuery('')}><Ionicons name="close-circle" size={22} color={colors.muted} /></Pressable>
            )}
          </View>
          <Chips scroll label="Saring jenis pakaian" options={[{ id: null, label: 'Semua' }, ...CATEGORIES]} value={category} onChange={setCategory} />
          <FlatList
            data={[...items, ...blanks]}
            numColumns={COLUMNS}
            keyExtractor={(item) => item.id}
            style={styles.flex}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={unused > 0 && text === '' && !category ? (
              <View style={styles.notice}>
                <AppText variant="label" style={styles.noticeText}>{unused} pakaian lebih dari 6 bulan tidak dipakai</AppText>
                <Button label="Tinjau" kind="alert" small onPress={() => router.push('/donasi')} />
              </View>
            ) : null}
            ListEmptyComponent={(
              <EmptyState title="Tidak ada yang cocok" text="Coba kata lain atau tampilkan semua pakaian.">
                <Button label="Tampilkan semua" onPress={showAll} />
              </EmptyState>
            )}
            renderItem={({ item }) => (item.isBlank ? <View style={styles.flex} /> : <Tile item={item} today={today} onPress={() => router.push(`/pakaian/${item.id}`)} />)}
          />
        </>
      )}
    </View>
  );
}

function Tile({ item, today, onPress }) {
  const usage = getUsage(item, today);
  const isAlert = usage === 'donate';
  const note = usage === 'ok' ? getCategory(item.category).label : getUsageText(item, today);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, ${note}`} onPress={onPress} style={({ pressed }) => [styles.flex, pressed && styles.pressed]}>
      <ItemPhoto item={item} tint={isAlert ? colors.alertSoft : colors.tile} style={styles.photo} />
      <AppText variant="label" numberOfLines={2} style={styles.name}>{item.name}</AppText>
      <AppText variant="small" muted style={isAlert && styles.alert}>{note}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, gap: 14, backgroundColor: colors.background },
  flex: { flex: 1 },
  side: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, marginHorizontal: 20, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface },
  input: { flex: 1, height: '100%', color: colors.text, fontFamily: fonts.regular, fontSize: 16 },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, gap: 18 },
  row: { gap: 12 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, paddingLeft: 16, borderRadius: 18, backgroundColor: colors.alertSoft },
  noticeText: { flex: 1, color: '#6E3125' },
  photo: { width: '100%', aspectRatio: 0.8 },
  name: { marginTop: 8 },
  alert: { color: colors.alert },
  pressed: { opacity: 0.75 },
});
