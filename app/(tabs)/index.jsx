// Beranda: ide outfit dari isi lemari, warna palet, dan pakaian yang perlu ditinjau.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import AppText from '../../components/AppText.jsx';
import Button from '../../components/Button.jsx';
import Chips from '../../components/Chips.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ItemPhoto from '../../components/ItemPhoto.jsx';
import ItemRow from '../../components/ItemRow.jsx';
import Page from '../../components/Page.jsx';
import PaletteStrip from '../../components/PaletteStrip.jsx';
import WeatherPill from '../../components/WeatherPill.jsx';
import { colors } from '../../components/theme.js';
import { useWardrobe } from '../../context/WardrobeContext.jsx';
import { getPalette } from '../../data/palettes.js';
import { useWeather } from '../../hooks/useWeather.js';
import { formatDay, getGreeting } from '../../utils/dates.js';
import { getOutfitReason, getOutfits } from '../../utils/outfit.js';
import { getUnusedDays, getUsage, getUsageText, isWornOn, removeWear } from '../../utils/wear.js';

const COLOR_KINDS = [{ id: 'clothes', label: 'Pakaian' }, { id: 'lips', label: 'Lipstik' }, { id: 'nails', label: 'Kuteks' }];

export default function HomePage() {
  const router = useRouter();
  const { data, today, addSamples } = useWardrobe();
  const [colorKind, setColorKind] = useState('clothes');
  const forecast = useWeather(data.city, today);
  const { weather } = forecast;
  const palette = getPalette(data.palette);
  const items = data.items.filter((item) => item.status === 'active');
  const review = items.filter((item) => getUsage(item, today) === 'donate').sort((a, b) => getUnusedDays(b, today) - getUnusedDays(a, today))[0];

  return (
    <Page>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="title" style={styles.greeting}>{getGreeting(new Date().getHours())}{data.name && `, ${data.name}`}</AppText>
          <AppText muted>{formatDay(today)}</AppText>
        </View>
        <WeatherPill city={data.city} forecast={forecast} />
      </View>

      {items.length === 0 ? (
        <EmptyState title="Lemarimu masih kosong" text="Tambahkan minimal satu atasan dan satu bawahan, lalu ide outfit-nya muncul di sini.">
          <Button label="Tambah pakaian" icon="add" onPress={() => router.push('/pakaian/tambah')} />
          <Button label="Coba dengan 8 pakaian contoh" kind="soft" onPress={addSamples} />
        </EmptyState>
      ) : <OutfitCard items={items} palette={palette} weather={weather} />}

      <View style={styles.section}>
        <AppText variant="heading">{palette ? `Warna ${palette.label}` : 'Warna terbaikmu'}</AppText>
        {palette ? (
          <>
            <PaletteStrip colors={palette[colorKind]} />
            <Chips label="Jenis warna" options={COLOR_KINDS} value={colorKind} onChange={setColorKind} />
          </>
        ) : (
          <View style={styles.choose}>
            <AppText muted style={styles.flex}>Coba warna di sekitar selfie-mu, supaya ide outfit-nya mengikuti palet yang cocok.</AppText>
            <Button label="Cari palet" icon="color-palette-outline" small onPress={() => router.push('/warna')} />
          </View>
        )}
      </View>

      {review && (
        <ItemRow item={review} note={getUsageText(review, today)} isAlert>
          <Button label="Tinjau" small onPress={() => router.push(`/pakaian/${review.id}`)} />
        </ItemRow>
      )}
    </Page>
  );
}

function OutfitCard({ items, palette, weather }) {
  const router = useRouter();
  const { today, wear, unwear, notify } = useWardrobe();
  const [index, setIndex] = useState(0);
  // Catatan hari ini diabaikan, supaya outfit-nya tidak berganti begitu tombol "Pakai hari ini" ditekan.
  const outfits = getOutfits(items.map((item) => removeWear(item, today)), palette, today, weather);
  const outfit = outfits[index] ?? outfits[0];

  if (!outfit) {
    return (
      <EmptyState title="Belum bisa menyusun outfit" text="Butuh minimal satu atasan dan satu bawahan, atau satu terusan, yang bukan untuk acara khusus.">
        <Button label="Tambah pakaian" icon="add" onPress={() => router.push('/pakaian/tambah')} />
      </EmptyState>
    );
  }

  const pieces = [...outfit.items, ...outfit.extras];
  const ids = pieces.map((item) => item.id);
  const isWorn = items.filter((item) => ids.includes(item.id)).every((item) => isWornOn(item, today));

  function toggleWear() {
    if (isWorn) unwear(ids);
    else wear(ids);
    notify(isWorn ? 'Catatan hari ini dibatalkan' : 'Dicatat dipakai hari ini');
  }

  return (
    <View style={styles.outfit}>
      <View>
        <AppText variant="heading">Outfit untukmu</AppText>
        <AppText variant="small">{getOutfitReason(outfit, palette, weather)}</AppText>
      </View>
      <View style={styles.outfitBody}>
        <View style={styles.pieces}>
          {outfit.items.map((item) => <ItemPhoto key={item.id} item={item} tint="transparent" style={styles.piece} />)}
        </View>
        <View style={styles.choices}>
          {outfits.map((choice, position) => {
            const isActive = choice === outfit;
            return (
              <Pressable
                key={choice.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={`Outfit ${position + 1}: ${choice.items.map((item) => item.name).join(' dan ')}`}
                onPress={() => setIndex(position)}
                style={[styles.choice, isActive && styles.choiceActive]}
              >
                {choice.items.map((item) => <ItemPhoto key={item.id} item={item} radius={8} tint="transparent" style={styles.choicePhoto} />)}
              </Pressable>
            );
          })}
        </View>
      </View>
      {outfit.extras.length > 0 && (
        <View style={styles.extras}>
          {outfit.extras.map((item) => <ItemPhoto key={item.id} item={item} radius={14} tint={colors.background} style={styles.extra} />)}
        </View>
      )}
      <AppText variant="label">{pieces.map((item) => item.name).join(' + ')}</AppText>
      <Button label={isWorn ? 'Batal, tidak jadi dipakai' : 'Pakai hari ini'} icon={isWorn ? undefined : 'checkmark'} kind={isWorn ? 'soft' : 'primary'} onPress={toggleWear} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 24, lineHeight: 31 },
  section: { gap: 12 },
  choose: { gap: 12, padding: 18, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'flex-start' },
  outfit: { gap: 14, padding: 18, borderRadius: 28, backgroundColor: colors.sage },
  outfitBody: { flexDirection: 'row', gap: 12 },
  pieces: { flex: 1, height: 320, gap: 4 },
  piece: { flex: 1, padding: 0 },
  extras: { flexDirection: 'row', gap: 10 },
  extra: { width: 64, height: 72 },
  choices: { gap: 10, justifyContent: 'center' },
  choice: { width: 76, height: 100, padding: 5, borderRadius: 18, borderWidth: 3, borderColor: 'transparent', backgroundColor: colors.background },
  choiceActive: { borderColor: colors.primary },
  choicePhoto: { flex: 1, padding: 1 },
});
