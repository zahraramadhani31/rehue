import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Button from './Button.jsx';

export default function BackButton() {
  const router = useRouter();
  return <Button label="Kembali" icon="chevron-back" kind="plain" small style={styles.button} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}

const styles = StyleSheet.create({ button: { alignSelf: 'flex-start', marginLeft: -10, paddingHorizontal: 10 } });
