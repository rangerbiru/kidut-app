import type { ExpoConfig } from 'expo/config';

const paper = '#F5F2EA';
const paperDark = '#0F1411';
const brand = '#12633F';

const config: ExpoConfig = {
  name: 'Kidut',
  slug: 'kidut',
  scheme: 'kidut',
  version: '1.0.0',
  orientation: 'portrait',
  platforms: ['android'],
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  runtimeVersion: { policy: 'appVersion' },
  android: {
    package: 'com.kidut.app',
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
          './node_modules/@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf',
          './node_modules/@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf',
          './node_modules/@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf',
        ],
        widgets: [
          {
            name: 'KidutQuick', label: 'Kidut · Catat cepat', minWidth: '110dp', minHeight: '40dp',
            targetCellWidth: 2, targetCellHeight: 1, description: 'Tombol keluar dan masuk', updatePeriodMillis: 0,
          },
          {
            name: 'KidutSummary', label: 'Kidut · Ringkasan', minWidth: '250dp', minHeight: '110dp',
            targetCellWidth: 4, targetCellHeight: 2, description: 'Aman dipakai hari ini dan tombol catat', updatePeriodMillis: 1800000,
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
