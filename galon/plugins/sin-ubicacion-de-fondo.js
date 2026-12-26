// expo-location trae dos servicios para seguir la ubicación con la app cerrada. Aquí no se usan, y Play pide declarar cada uno.
const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');
const SERVICIOS = ['expo.modules.location.services.LocationTaskService', 'expo.modules.location.next.locationForegroundService.LocationForegroundService'];
module.exports = (config) => withAndroidManifest(config, (c) => {
  AndroidConfig.Manifest.ensureToolsAvailable(c.modResults);
  const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
  app.service = [...(app.service ?? []).filter((x) => !SERVICIOS.includes(x.$['android:name'])), ...SERVICIOS.map((n) => ({ $: { 'android:name': n, 'tools:node': 'remove' } }))];
  return c;
});
