import { View } from 'react-native';
import { useRouter } from 'expo-router';
import AppText from '../../components/AppText.jsx';
import BackButton from '../../components/BackButton.jsx';
import ItemForm from '../../components/ItemForm.jsx';
import Page from '../../components/Page.jsx';
import { useWardrobe } from '../../context/WardrobeContext.jsx';

export default function AddItemPage() {
  const router = useRouter();
  const { addItem, notify } = useWardrobe();

  function submit(values) {
    addItem(values);
    notify(`${values.name} masuk ke lemari`);
    router.dismissTo('/lemari');
  }

  return (
    <Page hasTabs={false}>
      <View>
        <BackButton />
        <AppText variant="title">Tambah pakaian</AppText>
      </View>
      <ItemForm submitLabel="Simpan ke lemari" onSubmit={submit} />
    </Page>
  );
}
