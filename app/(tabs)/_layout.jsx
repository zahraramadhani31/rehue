import { Redirect, Tabs } from 'expo-router';
import TabBar from '../../components/TabBar.jsx';
import { useWardrobe } from '../../context/WardrobeContext.jsx';

export default function TabsLayout() {
  const { data } = useWardrobe();
  if (!data.isReady) return <Redirect href="/mulai" />;
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="lemari" />
      <Tabs.Screen name="donasi" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}
