// Donasi: pakaian yang perlu ditinjau, kotak donasi, dan catatan yang sudah didonasikan.
import { Image, Pressable, Share, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AppText from '../../components/AppText.jsx';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ItemRow from '../../components/ItemRow.jsx';
import Page from '../../components/Page.jsx';
import { colors } from '../../components/theme.js';
import { useWardrobe } from '../../context/WardrobeContext.jsx';
import { getCategory, getColor } from '../../data/clothes.js';
import { formatDay } from '../../utils/dates.js';
import { openLink } from '../../utils/links.js';
import { getUsage, getUsageText } from '../../utils/wear.js';

const PARTNERS = [
  { name: 'Setali Indonesia', about: 'Menerima pakaian layak pakai dan mengolah limbah fashion', account: 'setali.indonesia', image: require('../../assets/images/ellipse1.png') },
  { name: 'Tukar Baju', about: 'Acara tukar pakaian dari Zero Waste Indonesia', account: 'tukarbaju_', image: require('../../assets/images/ellipse2.png') },
  { name: 'Give2Pick', about: 'Jasa jemput barang bekas layak pakai', account: 'give2indonesia', image: require('../../assets/images/ellipse3.png') },
];

export default function DonatePage() {
  const router = useRouter();
  const { data, today, setStatus, notify } = useWardrobe();
  const review = data.items.filter((item) => item.status === 'active' && getUsage(item, today) === 'donate');
  const box = data.items.filter((item) => item.status === 'donate');
  const donated = data.items.filter((item) => item.status === 'donated').sort((a, b) => b.donatedAt.localeCompare(a.donatedAt));

  // Daftar untuk dikirim lewat WhatsApp atau DM, supaya penerima tahu isinya.
  async function shareList() {
    const lines = box.map((item, index) => `${index + 1}. ${item.name} (${getCategory(item.category).label}, ${getColor(item.color).label.toLowerCase()})`);
    try {
      await Share.share({ message: `Halo, aku mau mendonasikan ${box.length} pakaian:\n${lines.join('\n')}` });
    } catch {
      notify('Daftarnya tidak bisa dibagikan dari sini.');
    }
  }

  async function openAccount(account) {
    if (!(await openLink(`https://www.instagram.com/${account}/`))) notify('Instagram tidak bisa dibuka.');
  }

  function finish() {
    setStatus(box.map((item) => item.id), 'donated');
    notify(`${box.length} pakaian dicatat sudah didonasikan`);
  }

  return (
    <Page>
      <View>
        <AppText variant="title">Donasi</AppText>
        <AppText muted>{donated.length > 0 ? `${donated.length} pakaian sudah kamu donasikan.` : 'Beri kehidupan kedua untuk pakaianmu.'}</AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">Kotak donasi</AppText>
        {box.length === 0 ? (
          <EmptyState title="Kotaknya masih kosong" text="Buka satu pakaian di Lemari, lalu pilih “Masukkan ke kotak donasi”." />
        ) : (
          <>
            {box.map((item) => (
              <ItemRow key={item.id} item={item} note="Siap didonasikan">
                <Button label="Simpan lagi" kind="soft" small onPress={() => setStatus([item.id], 'active')} />
              </ItemRow>
            ))}
            <Button label="Bagikan daftarnya" icon="share-social-outline" kind="soft" onPress={shareList} />
            <Button label={`Tandai ${box.length} pakaian sudah didonasikan`} onPress={finish} />
          </>
        )}
      </View>

      {review.length > 0 && (
        <View style={styles.section}>
          <View>
            <AppText variant="heading">Masih mau disimpan?</AppText>
            <AppText muted>Sudah lebih dari 6 bulan tidak dipakai.</AppText>
          </View>
          {review.map((item) => (
            <ItemRow key={item.id} item={item} note={getUsageText(item, today)} isAlert>
              <Button label="Tinjau" kind="soft" small onPress={() => router.push(`/pakaian/${item.id}`)} />
            </ItemRow>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <View>
          <AppText variant="heading">Yang menginspirasi ReHue</AppText>
          <AppText muted>ReHue lahir karena terinspirasi gerakan mereka memberi kehidupan kedua untuk pakaian. Kenalan dan dukung mereka lewat Instagram.</AppText>
        </View>
        <View style={styles.partners}>
          {PARTNERS.map((partner, index) => (
            <Pressable key={partner.name} accessibilityRole="link" accessibilityLabel={`Buka Instagram ${partner.name}`} onPress={() => openAccount(partner.account)} style={[styles.partner, index > 0 && styles.line]}>
              <Image source={partner.image} style={styles.logo} />
              <View style={styles.flex}>
                <AppText variant="label">{partner.name}</AppText>
                <AppText variant="small" muted>{partner.about}</AppText>
              </View>
              <Ionicons name="logo-instagram" size={22} color={colors.primary} />
            </Pressable>
          ))}
        </View>
        <AppText variant="small" muted>Catatan: ini bentuk apresiasi, bukan kerja sama resmi. Mau donasi? Tanyakan dulu ke mereka apakah sedang dibuka.</AppText>
      </View>

      {donated.length > 0 && (
        <View style={styles.section}>
          <AppText variant="heading">Sudah didonasikan</AppText>
          {donated.map((item) => <ItemRow key={item.id} item={item} note={formatDay(item.donatedAt)} />)}
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 12 },
  partners: { paddingHorizontal: 16, borderRadius: 22, backgroundColor: colors.surface },
  partner: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  line: { borderTopWidth: 1, borderTopColor: colors.chip },
  logo: { width: 48, height: 48 },
});
