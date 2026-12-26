/* Entiende lo que se copia de WhatsApp: respuestas con enlace y también mensajes
   escritos a mano ("Sí vamos, somos 4"). Si no está claro cuántos son, lo dice (duda);
   si no entiende el mensaje, lo devuelve sin respuesta (r: '') para que decida la persona. */
(function (raiz) {
  'use strict';
  var NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20,
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, '한': 1, '두': 2, '세': 3, '네': 4, '다섯': 5, '여섯': 6, '일곱': 7, '여덟': 8 };
  var N = '(\\d{1,3}|' + Object.keys(NUM).sort(function (a, b) { return b.length - a.length; }).join('|') + ')(?!\\w|:\\d)';
  function n(x) { return x == null ? 0 : Math.min(200, NUM[x] || parseInt(x, 10) || 0); }
  function llano(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[\u2018\u2019\u00b4]/g, "'").toLowerCase(); }
  function re(s) { return new RegExp(s); }

  /* "[26/12, 2:55 p. m.] Ana: hola"  ·  "26/12/26, 14:55 - Ana: hola" */
  var CAB = /^[\u200e\u200f\u202a-\u202e]*\[?\s*(?:\d{1,4}[\/.\-]\s?\d{1,2}(?:[\/.\-]\s?\d{1,4})?\.?|\d{1,2}:\d\d)[^\]\n]{0,32}?(?:\]|\s-)\s*[\u200e\u200f]*(.*)$/;
  var AJENO = /omitid[oa]|omitted|생략|<media|multimedia|se elimin|eliminaste|deleted this message|cifrad|encrypted|암호화|se unio|joined|\banadi|anadio|creo (el|este) grupo|cambio (el|la|su) |llamada (perdida|de voz)|missed (voice|video)/;
  function mensajes(t) {
    var out = [], hora = false, act = null;
    String(t).split(/\r?\n/).forEach(function (l) {
      var m = CAB.exec(l), p;
      if (m) {
        hora = true; p = /^~?\s*([^:\n]{1,60}):\s?(.*)$/.exec(m[1]);
        if (p) out.push(act = { n: p[1].trim(), t: p[2] }); else act = null;
      } else if (hora) { if (act) act.t += '\n' + l; }
      else if (l.trim()) {
        p = /^\s*([^:]{2,40}):\s+(.+)$/.exec(l);
        if (p && !/https?$/i.test(p[1])) out.push(act = { n: p[1].trim(), t: p[2] }); else if (act && /#[ri]=|https?:/.test(l)) act.t += '\n' + l; else out.push(act = { n: '', t: l });
      }
    });
    return out.filter(function (m) { return m.t.trim() && !AJENO.test(llano(m.t)); });
  }
  function sentido(txt) {
    var s = ' ' + llano(txt).replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ') + ' ';
    /* Frases con "no" que quieren decir que sí o que no dicen nada. */
    s = s.replace(/no (hay|es) (ningun )?(problema|pena|clavo)|no (se|te) preocup\w+|no tenga pena|no worries|no problem/g, ' ')
      .replace(/no me (lo|la) (pierdo|perderia|voy a perder)( por nada)?|no (te |le |les |me |nos )?(voy|vamos) a (faltar|fallar)|no (falto|faltamos|faltare|faltaremos|fallo|fallamos)|sin falta|wouldn'?t miss it/g, ' voy ');
    var preg = /\?/.test(s);
    if (/tal ?vez|quizas?|a ver si|dejeme ver|dejame ver|deje veo|\bno se\b|(te|le|les) (aviso|confirmo|digo)|confirm\w* (manana|luego|despues|mas tarde|el |en )|depende|(tengo|hay) que ver|voy a ver|vamos a ver|\bsi (puedo|podemos|me da|nos da|logro|logramos|me dan|nos dan)\b|maybe|not sure|might|let you know|i'll see|아마|모르겠|봐서|확실하지|나중에 알려/.test(s)) return 'tal';
    if (/\bno (puedo|podemos|podre|podremos|voy|vamos|ire|iremos|llego|llegamos|llegare|llegaremos|creo|me|nos|asist\w+|alcanz\w+)\b|^\W*no\b|imposible|tengo (otro|un) (compromiso|evento|viaje)|voy a estar (fuera|trabajando|de viaje)|can'?t\b|cannot|won'?t|not (coming|going)|unable|못\s?(가|갈|간)|어려울|힘들|불참/.test(s)) return 'no';
    if (preg && !/\bsi+\b|claro|confirm|yes|갈게|참석/.test(s)) return '';
    if (/\bsi+p?\b|claro|con (mucho )?gusto|cuent[ea]n? con|conta con|confirm(o|ado|amos)|\bvoy\b|\bvamos\b|\bire(mos)?\b|\blleg(o|amos|are|aremos)\b|ahi (est|nos|voy|cae)|estare(mos)?\b|\bcaigo\b|\bcaemos\b|apunt[ae](me|nos)|anot[ae](me|nos)|primero dios|\bde una\b|seguro|\byes\b|\byep\b|\bsure\b|count (me|us)|be there|(i'?m|we'?re|i am|we are) (in\b|coming|going)|갈게|갑니다|가요|참석|\u{1F44D}|\u2705|\u{1F64C}/u.test(s)) return 'si';
    if (re('\\b(somos|seremos|nosotros)\\s+(?:como |los )?' + N).test(s) || re('^ (?:perdon|sorry|corrijo|mejor)?\\W*' + N + ' ?(?:personas?|adultos?|people|명)').test(s)) return 'si';
    return '';
  }
  var UNO = '(?:espos[oa]|novi[oa]|mama|papa|madre|padre|herman[oa]|pareja|marido|mujer|senora?|suegr[oa]|cunad[oa]|abuel[oa]|ti[oa]|prim[oa]|hij[oa]|nen[ea]|bebe|amig[oa]|sobrin[oa]|niet[oa]|wife|husband|partner|girlfriend|boyfriend|mom|dad|mother|father|son|daughter|brother|sister|friend)';
  var CRIO = '(?:ninos?|ninas?|patoj[oa]s?|hij[oa]s?|nen[eao]s?|chiquitos?|bebes?|kids?|children|child|아이|애들)';
  function gente(txt) {
    var s = ' ' + llano(txt).replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ') + ' ', m, k = 0, a = 0, tot = 0;
    /* Lo que no son personas: horas, carros, minutos. */
    s = s.replace(re(N + ' ?(?:horas?|hrs?|h\\b|min\\w*|carros?|motos?|pm\\b|am\\b|p\\. ?m|a\\. ?m|cajas?|bolsas?|libras?|docenas?|dias?|cars?|hours?)'), ' ').replace(re('a las? ' + N), ' ').replace(/\b(?:un|una) (?:beso|abrazo|gusto|placer|rato|momento)/g, ' ');
    if ((m = re('(?:^|\\W)' + N + ' ?' + CRIO).exec(s)) || (m = /(?:아이|애)\s?(\d{1,2}|한|두|세|네)\s?명/.exec(s))) k = n(m[1]);
    if ((m = re('(?:^|\\W)' + N + ' ?(?:adultos?|grandes|adults?)').exec(s)) || (m = /(?:어른|성인)\s?(\d{1,2}|한|두|세|네)\s?명/.exec(s))) a = n(m[1]);
    if (a) return { a: a, k: k, claro: true };
    if ((m = re('(?:^|\\W)' + N + ' ?(?:personas?|people|of us|en total)').exec(s)) || (m = /(\d{1,3}|한|두|세|네|다섯|여섯|일곱|여덟)\s?명/.exec(s)) ||
        (m = re('(?:somos|seremos|seriamos|nosotros|vamos|iremos|llegamos|llegaremos|caemos|estaremos|estamos|ir|llegar|ser|we are|we\'?re)\\s+(?:a (?:ir|llegar|ser) )?(?:como |unos |los |las |todos los )?' + N).exec(s)) ||
        (m = re('(?:\\blos|\\blas|\\ball) ' + N + '(?! ?' + CRIO + ')').exec(s)) || (m = re('(?:\\bsi+|\\byes|confirm\\w+|claro|\u2705|\u{1F44D}|apunt\\w+ con|anot\\w+ con|apunt\\w+|count us in|perdon|mejor)\\W{0,4}(?:con )?' + N).exec(s))) tot = n(m[1]);
    if (tot > 0) {
      if (re('^[^.]{0,3} y mi ' + UNO).test(s.slice(m.index + m[0].length))) tot++;
      if (k && k < tot) return { a: tot - k, k: k, claro: true };
      return { a: tot, k: 0, claro: true };
    }
    /* Familia nombrada: "mi esposa, los 2 nenes y yo", "yo y mis papás". */
    var fam = (s.match(new RegExp('\\b(?:mi|my) ' + UNO, 'g')) || []).length + (/\b(mis (papas|padres|suegros|abuelos)|my parents)\b/.test(s) ? 2 : 0) + (/(남편|아내|와이프|여자친구|남자친구)/.test(s) ? 1 : 0);
    var vago = /\bmis (hij|nen|nin|herman|prim|patoj|ti[oa]s|sobrin)|toda la familia|la familia|todos|with the kids|가족|아이들/.test(s) && !k;
    var plural = /\b(vamos|llegamos|iremos|llegaremos|estaremos|caemos|nosotros|nos vemos|cuenten? con nosotros|conta con nosotros|confirmamos|apuntenos|anotenos|we|us)\b/.test(s);
    return { a: 1 + fam, k: k, claro: !vago && !(plural && !fam && !k) };
  }
  function traen(txt) {
    var m = /(?:llev(?:o|amos|are|aremos|aré)|traig(?:o)|pongo|ponemos)\s+(?:yo\s+)?(?:el |la |los |las |un |una |unos |unas )?([^\n.,;!?]{3,40})/i.exec(txt) || /(?:i['’]?ll|we['’]?ll|can) bring\s+(?:the |a |some )?([^\n.,;!?]{3,40})/i.exec(txt) || /([^\s,.!?]{1,12}?)[은는을를]?\s?(?:가져갈게|가져갑니다|가져가)/.exec(txt);
    if (!m) return [];
    var c = m[1].trim(); if (/^(a )?(mis?|nuestr\w+|my) /i.test(c)) return [];
    c = c.replace(/\s+(para|a) (la|el|todos).*$/i, '').trim();
    return c ? [c] : [];
  }
  /* -> [{enlace:true, ...respuesta}] o [{n, r, a, k, t, dice, duda}] ; r '' = no se entendió */
  function leer(t) {
    var orden = [], por = {}, ms = mensajes(t);
    function pone(k, x) { if (!(k in por)) orden.push(k); por[k] = x; }
    ms.forEach(function (m, i) {
      var c = /#r=([A-Za-z0-9_-]{8,})/.exec(m.t), k = m.n ? 'n' + llano(m.n) : 's' + i, r;
      if (c) {
        r = raiz.Enlace.leerRespuesta(c[1]);
        if (r) { r.enlace = true; if (!m.n) k = 'g' + r.ev + r.g; var v = por[k]; if (v && v.enlace && v.g !== r.g) k = 'g' + r.ev + r.g; if (!(por[k] && por[k].enlace && por[k].ts > r.ts)) pone(k, r); return; }
      }
      if (/#i=/.test(m.t)) return;
      var s = sentido(m.t), antes = por[k], dice = raiz.Enlace.limpio(m.t, 90);
      if (!s) { if (!antes && !/\?\s*$/.test(m.t.trim())) pone(k, { n: raiz.Enlace.limpio(m.n, 60), r: '', a: 1, k: 0, t: [], dice: dice }); return; }
      var g = s === 'no' ? { a: 0, k: 0, claro: true } : gente(m.t), l = s === 'no' ? [] : traen(m.t);
      /* Un segundo mensaje sin número no baja la cuenta que ya había dado. */
      if (antes && antes.r === s && antes.r !== 'no' && !/\d/.test(m.t) && g.a + g.k <= antes.a + antes.k) { if (l.length) antes.t = l; if (!antes.duda) return; }
      if (antes && antes.enlace) { antes.r = s; antes.a = g.a; antes.k = g.k; if (l.length || s === 'no') antes.t = l; antes.ts = 0; antes.dice = dice; antes.duda = !g.claro; antes.nota = ''; return; }
      pone(k, { n: raiz.Enlace.limpio(m.n, 60), r: s, a: g.a, k: g.k, t: l.length ? l : antes && s !== 'no' ? antes.t : [], dice: dice, duda: !g.claro });
    });
    return orden.map(function (k) { return por[k]; });
  }
  raiz.Leer = { leer: leer, llano: llano, mensajes: mensajes, sentido: sentido, gente: gente };
})(typeof window === 'undefined' ? globalThis : window);
