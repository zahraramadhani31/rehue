// Satu pakaian: catat pemakaian, ubah, donasikan, atau hapus.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppText from '../../components/AppText.jsx';
import BackButton from '../../components/BackButton.jsx';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ItemForm from '../../components/ItemForm.jsx';
import ItemPhoto from '../../components/ItemPhoto.jsx';
import Page from '../../components/Page.jsx';
import { colors } from '../../components/theme.js';
import { useWardrobe } from '../../context/WardrobeContext.jsx';
import { getCategory, getColor } from '../../data/clothes.js';
import { deletePhoto } from '../../services/photos.js';
import { confirm } from '../../utils/confirm.js';
import { formatDay } from '../../utils/dates.js';
import { getUsage, getUsageText, isWornOn } from '../../utils/wear.js';

const HISTORY_COUNT = 5;

export default function ItemPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { data, today, wear, unwear, setStatus, editItem, removeItem, notify } = useWardrobe();
  const [isEditing, setIsEditing] = useState(false);
  const item = data.items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <Page hasTabs={false}>
        <BackButton />
        <EmptyState title="Pakaian tidak ditemukan" text="Mungkin sudah dihapus dari lemari." />
      </Page>
    );
  }

  function saveChanges(values) {
    if (values.photo !== item.photo) deletePhoto(item.photo);
    editItem(id, values);
    setIsEditing(false);
    notify('Perubahan tersimpan');
  }

  if (isEditing) {
    return (
      <Page hasTabs={false}>
        <View>
          <Button label="Batal" icon="chevron-back" kind="plain" small style={styles.cancel} onPress={() => setIsEditing(false)} />
          <AppText variant="title">Ubah pakaian</AppText>
        </View>
        <ItemForm item={item} submitLabel="Simpan perubahan" onSubmit={saveChanges} />
      </Page>
    );
  }

  const isWorn = isWornOn(item, today);
  const usage = getUsage(item, today);
  const history = [...item.wornDates].reverse();

  function putInBox() {
    setStatus([id], 'donate');
    notify(`${item.name} masuk ke kotak donasi`);
    router.dismissTo('/donasi');
  }

  function askRemove() {
    confirm({
      title: `Hapus ${item.name}?`,
      text: 'Foto dan catatan pemakaiannya ikut dihapus. Tindakan ini tidak bisa dibatalkan.',
      action: 'Hapus',
      onConfirm: () => { router.dismissTo('/lemari'); removeItem(item); },
    });
  }

  return (
    <Page hasTabs={false}>
      <BackButton />
      <ItemPhoto item={item} radius={28} tint={usage === 'donate' ? colors.alertSoft : colors.tile} style={styles.photo} />
      <View>
        <AppText variant="title">{item.name}</AppText>
        <View style={styles.meta}>
          <View style={[styles.dot, { backgroundColor: getColor(item.color).hex }]} />
          <AppText muted>{getCategory(item.category).label}, {getColor(item.color).label.toLowerCase()}, bahan {item.fabric}{item.isSpecial && ', acara khusus'}</AppText>
        </View>
      </View>

      <View style={[styles.usage, usage === 'donate' && styles.usageAlert]}>
        <AppText variant="heading">{getUsageText(item, today)}</AppText>
        <AppText muted>
          {item.wornDates.length > 0 ? `${item.wornDates.length} kali dicatat dipakai.` : 'Belum ada catatan pemakaian.'}
          {usage === 'donate' && ' Masih mau disimpan?'}
        </AppText>
      </View>

      {item.status === 'active' && (
        <View style={styles.actions}>
          <Button label={isWorn ? 'Batal, tidak jadi dipakai' : 'Pakai hari ini'} icon={isWorn ? undefined : 'checkmark'} kind={isWorn ? 'soft' : 'primary'} onPress={() => (isWorn ? unwear([id]) : wear([id]))} />
          <Button label="Masukkan ke kotak donasi" icon="gift-outline" kind={usage === 'donate' ? 'alert' : 'soft'} onPress={putInBox} />
        </View>
      )}

      {history.length > 0 && (
        <View style={styles.history}>
          <AppText variant="heading">Catatan pemakaian</AppText>
          {history.slice(0, HISTORY_COUNT).map((day) => <AppText key={day}>{formatDay(day)}</AppText>)}
          {history.length > HISTORY_COUNT && <AppText muted>dan {history.length - HISTORY_COUNT} hari lainnya</AppText>}
        </View>
      )}

      <View style={styles.more}>
        <Button label="Ubah" icon="create-outline" kind="plain" small onPress={() => setIsEditing(true)} />
        <Button label="Hapus" icon="trash-outline" kind="danger" small onPress={askRemove} />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  cancel: { alignSelf: 'flex-start', marginLeft: -10, paddingHorizontal: 10 },
  photo: { width: 240, height: 300, alignSelf: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 16, height: 16, borderWidth: 1, borderColor: '#00000026', borderRadius: 8 },
  usage: { gap: 2, padding: 18, borderRadius: 20, backgroundColor: colors.surface },
  usageAlert: { backgroundColor: colors.alertSoft },
  actions: { gap: 10 },
  history: { gap: 6 },
  more: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
});
