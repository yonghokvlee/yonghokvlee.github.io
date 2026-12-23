// Enciende o apaga los anuncios de AdMob. La app sale sin ellos; se encienden cuando haya suficiente gente.
// Uso: node scripts/anuncios.mjs encender | apagar
// Encender instala la librería, copia extras/admob a src/anuncios y abre los permisos que necesita. Apagar deja todo como estaba.
// Antes de publicar con anuncios, la app tiene que pasar la prueba del emulador: la compilación sola no basta.
// Al encender también hay que cambiar store/privacidad.html, la sección de datos de Play Console y versionCode.
import { execFileSync } from 'node:child_process';
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const LIB = 'react-native-google-mobile-ads', VERSION = '17.6.1', PERMISOS = ['INTERNET', 'ACCESS_NETWORK_STATE', 'WAKE_LOCK'].map((x) => `android.permission.${x}`);
// Números de prueba de Google. Los de verdad salen de la cuenta de AdMob del dueño.
const APP = { androidAppId: 'ca-app-pub-3940256099942544~3347511713', iosAppId: 'ca-app-pub-3940256099942544~1458002511' };
const CONSERVAR = './extras/admob/conservar.js'; // sin esto la app con anuncios se cierra al abrir
const APAGADA = `// Sin red de anuncios: así sale la primera versión. \`node scripts/anuncios.mjs encender\` pone aquí la de AdMob.
const nada = { cargar: () => {}, listo: () => false, mostrar: async () => false };
export const alCambiar = (_: () => void) => {};
export const pantalla = nada, premiado = nada;
export async function encender() {}
`;
const modo = process.argv[2]; if (!['encender', 'apagar'].includes(modo)) { console.error('Uso: node scripts/anuncios.mjs encender | apagar'); process.exit(1); }
const si = modo === 'encender', cfg = JSON.parse(readFileSync('app.json', 'utf8')), a = cfg.expo.android;

a.blockedPermissions = a.blockedPermissions.filter((x) => !PERMISOS.includes(x)); if (!si) a.blockedPermissions.unshift(...PERMISOS);
cfg.expo.plugins = cfg.expo.plugins.filter((x) => x[0] !== LIB && x !== CONSERVAR); if (si) cfg.expo.plugins.push([LIB, APP], CONSERVAR);
execFileSync('npm', si ? ['install', '--save-exact', `${LIB}@${VERSION}`] : ['uninstall', LIB], { stdio: 'inherit' });
writeFileSync('app.json', JSON.stringify(cfg, null, 2) + '\n');
if (si) for (const f of ['red.ts', 'ids.ts']) copyFileSync(`extras/admob/${f}`, `src/anuncios/${f}`);
else { writeFileSync('src/anuncios/red.ts', APAGADA); rmSync('src/anuncios/ids.ts', { force: true }); }
console.log(si ? 'Anuncios encendidos con los números de prueba.' : 'Anuncios apagados.');
