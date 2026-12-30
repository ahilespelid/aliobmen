// Номер версии приходит из тега при сборке на GitHub, см. .github/workflows/mobile.yml.
const version = process.env.APP_VERSION || '1.0.0';
const [major, minor, patch] = version.split('.').map(Number);
// Магазины и телефоны сравнивают сборки по целому числу: 1.2.3 → 1002003.
const build = major * 1_000_000 + minor * 1000 + patch;
const id = 'site.aliobmen.app';

module.exports = {
  expo: {
    name: 'Aliobmen',
    slug: 'aliobmen',
    version,
    icon: './assets/icon.png',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    backgroundColor: '#7d0d18',
    ios: {
      bundleIdentifier: id,
      buildNumber: String(build),
      supportsTablet: true,
      infoPlist: { ITSAppUsesNonExemptEncryption: false, CFBundleAllowMixedLocalizations: true, CFBundleLocalizations: ['ru', 'zh-Hans', 'en'] },
    },
    android: {
      package: id,
      versionCode: build,
      adaptiveIcon: { foregroundImage: './assets/adaptive.png', backgroundColor: '#b01b20' },
      // Метка гостя зашифрована ключом телефона: из резервной копии её всё равно не прочитать.
      allowBackup: false,
      blockedPermissions: ['android.permission.CAMERA', 'android.permission.RECORD_AUDIO', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
    },
    web: { favicon: './assets/favicon.png' },
    plugins: [
      ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 180, backgroundColor: '#7d0d18' }],
      ['expo-image-picker', { cameraPermission: false, microphonePermission: false, photosPermission: 'Aliobmen opens the images you choose to attach: receipts and QR codes.' }],
      'expo-secure-store', 'expo-localization', 'expo-font', 'expo-image',
    ],
  },
};
