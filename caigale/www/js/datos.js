/* Todo vive en este teléfono. Se guarda dos veces: si una copia se daña, queda la otra. */
(function (raiz) {
  'use strict';
  var A = 'caigale.1', B = 'caigale.2', mem = null;
  function lee(k) { try { var x = JSON.parse(localStorage.getItem(k)); return x && Array.isArray(x.fiestas) ? x : null; } catch (_) { return null; } }
  function todo() {
    if (mem) return mem;
    var a = lee(A), b = lee(B);
    mem = a && b ? ((b.n || 0) > (a.n || 0) ? b : a) : a || b || { n: 0, fiestas: [], tel: '', pais: '502', idioma: '' };
    return mem;
  }
  /* WhatsApp abre cada enlace en otra pestaña: si otra guardó algo más nuevo, se usa eso. */
  function pone_al_dia() { if (!mem) return false; var a = lee(A), b = lee(B), x = a && b ? ((b.n || 0) > (a.n || 0) ? b : a) : a || b; if (x && (x.n || 0) > (mem.n || 0)) { mem = x; return true; } return false; }
  function borrador(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('caigale.b')); if (v) localStorage.setItem('caigale.b', JSON.stringify(v)); else localStorage.removeItem('caigale.b'); } catch (_) { return null; } }
  function guarda() {
    var m = todo(); m.n = (m.n || 0) + 1; var s = JSON.stringify(m), ok = false;
    try { localStorage.setItem(A, s); ok = true; } catch (_) {}
    try { localStorage.setItem(B, s); } catch (_) { ok = false; }
    return ok;
  }
  function foto(id, v) {
    try { if (v === undefined) return localStorage.getItem('caigale.f.' + id) || ''; if (v) localStorage.setItem('caigale.f.' + id, v); else localStorage.removeItem('caigale.f.' + id); return true; } catch (_) { return v === undefined ? '' : false; }
  }
  function mia(id, v) { try { if (v) { localStorage.setItem('caigale.r.' + id, JSON.stringify(v)); return v; } return JSON.parse(localStorage.getItem('caigale.r.' + id)); } catch (_) { return v || null; } }
  function una(id) { return todo().fiestas.filter(function (f) { return f.id === id; })[0]; }
  function cuenta(f) {
    var c = { a: 0, k: 0, u: 0, tal: 0, g: { si: [], tal: [], no: [], '?': [] } };
    f.inv.forEach(function (p) { c.g[p.r].push(p); if (p.r === 'si') { if (p.u) { c.u += p.a; c.k += p.k; } else { c.a += p.a; c.k += p.k; } } else if (p.r === 'tal') c.tal += Math.max(1, p.a + p.k); });
    c.n = c.a + c.k + c.u; return c;
  }
  var DIC = null;
  /* "Hielo", "Ice" y "얼음" son lo mismo aunque la invitación cambie de idioma. */
  function cosa(s) {
    if (!DIC) { DIC = {}; var C = (raiz.Textos || {}).COSAS || {}; Object.keys(C).forEach(function (k) { C[k].forEach(function (c) { c.forEach(function (x) { DIC[cosa1(x)] = cosa1(c[0]); }); }); }); }
    s = cosa1(s); return DIC[s] || s;
  }
  function cosa1(s) { s = Leer.llano(s).replace(/\s*[,(:].*$/, '').replace(/^\s*(?:\d+|un|una|unas|unos|dos|tres)?\s*(?:ollas?|libras?|bolsas?|cajas?|docenas?|litros?|paquetes?|platos?|bandejas?|bags?|boxes|box|pounds?|dozen|trays?|pots?) (?:de|of) /, '').replace(/^\s*(?:\d+|un|una|unos|unas|el|la|los|las|mi|mis|a|some|the)\s+/, '').trim(); return /^(?:(?:las? )?aguas?|aguas? gaseosas?|gaseosas?|refrescos?|sodas?|bebidas?|drinks|soft drinks|음료수?)$/.test(s) ? 'bebidas' : s; }
  function igual(a, b) { a = cosa(a); b = cosa(b); return a === b || a + 's' === b || b + 's' === a || a + 'es' === b || b + 'es' === a; }
  /* Lo pedido más lo que ofrecieron sin que se pidiera. */
  function cosas(f) {
    var l = (f.pide ? f.cosas : []).map(function (c) { return { n: c.n, c: c.c, quien: [], tal: [], pedida: true }; });
    f.inv.forEach(function (p) {
      if (p.r === 'no' || p.r === '?') return;
      (p.t || []).forEach(function (x) { var h = l.filter(function (c) { return igual(c.n, x); })[0]; if (!h) { h = { n: x, c: 0, quien: [], tal: [] }; l.push(h); } var l2 = p.r === 'tal' ? h.tal : h.quien; if (l2.indexOf(p.n) < 0) l2.push(p.n); });
    });
    return l;
  }
  function nombreN(s) { return Leer.nombre(s).replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim(); }
  function llanoN(s) { return Leer.llano(s).replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim(); }
  /* A quién corresponde una respuesta: mismo teléfono, mismo nombre, o el único
     pendiente de la lista con ese primer nombre. */
  function quien(f, r) {
    var p, x = nombreN(r.n);
    if (r.g && (p = f.inv.filter(function (i) { return i.g === r.g; })[0])) return p;
    if (!x) return null;
    p = f.inv.filter(function (i) { return nombreN(i.n) === x && !(i.g && r.g); }); if (p.length === 1) return p[0]; if (p.length > 1) return null;
    p = f.inv.filter(function (i) { return i.r === '?' && parecido(i.n, r.n); });
    return p.length === 1 ? p[0] : null;
  }
  /* "Mamá" y "Lesbia mamá de Ian" no son la misma. */
  var FAM = /^(?:mama|papa|mami|papi|tia|tio|don|dona|sra?|senora?|seno|abuel[oa]|suegr[oa]|prim[oa]|herman[oa]|espos[oa]|familia|fam|de|del|la|el|los|las|mi|y|mom|dad|aunt|uncle|the|family)$/;
  /* "Rosa" y "Tía Rosa": todas las palabras de uno están en el otro. */
  function parecido(a, b) { a = llanoN(a).split(' '); b = llanoN(b).split(' '); if (a.join() !== b.join() && [a, b].some(function (l) { return l.every(function (w) { return FAM.test(w); }); })) return false; if (a.length > b.length) { var c = a; a = b; b = c; } return !!a[0] && a.every(function (w) { return b.indexOf(w) >= 0; }); }
  /* ¿Podría ser alguien que ya contestó? "Glenda Pérez" y "Glenda". Se pregunta, no se adivina. */
  function posibles(f, r) { if (!llanoN(r.n) || quien(f, r)) return []; return f.inv.filter(function (i) { return parecido(i.n, r.n) && !(i.g && r.g); }).slice(0, 4); }
  /* Fecha del mensaje copiado. El teléfono puede ponerla día/mes o mes/día: se toma la que no quede en el futuro. */
  function cuando(h) {
    var q = String(h || '').split('.').filter(Boolean).map(Number), y = new Date().getFullYear(), t; if (q.length < 4) return 0;
    var con = q.length > 4 && !(q[2] < 24 && q[3] > 23 && q.length === 5 && q[4] < 60 && q[3] < 60 && q[2] !== y % 100), a = con ? (q[2] < 100 ? 2000 + q[2] : q[2]) : y, hh = con ? q[3] : q[2], mi = con ? q[4] : q[3];
    t = [[q[1], q[0]], [q[0], q[1]]].filter(function (x) { return x[0] <= 12 && x[1] <= 31; }).map(function (x) { return +new Date(a, x[0] - 1, x[1], hh, mi); }).filter(function (x) { return x < Date.now() + 864e5; });
    return t.length ? Math.max.apply(null, t) : 0;
  }
  function vieja(f, r) { if (!f.cambio || f.suave) return false; if (r.v) return r.v !== Enlace.version(f); var c = f.cambioTs, x = cuando(r.h); return !!(c && x && x + 432e5 < c || c && x && x + 6e4 < c && new Date(x).toDateString() !== new Date(c).toDateString()); }
  /* Un mensaje copiado que es de antes de lo último que se anotó de esa persona. */
  function atrasada(p, r) { var h = cuando(r.h); return !!(p && h && p.hm && h < p.hm); }
  function firma(r) { return r.h ? Leer.llano(r.n0 == null ? r.n : r.n0) + '|' + r.h + '|' + r.dice : ''; }
  /* Lo que quedaría anotado. Un mensaje escrito a mano solo cambia lo que dice: si no
     habla de cuántos son o de qué trae, eso se queda como estaba. */
  function junta(p, r) {
    var o = { r: r.r, a: r.a, k: r.k, u: r.u ? 1 : 0, t: (r.t || []).slice(), nota: r.nota || '' };
    if (!p) return o;
    if (r.r === 'no') { o.a = p.a; o.k = p.k; o.u = p.u; o.t = p.t || []; return o; }
    if (r.enlace) return o;
    var n = p.a + p.k; if (n > 0 && ((r.sin && !r.tocada) || (r.u && n === r.a + r.k))) { o.a = p.a; o.k = p.k; o.u = p.u; }
    if (!o.t.length) o.t = (p.t || []).slice(); if (!o.nota) o.nota = p.nota || ''; return o;
  }
  /* Quien avisa que no viene deja de contar como llegado. */
  function noVino(p) { delete p.ya; delete p.yaD; delete p.eraR; delete p.eraV; }
  function anota(f, r, p) {
    if (p !== 0) p = p || quien(f, r); if (p && r.enlace !== undefined && r.g && p.g === r.g && r.ts && p.ts && r.ts < p.ts) return null;
    if (!p) { p = { id: Enlace.id(6) }; f.inv.push(p); }
    if (r.g) p.g = r.g; if (!p.n || (r.n.length > p.n.length && llanoN(r.n) !== llanoN(p.n))) p.n = r.n; var o = junta(p.r && p.r !== '?' ? p : null, r); p.r = o.r; p.a = o.a; p.k = o.k; p.u = o.u; p.t = o.t; p.nota = o.nota; if (r.ts) p.ts = r.ts; var hm = cuando(r.h); if (hm) p.hm = Math.max(p.hm || 0, hm); if (vieja(f, r) && r.r !== 'no') p.viejo = true; else delete p.viejo; delete p.man; if (p.r !== 'si') noVino(p);
    return p;
  }
  raiz.Datos = { todo: todo, guarda: guarda, foto: foto, mia: mia, una: una, cuenta: cuenta, cosas: cosas, pone_al_dia: pone_al_dia, borrador: borrador, parecido: parecido, quien: quien, anota: anota, noVino: noVino, junta: junta, posibles: posibles, firma: firma, atrasada: atrasada, nombreN: nombreN, igual: igual };
})(window);
