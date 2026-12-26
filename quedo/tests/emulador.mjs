// Habla con el WebView por el puerto de depuración.
import assert from 'node:assert/strict'; const paso = process.argv[2];
const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'), w = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => w.onopen = r); let n = 0;
const js = e => new Promise((ok, no) => { const id = ++n, f = m => { const d = JSON.parse(m.data); if (d.id !== id) return; w.removeEventListener('message', f); d.result.exceptionDetails ? no(new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 500))) : ok(d.result.result.value); }; w.addEventListener('message', f); w.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); });
const zz = ms => new Promise(r => setTimeout(r, ms)), toca = async (a, v) => { const s = `[data-a="${a}"]${v ? `[data-v="${v}"]` : ''}`; assert.ok(await js(`(()=>{const x=document.querySelector(${JSON.stringify(s)});x?.click();return !!x})()`), 'no está ' + s); await zz(350); };
const S = async () => JSON.parse(await js('localStorage.mequedo')), nat = async () => JSON.parse(await js("Capacitor.Plugins.Preferences.get({key:'mequedo'}).then(r=>r.value)"));
const teclas = async x => { for (const k of x) await toca('tecla', k); };
if (paso === 'apuntar') {
  assert.equal(await js('Capacitor.isNativePlatform()'), true);
  const z = await js("[parseFloat(getComputedStyle(document.querySelector('.cab')).paddingTop), parseFloat(getComputedStyle(document.querySelector('.acc')).paddingBottom), innerWidth, innerHeight, screen.height]"); console.log('zona segura', z.join(' ')); assert.ok(z[0] > 25 || z[3] < z[4] - 25, 'la barra de estado tapa la app');
  await toca('idioma', 'ko'); await toca('idioma', 'es'); await toca('introfin'); await toca('rato', 'd'); await teclas('180'); await toca('hora', '3'); await toca('rato', 'n'); await teclas('200'); await toca('hora', '2'); await toca('rato', 'gas'); await teclas('40'); await toca('dura', '2'); await toca('sig'); await teclas('90'); await toca('subfin'); await zz(1500); await toca('fijo'); await teclas('90'); await toca('numok'); await zz(1500);
  const s = await S(); assert.equal(s.dias[0].ent, 380); assert.equal(s.dias[0].km, 90); assert.equal(s.dias[0].fr.n.min, 120); assert.equal(s.fijo, 90); assert.equal((await nat()).dias.length, 1);
} else if (paso === 'volver') { // al abrir otra vez, el día sigue ahí y se puede corregir
  assert.equal((await S()).dias[0].ent, 380); await toca('apuntar'); await toca('rato', 'd');
} else if (paso === 'atras') { for (let i = 0; i < 20 && await js("!!document.querySelector('.hoja')"); i++) await zz(500); // el emulador a veces tarda en entregar la tecla
  assert.equal(await js("!!document.querySelector('.hoja')"), false, 'atrás debe salir de la hoja'); assert.equal(await js('document.visibilityState'), 'visible'); assert.equal((await S()).dias[0].ent, 380); await toca('ajustes'); await toca('volver'); }
else if (paso === 'danar') { await js("(async()=>{const P=Capacitor.Plugins.Preferences,x=localStorage.mequedo.slice(0,150);localStorage.mequedo=x;await P.set({key:'mequedo',value:x})})()"); }
else if (paso === 'salvado') { // con el registro cortado a la mitad, vuelve el de antes, lo dice y aparta lo dañado
  assert.equal(await js("!!document.querySelector('.danado [data-a=verdias]')"), true, 'no dijo que se dañó'); const s = await S(); assert.equal(s.dias.length, 1); assert.equal(s.dias[0].ent, 380); assert.equal((await nat()).dias.length, 1); assert.equal((await js("Capacitor.Plugins.Preferences.get({key:'mequedo.roto'}).then(r=>r.value)")).length, 150); await toca('verdias'); await toca('tab', 'hoy'); }
else { const n = (await S()).dias.length; assert.ok(n);
  await toca('ajustes'); await toca('todo'); await toca('siborrar'); await zz(800); assert.equal((await nat()).dias.length, 0, 'borrar todo no llegó al teléfono');
  await js("document.querySelector('#aviso button').click()"); await zz(800); assert.equal((await nat()).dias.length, n); await toca('ajustes'); await toca('hoja'); }
console.log(paso, 'TODO BIEN'); process.exit(0);
