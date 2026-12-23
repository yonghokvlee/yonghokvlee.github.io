// La librería de anuncios trae WorkManager, y R8 le quita el constructor a su base de datos: la app se cierra al abrir.
// Visto en el emulador el 2026-12-23 ("Failed to create an instance of androidx.work.impl.WorkDatabase").
const { withDangerousMod } = require('expo/config-plugins');
const { readFileSync, writeFileSync } = require('node:fs');
const REGLA = '-keep class * extends androidx.room.RoomDatabase { <init>(); }';

module.exports = (config) => withDangerousMod(config, ['android', (c) => {
  const f = `${c.modRequest.platformProjectRoot}/app/proguard-rules.pro`, s = readFileSync(f, 'utf8');
  if (!s.includes(REGLA)) writeFileSync(f, `${s}\n${REGLA}\n`);
  return c;
}]);
