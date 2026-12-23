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
  await toca('idioma', 'ko'); await toca('idioma', 'es'); await toca('introfin'); await teclas('185+140'); await toca('sig'); await toca('volver'); assert.ok(await js("!!document.querySelector('.primero')"), 'atrás debe volver a la primera pregunta'); await toca('sig'); await teclas('40'); await toca('sig'); await zz(4600); await toca('fijo'); await teclas('90'); await toca('numok'); await zz(2600);
  const s = await S(); assert.equal(s.dias[0].ent, 325); assert.equal(s.fijo, 90); assert.equal((await nat()).dias.length, 1);
} else if (paso === 'salir') { // borra el día para poder salir otra vez, y revisa que el aviso quede puesto
  await toca('fin'); await js("(()=>{const S=JSON.parse(localStorage.mequedo),d=new Date(Date.now()-864e5);S.dias[0].f=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;S.aviso=true;const x=JSON.stringify(S);localStorage.mequedo=x;return Capacitor.Plugins.Preferences.set({key:'mequedo',value:x}).then(()=>location.reload())})()"); await zz(3000);
  process.stdout.write(''); const t2 = await js("!!document.querySelector('[data-a=salgo]')"); assert.ok(t2); await toca('salgo'); await zz(1500);
  assert.equal(await js('Capacitor.Plugins.LocalNotifications.getPending().then(r=>r.notifications.length)'), 1); assert.equal(await js('document.visibilityState'), 'visible');
} else if (paso === 'volver') { assert.ok((await S()).turno); assert.ok(await js("!!document.querySelector('[data-a=termine]')")); await toca('termine'); await teclas('90'); await toca('sig'); assert.ok(await js("!!document.querySelector('[data-a=dura],.preg')")); }
else if (paso === 'atras') { assert.ok(await js("document.querySelector('output').textContent.includes('90')"), 'atrás debe volver al paso anterior'); await toca('sig'); await toca('sig'); await toca('cerrar'); await zz(2500); assert.equal(await js('Capacitor.Plugins.LocalNotifications.getPending().then(r=>r.notifications.length)'), 0); }
else { await toca('fin'); const n = (await S()).dias.length; assert.ok(n);
  await toca('ajustes'); await toca('todo'); await toca('siborrar'); await zz(800); assert.equal((await nat()).dias.length, 0, 'borrar todo no llegó al teléfono');
  await js("document.querySelector('#aviso button').click()"); await zz(800); assert.equal((await nat()).dias.length, n); await toca('ajustes'); await toca('hoja'); }
console.log(paso, 'TODO BIEN'); process.exit(0);
