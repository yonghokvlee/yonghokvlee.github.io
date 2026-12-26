// Botón «i» de la portada: quién hizo qué, licencias completas y privacidad. Se arma dentro del mismo archivo.
import fs from 'node:fs';
const T = {
  es: { b: 'Créditos y privacidad', c: 'Créditos', h: 'Los dibujos, la música y los sonidos se hicieron para este juego.', l: 'Letras', o: 'Programas', t: 'Licencias completas', x: 'Cerrar' },
  en: { b: 'Credits and privacy', c: 'Credits', h: 'The art, music, and sounds were made for this game.', l: 'Fonts', o: 'Software', t: 'Full licenses', x: 'Close' },
  ko: { b: '만든 이야기와 개인정보', c: '만든 이야기', h: '그림, 음악, 소리는 이 게임을 위해 새로 만들었어요.', l: '글꼴', o: '프로그램', t: '라이선스 전문', x: '닫기' },
};
const limpia = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function creditos(D) {
  const lic = ['PoetsenOne-OFL', 'DoHyeon-OFL', 'three-MIT', 'Capacitor-MIT'].map(f => `<h3>${f.replace('-', ' · ')}</h3><pre>${limpia(fs.readFileSync(D + `licencias/${f}.txt`, 'utf8').trim())}</pre>`).join('');
  const pri = Object.fromEntries([...fs.readFileSync(D + 'privacidad.html', 'utf8').matchAll(/<section lang="(..)"[^>]*>([\s\S]*?)<\/section>/g)].map(m => [m[1], m[2].replace(/<(\/?)h2>/g, '<$1h3>').replace(/<(\/?)h1>/g, '<$1h2>')]));
  const sec = Object.entries(T).map(([k, t]) => `<section lang="${k}" hidden><h2>${t.c}</h2><p>${t.h}</p><h3>${t.l}</h3><p>Poetsen One · Pablo Impallari, Rodrigo Fuenzalida (OFL)<br>Do Hyeon · Woowa Brothers (OFL)</p><h3>${t.o}</h3><p>three.js (MIT)<br>Capacitor (MIT)</p>${pri[k]}<h2>${t.t}</h2></section>`).join('');
  return `<style>#i{position:fixed;top:max(12px,env(safe-area-inset-top));right:12px;width:48px;height:48px;border:0;border-radius:24px;background:#2a1c3a;color:#fff;font:26px Poetsen}#cr{position:fixed;inset:0;overflow:auto;background:#fff6e4;color:#2a1c3a;font:17px/1.55 system-ui,sans-serif;touch-action:pan-y;padding:16px 20px 60px;box-sizing:border-box;user-select:text;-webkit-user-select:text}#cr h2{font:28px Poetsen,DoHyeon;margin:26px 0 6px}#cr h3{font-size:18px;margin:18px 0 2px}#cr p{margin:0}#cr pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 monospace}#cr button{position:sticky;top:0;float:right;min-width:88px;height:48px;border:0;border-radius:18px;background:#ffd23f;color:#2a1c3a;font:20px Poetsen,DoHyeon}</style><button id="i">i</button><div id="cr" hidden><button></button>${sec}${lic}</div><script>{const T=${JSON.stringify(T)},n=(navigator.language||'es').slice(0,2),k=T[n]?n:'es',i=document.getElementById('i'),c=document.getElementById('cr');i.setAttribute('aria-label',T[k].b);c.querySelector('button').textContent=T[k].x;c.querySelector('section[lang='+k+']').hidden=false;i.onclick=()=>{c.hidden=false;c.scrollTop=0};c.querySelector('button').onclick=()=>{c.hidden=true};addEventListener('empieza',()=>i.remove())}</script>`;
}
