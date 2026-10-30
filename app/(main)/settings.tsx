import { publicConfig } from '@/lib/config/environment';
import { SettingsScreen } from '@/screens/settings';
export const generateMetadata = () => ({ title: 'Settings · Paninda' });
export default function Settings() {
  return <SettingsScreen config={publicConfig} />;
}
