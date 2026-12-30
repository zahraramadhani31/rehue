import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useWardrobe } from '../context/WardrobeContext.jsx';
import { colors, fonts } from './theme.js';

export default function NameField() {
  const { data, update, notify } = useWardrobe();
  const [name, setName] = useState(data.name);

  function save() {
    if (name.trim() === data.name) return;
    update({ name: name.trim() });
    notify('Nama tersimpan');
  }

  return <TextInput accessibilityLabel="Nama panggilan" value={name} onChangeText={setName} onBlur={save} onSubmitEditing={save} maxLength={30} placeholder="Belum diisi" placeholderTextColor={colors.muted} style={styles.input} />;
}

const styles = StyleSheet.create({
  input: { height: 52, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, color: colors.text, fontFamily: fonts.regular, fontSize: 16 },
});
