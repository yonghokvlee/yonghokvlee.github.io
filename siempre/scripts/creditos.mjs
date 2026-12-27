// Botón «i» de la portada: quién hizo qué, licencias completas y privacidad. Se arma dentro del mismo archivo.
import fs from 'node:fs';
const T = {
  es: {
    b: 'Cómo se juega, créditos y privacidad',
    j: [
      'Cómo se juega',
      'Meta en la bolsa todo lo que hay en la mesa.',
      'Cada bolsa se cierra a su manera: el letrero dice cómo.',
      'Lo que está en el globo es el encargo: que llegue entero.',
      'Si algo pesado lo aplasta, jálelo para arriba.',
      'Si todo llega entero, viene más gente. Cada extra trae a dos personas más.',
    ],
    s: 'Sonido',
    c: 'Créditos',
    h: 'Los dibujos, la música y los sonidos se hicieron para este juego.',
    l: 'Letras',
    o: 'Programas',
    t: 'Licencias completas',
    x: 'Cerrar',
  },
  en: {
    b: 'How to play, credits and privacy',
    j: [
      'How to play',
      'Get everything on the table into the bag.',
      'Each bag closes its own way. The sign tells you how.',
      'The thing in the bubble is the order: keep it whole.',
      'If something heavy is crushing it, pull that up and out.',
      'If nothing breaks, more guests come. Each bonus item brings two more.',
    ],
    s: 'Sound',
    c: 'Credits',
    h: 'The art, music, and sounds were made for this game.',
    l: 'Fonts',
    o: 'Software',
    t: 'Full licenses',
    x: 'Close',
  },
  ko: {
    b: '놀이 방법, 만든 이야기와 개인정보',
    j: [
      '놀이 방법',
      '탁자 위 물건을 모두 봉지에 넣으세요.',
      '봉지마다 닫는 방법이 달라요. 화면의 글씨를 보세요.',
      '말풍선 속 물건이 부탁받은 물건이에요. 깨지면 안 돼요.',
      '무거운 것이 누르고 있으면 위로 빼 주세요.',
      '하나도 안 깨지면 손님이 더 와요. 덤을 하나 넣을 때마다 두 명 더 와요.',
    ],
    s: '소리',
    c: '만든 이야기',
    h: '그림, 음악, 소리는 이 게임을 위해 새로 만들었어요.',
    l: '글꼴',
    o: '프로그램',
    t: '라이선스 전문',
    x: '닫기',
  },
};
// Un dibujo del juego por cada regla.
const DIBU = ['b-cereal', 'r-canasto', 'b-huevos', 'b-sandia', 'g-nina-feliz'];
const limpia = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function creditos(D) {
  const lic = ['PoetsenOne-OFL', 'DoHyeon-OFL', 'three-MIT', 'Capacitor-MIT']
    .map(f => `<h3>${f.replace('-', ' · ')}</h3><pre>${limpia(fs.readFileSync(D + `licencias/${f}.txt`, 'utf8').trim())}</pre>`)
    .join('');
  const pri = Object.fromEntries(
    [...fs.readFileSync(D + 'privacidad.html', 'utf8').matchAll(/<section lang="(..)"[^>]*>([\s\S]*?)<\/section>/g)].map(m => [
      m[1],
      m[2].replace(/<(\/?)h2>/g, '<$1h3>').replace(/<(\/?)h1>/g, '<$1h2>'),
    ]),
  );
  const sec = Object.entries(T)
    .map(
      ([k, t]) =>
        `<section lang="${k}" hidden><h2>${t.j[0]}</h2>${t.j
          .slice(1)
          .map((s, i) => `<div class="jg"><img alt="" data-a="${DIBU[i]}"><span>${s}</span></div>`)
          .join(
            '',
          )}<h2>${t.c}</h2><p>${t.h}</p><h3>${t.l}</h3><p>Poetsen One · Pablo Impallari, Rodrigo Fuenzalida (OFL)<br>Do Hyeon · Woowa Brothers (OFL)</p><h3>${t.o}</h3><p>three.js (MIT)<br>Capacitor (MIT)</p>${pri[k]}<h2>${t.t}</h2></section>`,
    )
    .join('');
  return `<style>#i,#so{position:fixed;top:max(12px,env(safe-area-inset-top));right:12px;width:48px;height:48px;border:0;border-radius:24px;background:#2a1c3a;color:#fff;font:26px Poetsen}#so{right:auto!important;left:12px;padding:0;display:grid;place-items:center}#so.no path+path{display:none}#so:not(.no) .x{display:none}#cr{position:fixed;top:0;right:0;bottom:0;left:0;overflow:auto;background:#fff6e4;color:#2a1c3a;font:17px/1.55 system-ui,sans-serif;touch-action:pan-y;padding:16px 20px 60px;box-sizing:border-box;user-select:text;-webkit-user-select:text}#cr h2{font:28px Poetsen,DoHyeon;margin:26px 0 6px}.jg{display:flex;align-items:center;margin:10px 0}.jg img{width:64px;height:64px;object-fit:contain;margin-right:14px;flex:none}#cr h3{font-size:18px;margin:18px 0 2px}#cr p{margin:0}#cr pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 monospace}#cr button{position:sticky;top:0;float:right;min-width:88px;height:48px;border:0;border-radius:18px;background:#ffd23f;color:#2a1c3a;font:20px Poetsen,DoHyeon}#cr nav{display:flex;padding-top:58px}#cr{word-break:keep-all;overflow-wrap:break-word}#cr nav a{flex:1 1 auto;padding:0 10px;margin:0 3px;height:48px;line-height:48px;text-align:center;border-radius:16px;background:#eadfca;font:18px/48px Poetsen,DoHyeon}#cr nav a.si{background:#2a1c3a;color:#fff}</style><button id="i">i</button><button id="so"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><g class="x"><path d="M17 9.5l5 5"/></g></svg></button><div id="cr" hidden><button></button><nav>${[
    ['es', 'Español'],
    ['en', 'English'],
    ['ko', '한국어'],
  ]
    .map(([a, b]) => `<a role="button" tabindex="0" data-l="${a}">${b}</a>`)
    .join(
      '',
    )}</nav>${sec}${lic}</div><script>{const T=${JSON.stringify(T)},gl=()=>{try{return localStorage.getItem('apretar.lengua')}catch{return null}},n=(gl()||navigator.language||'es').slice(0,2),k=T[n]?n:'es',i=document.getElementById('i'),c=document.getElementById('cr');i.setAttribute('aria-label',T[k].b);c.querySelector('button').textContent=T[k].x;c.querySelector('section[lang='+k+']').hidden=false;document.documentElement.lang=k;for(const e of c.querySelectorAll('section[lang='+k+'] img'))e.src=(window.ARTE||{})[e.dataset.a]||'';for(const a of c.querySelectorAll('nav a')){a.classList.toggle('si',a.dataset.l===k);a.onclick=()=>{try{localStorage.setItem('apretar.lengua',a.dataset.l)}catch{}location.reload()}}let ab=0;i.onclick=()=>{c.hidden=false;c.scrollTop=0;ab=Date.now()};c.querySelector('button').onclick=()=>{if(Date.now()-ab>400)c.hidden=true};const so=document.getElementById('so');let mu=false;try{mu=localStorage.getItem('siempre.mudo')==='1'}catch{}const pi=()=>{so.classList.toggle('no',mu);so.setAttribute('aria-label',T[k].s);so.setAttribute('aria-pressed',String(!mu))};pi();so.onclick=()=>{mu=!mu;pi();dispatchEvent(new CustomEvent('mudo',{detail:mu}))};addEventListener('empieza',()=>{i.hidden=so.hidden=true;i.style.display=so.style.display='none'});addEventListener('portada',()=>{i.hidden=so.hidden=false;i.style.display='';so.style.display=''});if(window.empezo)dispatchEvent(new Event('empieza'))}</script>`;
}
