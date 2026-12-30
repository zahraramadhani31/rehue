// Foto pakaian. Gambar contoh tidak punya latar, jadi ditampilkan utuh. Foto dari HP memenuhi kotaknya.
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getPhotoSource } from '../services/photos.js';
import { colors } from './theme.js';

export default function ItemPhoto({ item, style, radius = 20, tint = colors.tile }) {
  const [hasFailed, setHasFailed] = useState(false);
  const source = getPhotoSource(item.photo);
  const isSample = Boolean(item.photo?.sample);
  return (
    <View style={[styles.box, { borderRadius: radius, backgroundColor: tint }, isSample && styles.padded, style]}>
      {source && !hasFailed
        ? <Image source={source} accessibilityIgnoresInvertColors onError={() => setHasFailed(true)} resizeMode={isSample ? 'contain' : 'cover'} style={styles.image} />
        : <MaterialCommunityIcons name="hanger" size={30} color={colors.muted} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  padded: { padding: 10 },
  image: { width: '100%', height: '100%' },
});
