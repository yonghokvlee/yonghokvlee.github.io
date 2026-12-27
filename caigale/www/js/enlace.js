/* La invitación y la respuesta viajan completas dentro del enlace, después del #.
   Esa parte nunca llega a un servidor: solo la ven quien manda y quien recibe. */
(function (raiz) {
  'use strict';
  var SEP = '\u001f', SUB = '\u001e';
  function b64(s) {
    var b = unescape(encodeURIComponent(s));
    return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function un64(s) { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); }
  /* Dos letras de control: si WhatsApp o alguien cortó el enlace, se nota. */
  function sello(s) { for (var h = 7, i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1021; return ('0' + h.toString(32)).slice(-2); }
  function cierra(s) { s = b64(s); return s + sello(s); }
  function abre(t) { var s = t.slice(0, -2); if (sello(s) !== t.slice(-2)) throw 0; return un64(s); }
  function limpio(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n).replace(/[\ud800-\udbff]$/, '').replace(/[\u200d\ufe0f]+$/, ''); }
  function id(n) {
    var a = 'abcdefghijkmnpqrstuvwxyz23456789', r = '', v = new Uint8Array(n);
    (raiz.crypto || {}).getRandomValues ? raiz.crypto.getRandomValues(v) : v.forEach(function (_, i) { v[i] = Math.random() * 256; });
    for (var i = 0; i < n; i++) r += a[v[i] % 32]; return r;
  }
  var TIPOS = ['cumple', 'xv', 'bautizo', 'comunion', 'baby', 'boda', 'comida', 'otra', 'aniv'];
  var DIS = ['numero', 'picado', 'serpentina', 'disco', 'mantel', 'rosas', 'agua', 'tendedero', 'foto', 'trigo', 'futbol', 'dino'];
  var IDI = ['es', 'en', 'ko'], RES = ['si', 'tal', 'no'];
  function fechaOk(d) { return /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d + 'T12:00:00')); }

  function invitacion(e) {
    var p = ['1', e.id, TIPOS.indexOf(e.tipo) + '' + DIS.indexOf(e.dis).toString(36) + e.v + IDI.indexOf(e.idioma) + (e.pide ? 1 : 0), limpio(e.nombre, 80), limpio(e.edad, 3),
      (e.dia || '').replace(/-/g, '').slice(2), (e.hora || '').replace(':', ''), limpio(e.lugar, 120), e.tel || '', limpio(e.nota, 200), (e.antes || '').replace(/-/g, '').slice(2),
      limpio(e.mapa, 200), limpio(e.frase, 80), (e.pide ? e.cosas : []).map(function (c) { return limpio(c.n, 60) + SUB + c.c; }).join(SUB), limpio(e.misa, 120), limpio(e.ropa, 60)];
    return cierra(p.join(SEP).replace(/\u001f+$/, ''));
  }
  /* Dos letras que cambian si cambia el día, la hora o el lugar: así se nota si alguien contestó la invitación vieja. */
  function version(e) { return sello([e.dia, e.hora, limpio(e.lugar, 120)].join('|')); }
  function dia6(s) { var d = /^\d{6}$/.test(s) ? '20' + s.slice(0, 2) + '-' + s.slice(2, 4) + '-' + s.slice(4) : ''; return fechaOk(d) ? d : ''; }
  function leerInvitacion(t) {
    try {
      var p = abre(t).split(SEP); if (p[0] !== '1' || !/^[a-z0-9]{4,12}$/.test(p[1])) return null;
      var k = p[2], co = (p[13] || '').split(SUB), cosas = [];
      for (var i = 0; i + 1 < co.length; i += 2) { var n = limpio(co[i], 60); if (n) cosas.push({ n: n, c: Math.max(1, Math.min(99, +co[i + 1] || 1)) }); }
      return { id: p[1], tipo: TIPOS[k[0]] || 'otra', dis: DIS[parseInt(k[1], 36)] || 'numero', v: Math.min(2, +k[2] || 0), idioma: IDI[k[3]] || 'es', pide: k[4] === '1',
        nombre: limpio(p[3], 80), edad: limpio(p[4], 3), dia: dia6(p[5]), hora: /^([01]\d|2[0-3])[0-5]\d$/.test(p[6]) ? p[6].slice(0, 2) + ':' + p[6].slice(2) : '',
        lugar: limpio(p[7], 120), tel: String(p[8] || '').replace(/\D/g, '').slice(0, 15), nota: limpio(p[9], 200), antes: dia6(p[10] || ''),
        mapa: /^https:\/\//i.test(p[11] || '') ? limpio(p[11], 200) : '', frase: limpio(p[12], 80), cosas: cosas, misa: limpio(p[14], 120), ropa: limpio(p[15], 60) };
    } catch (_) { return null; }
  }
  function respuesta(r) {
    return cierra(['1', r.ev, r.g, RES.indexOf(r.r) + Math.max(0, Math.round((r.ts || Date.now()) / 6e4 - 2.9e7)).toString(36), limpio(r.n, 60), r.a, r.k, (r.t || []).map(function (x) { return limpio(x, 60); }).join(SUB), limpio(r.nota, 140), r.v || ''].join(SEP).replace(/\u001f+$/, ''));
  }
  function num(x, m) { x = parseInt(x, 10); return x > 0 ? Math.min(m, x) : 0; }
  function leerRespuesta(t) {
    try {
      var p = abre(t).split(SEP); if (p[0] !== '1' || !RES[p[3][0]] || !limpio(p[4], 60)) return null;
      var si = RES[p[3][0]] !== 'no', a = si ? num(p[5], 60) : 0, k = si ? num(p[6], 60) : 0;
      return { ev: p[1], g: limpio(p[2], 12), r: RES[p[3][0]], ts: parseInt(p[3].slice(1), 36) || 0, n: limpio(p[4], 60), a: si && !a && !k ? 1 : a, k: k, t: si && p[7] ? p[7].split(SUB).map(function (x) { return limpio(x, 60); }).filter(Boolean).slice(0, 12) : [], nota: limpio(p[8], 140), v: limpio(p[9], 4) };
    } catch (_) { return null; }
  }
  raiz.Enlace = { invitacion: invitacion, leerInvitacion: leerInvitacion, respuesta: respuesta, leerRespuesta: leerRespuesta, id: id, limpio: limpio, version: version, TIPOS: TIPOS, DIS: DIS };
})(typeof window === 'undefined' ? globalThis : window);
