import { router } from 'expo-router';
import { copy } from '@/copy/id';
import { IconButton } from './IconButton';

/** Pintu Setelan yang sama di kepala setiap tab (Beranda, Laporan, Belanja, Tabungan). */
export function SettingsButton() {
  return <IconButton icon="GearSix" accessibilityLabel={copy.home.settings} onPress={() => router.push('/setelan')} />;
}
