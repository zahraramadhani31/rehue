// Selfie di tengah kipas warna, seperti filter color analysis. Tanpa foto, yang tampil hanya kipasnya.
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const RADIUS = 160; // cukup jauh supaya kipasnya memenuhi kotak
const toPoint = (angle) => `${50 + RADIUS * Math.cos(angle)} ${50 + RADIUS * Math.sin(angle)}`;

export default function DrapingPhoto({ fan, photo, style, faceWidth = '40%' }) {
  const slice = (Math.PI * 2) / fan.length;
  return (
    <View style={[styles.box, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        {fan.map((color, index) => {
          const from = index * slice - Math.PI / 2;
          return <Path key={color} d={`M50 50 L${toPoint(from)} L${toPoint(from + slice + 0.01)} Z`} fill={color} />;
        })}
      </Svg>
      {photo && <View style={[styles.face, { width: faceWidth }]}><Image source={{ uri: photo }} accessibilityIgnoresInvertColors resizeMode="cover" style={styles.image} /></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  face: { aspectRatio: 0.76, overflow: 'hidden', borderRadius: 999 },
  image: { width: '100%', height: '100%' },
});
