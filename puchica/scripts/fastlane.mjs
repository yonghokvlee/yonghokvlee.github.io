// Convierte store/ficha.json y store/capturas en las carpetas que espera `fastlane deliver`.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const f = JSON.parse(readFileSync('store/ficha.json', 'utf8')), app = JSON.parse(readFileSync('app.json', 'utf8')).expo;
rmSync('fastlane', { recursive: true, force: true });
const m = 'fastlane/metadata', l = `${m}/${f.idioma}`, s = `fastlane/screenshots/${f.idioma}`;
mkdirSync(l, { recursive: true }); mkdirSync(s, { recursive: true });
const w = (d, o) => Object.entries(o).forEach(([k, v]) => writeFileSync(`${d}/${k}.txt`, v));
w(l, { name: f.nombre, subtitle: f.subtitulo, description: f.descripcion, keywords: f.palabrasClave, promotional_text: f.promocional, support_url: f.soporte, privacy_url: f.privacidad });
w(m, { primary_category: 'ENTERTAINMENT', secondary_category: 'GAMES', secondary_first_sub_category: 'GAMES_WORD', secondary_second_sub_category: 'GAMES_FAMILY' });
for (const c of readdirSync('store/capturas')) copyFileSync(`store/capturas/${c}`, `${s}/${c}`);
writeFileSync('fastlane/Deliverfile', `app_identifier "${app.ios.bundleIdentifier}"
app_version "${app.version}"
skip_binary_upload true
overwrite_screenshots true
submit_for_review false
force true
precheck_include_in_app_purchases false
`);
