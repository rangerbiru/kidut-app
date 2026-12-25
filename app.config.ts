import { existsSync } from 'node:fs';
import type { ExpoConfig } from 'expo/config';

const paper = '#F5F2EA';
const paperDark = '#0F1411';
const brand = '#12633F';

const config: ExpoConfig = {
  name: 'Kidut',
  slug: 'kidut',
  scheme: 'kidut',
  version: '1.0.2',
  orientation: 'portrait',
  platforms: ['android'],
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  runtimeVersion: { policy: 'appVersion' },
  android: {
    package: 'com.kidut.app',
    versionCode: 3,
    // push notification (FCM): file dari Firebase Console, tidak di-commit. Tanpa file ini push mati, sisanya jalan.
    ...(existsSync('./google-services.json') ? { googleServicesFile: './google-services.json' } : {}),
    adaptiveIcon: {
      backgroundColor: brand,
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  plugins: [
    [
      'react-native-android-widget',
      {
        fonts: [
          './node_modules/@expo-google-fonts/google-sans/500Medium/GoogleSans_500Medium.ttf',
          './node_modules/@expo-google-fonts/google-sans/700Bold/GoogleSans_700Bold.ttf',
        ],
        widgets: [
          {
            name: 'KidutQuick', label: 'Kidut · Catat cepat', minWidth: '110dp', minHeight: '40dp',
            targetCellWidth: 2, targetCellHeight: 1, description: 'Tombol keluar dan masuk', updatePeriodMillis: 0, previewImage: './assets/widget/quick.png',
          },
          {
            name: 'KidutSummary', label: 'Kidut · Ringkasan', minWidth: '250dp', minHeight: '110dp',
            targetCellWidth: 4, targetCellHeight: 2, description: 'Aman dipakai hari ini dan tombol catat', updatePeriodMillis: 1800000, previewImage: './assets/widget/summary.png',
          },
        ],
      },
    ],
    'expo-router',
    'expo-font',
    'expo-status-bar',
    'expo-sharing',
    'expo-secure-store',
    'expo-local-authentication',
    'expo-background-task',
    ['expo-notifications', { color: brand }],
    [
      'expo-splash-screen',
      {
        backgroundColor: paper,
        image: './assets/splash-icon.png',
        imageWidth: 96,
        dark: { backgroundColor: paperDark, image: './assets/splash-icon.png' },
      },
    ],
  ],
};

export default config;
