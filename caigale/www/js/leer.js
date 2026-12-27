/* Entiende lo que se copia de WhatsApp: respuestas con enlace y también mensajes
   escritos a mano ("Sí vamos, somos 4"). Solo da por seguro lo que entiende completo:
   con excepciones, acompañantes sin contar o contradicciones, propone y marca duda;
   si no entiende el mensaje, lo devuelve sin respuesta (r: '') para que decida la persona. */
(function (raiz) {
  'use strict';
  var NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20,
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, '한': 1, '두': 2, '세': 3, '네': 4, '다섯': 5, '여섯': 6, '일곱': 7, '여덟': 8 };
  var N = '(\\d{1,3}|' + Object.keys(NUM).sort(function (a, b) { return b.length - a.length; }).join('|') + ')(?!\\w|:\\d)';
  function n(x) { return x == null ? 0 : Math.min(999, NUM[x] || parseInt(x, 10) || 0); }
  function llano(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[\u2018\u2019\u00b4]/g, "'").toLowerCase(); }
  /* Para nombres la ñ sí cuenta: Toño no es Tono. */
  function nombre(s) { return llano(String(s).normalize('NFC').replace(/ñ/gi, '\u0001')).replace(/\u0001/g, 'ñ').replace(/\s+/g, ' ').trim(); }
  function re(s) { return new RegExp(s); }

  /* "[26/12, 2:55 p. m.] Ana: hola"  ·  "26/12/26, 14:55 - Ana: hola" */
  var CAB = /^[\u200e\u200f\u202a-\u202e]*\[?\s*(?:\d{1,4}[\/.\-]\s?\d{1,2}(?:[\/.\-]\s?\d{1,4})?\.?|\d{1,2}:\d\d)[^\]\n]{0,32}?(?:\]|\s-)\s*[\u200e\u200f]*(.*)$/;
  var AJENO = /omitid[oa]|omitted|생략|<media|multimedia|se elimin|elimin\w+ este|eliminaste|deleted this message|cifrad|encrypted|암호화|se unio|joined|\banadi|anadio|creo (el|este) grupo|cambio (el|la|su) |llamada (perdida|de voz)|missed (voice|video)/;
  /* "tía Marta sí viene con sus 3 hijos": el nombre va antes de la respuesta, sin dos puntos. */
  function renglon(l) {
    var m = /^\s*([\p{L}][\p{L}'.]*(?: [\p{L}][\p{L}'.]*){0,4}?),?\s+((?:s[ií]|no|tal vez|quiz[aá]s?|vienen?|van?|llegan?|yes|maybe|is coming|can't|can’t)(?=[\s.,!]|$).*)$/iu.exec(l);
    if (!m || /^(?:yo|nosotr\w+|ahi|aqui|alla|creo|claro|que|pues|ya|gracias|hola|buen\w*|much\w*|ok|okay|dale|por|para|eso|asi|con|en|al?|si|no|tal|quizas?|como|cuando|donde|todos|ellos|ellas|el (?:si|no)|igual|tambien|entonces|perfecto|we|i|they|it|so|of|sure|hi|hey|maybe)\b/.test(llano(m[1]).trim()) || COLA.test(llano(m[1]))) return null;
    return { n: m[1].replace(/\s+(?:tambi[eé]n|ya|s[ií])$/i, '').trim(), o: l.trim(), t: m[2].replace(/\bvienen\b|\bvan\b|\bllegan\b/gi, 'vamos').replace(/\b(?:viene|va|llega)\b/gi, 'voy').replace(/\bsus\b/gi, 'mis').replace(/\bsu\b/gi, 'mi').replace(/^is coming/i, 'yes, coming') };
  }
  /* "Ana si vamos 5, Chepe no puede, Lupita somos 3": cada pedazo trae su nombre y su respuesta. */
  function porComas(l) {
    if (/https?/.test(l)) return null; var q = l.split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean), out = []; if (q.length < 2) return null;
    for (var i = 0; i < q.length; i++) {
      var o = renglon(q[i]), v = o ? null : varias(q[i]), m = o || v ? null : /^([\p{L}][\p{L}'.]*(?: [\p{L}][\p{L}'.]*){0,3}?)\s+((?:somos|vamos|llegamos)\s+\S.*)$/iu.exec(q[i]);
      if (o) out.push(o); else if (v) out = out.concat(v); else if (m && !COLA.test(llano(m[1])) && !/^(?:yo|nosotr\w+|al|ya|solo|total|mejor|perdon\w*|disculp\w*|primero|entonces|que|pues|bueno|mi|mis|claro|creo|hoy|manana|aqui|ahi)\b/.test(llano(m[1]))) out.push({ n: m[1].trim(), t: m[2], o: q[i] }); else return null;
    }
    return out;
  }
  /* "doña Marta 3, el muchacho del agua también viene": varias personas en un renglón. */
  function varias(l) {
    if (/[:?]|https?/.test(l)) return null;
    var q = l.split(/[,;]| y (?=[^,;]*\b(?:vienen?|van?|llegan?)\b)/).map(function (x) { return x.trim(); }).filter(Boolean), out = []; if (!q.length) return null;
    for (var i = 0; i < q.length; i++) {
      var m = /^([\p{L}][\p{L}'. ]{1,50}?)\s+(?:con\s+)?(\d{1,2})$/u.exec(q[i]), v = /^([\p{L}][\p{L}'. ]{1,50}?)\s+(?:tambi[eé]n\s+|s[ií]\s+|yes\s+)?(no\s+(?:puede|viene|va|llega)|viene|llega)$/iu.exec(q[i]);
      if (m && !sentido(m[1]) && !COLA.test(llano(m[1]))) out.push({ n: m[1], t: 'somos ' + m[2], o: q[i] });
      else if (v && !COLA.test(llano(v[1])) && !/^(?:el|ella|mi \w+|si|no|ya|creo|quien|ahi|aqui|que)$/.test(llano(v[1]).trim())) out.push({ n: v[1].replace(/\s+(?:tambi[eé]n|s[ií])$/i, ''), t: /^no/i.test(v[2]) ? 'no puedo' : 'sí voy', o: q[i] });
      else return null;
    }
    return out;
  }
  var COLA = /^\s*(?:manana|hoy|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|lunes|martes|miercoles|jueves|viernes|sabado|domingo|fiesta|la fiesta|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|total|en total|personas|adultos|ninos|today|tomorrow|party)\s*$|\b(?:y|con|de|a|las?|el|zona|mesa|dia|somos|vamos|son|van?|vienen?|llegan?|and|with|to|at)$/;
  function mensajes(t) {
    var vs, vk, out = [], hora = false, act = null;
    String(t).split(/\r?\n/).forEach(function (l) {
      l = l.replace(/\b(somos|vamos|llegamos)(\d)/gi, '$1 $2');
      var m = CAB.exec(l), p;
      if (m) {
        hora = true; p = /^~?\s*([^:\n]{1,120}):\s?(.*)$/.exec(m[1]);
        if (p) out.push(act = { n: p[1].trim(), t: p[2], h: l.slice(0, l.length - m[1].length).replace(/[^\d]+/g, '.') }); else act = null;
      } else if (hora) { if (act) act.t += '\n' + l; }
      else if (l.trim()) {
        p = /^\s*([^:]{2,120}):\s+(.+)$/.exec(l);
        if (p && !/https?$/i.test(p[1])) out.push(act = { n: p[1].trim(), t: p[2] }); else if (act && /#[ri]=|https?:/.test(l)) act.t += '\n' + l;
        else if ((p = /^\s*([\p{L}][\p{L}'. ]{1,50}?)\s*[,=-]\s*(\d{1,2})\s*$/u.exec(l)) && !sentido(p[1]) && !COLA.test(llano(p[1]))) out.push(act = { n: p[1].trim(), t: 'somos ' + p[2], o: l.trim() });
        else if ((vs = porComas(l) || varias(l))) { for (vk = 0; vk < vs.length; vk++) out.push(vs[vk]); act = null; }
        else out.push(act = renglon(l) || { n: '', t: l });
      }
    });
    return out.filter(function (m) { return m.t.trim() && !AJENO.test(llano(m.t)); });
  }
  /* "vamos 2, no llevo nada": ese "no" habla de cosas, no de si vienen. */
  var SINLLEVAR = /[,;.]?\s*(?:\b(?:pero|y|but|and)\s+)?(?:\b(?:yo|i|we)\s+)?(?:\bno\s+(?:creo que\s+)?(?:(?:puedo|podemos|podr[eé]|podremos|voy a|vamos a)\s+)?(?:llev|traig|traer)[a-zé]*|\b(?:can['’]?t|won['’]?t|cannot|not)\s+(?:be\s+)?(?:able to\s+)?bring(?:ing)?)(?!\s+(?:a|al|mis?|my|carro|car|nin[a-z]*|niñ[a-z]*|kids|the kids|him|her)\b)(?![a-zé])[^,.;\n]*?(?=\s+(?:pero|y|but|and)\s+(?:s[ií]|vamos|voy|somos|llegamos|llego|we|i)\b|[,.;\n]|$)/gi;
  function giros(s) {
    return s.replace(/\bno (?:voy|vamos|llego|llegamos|ire|vengo|llegare) (?:sol[oa]s?|alone)\b/g, ' voy ').replace(/no (hay|es) (ningun )?(problema|pena|clavo)|no (se|te) preocup\w+|no tenga pena|no worries|no problem/g, ' ')
      .replace(/no me (lo|la) (pierdo|perderia|voy a perder)( por nada)?|no (te |le |les |me |nos )?(voy|vamos) a (faltar|fallar)|no (falto|faltamos|faltare|faltaremos|fallo|fallamos)|sin falta|wouldn'?t miss it|can'?t wait( to \w+)?/g, ' voy ');
  }
  function sentido(txt) {
    /* Condiciones y preguntas que voltean el sentido. */
    var c = ' ' + llano(txt) + ' ';
    if (/no se (?:va a poder|puede|podra)|\bestar(?:e|emos) de viaje|out of town|siempre no (?:voy|vamos)|\bnot? from (?:me|us)\b|a no from|si pudiera/.test(c)) return 'no';
    if (/\bcomo no (?:voy|vamos)\b|\bcomo no[,!. ]*$/.test(c)) return 'si';
    if (/\bsi no (?:llueve|hay|pasa|me|nos|tengo|se)\b|\bif (?:i|we|it|my)\b|(?:끝나|되|괜찮으|안 오|있으)면/.test(c)) return 'tal';
    if (/no se (?:va a poder|puede|podra)|\bfuera del? (?:pais|la ciudad)\b|wouldn'?t be able|won'?t be able/.test(c)) return 'no';
    if (/당연히 가|꼭 가/.test(c)) return 'si';
    if (/there (?:will|'ll) be \w+ of us/.test(c) || /\b(?:it'?s|it'?ll be|we'?re|now)\s+(?:just |only |now )?(?:\d{1,2}|two|three|four|five|six|seven|eight|nine|ten) of us\b|^\W*(?:we'?re|we are) \d{1,2} (?:adults?|people)\b/.test(c) && !/n'?t\b|\bnot?\b|maybe|\bif\b|\?/.test(c)) return 'si';
    var s = ' ' + llano(txt).replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ') + ' ';
    /* Frases con "no" que quieren decir que sí o que no dicen nada. */
    s = giros(s);
    if (/cuant[oa]s (vienen|van|llegan|son|somos|seremos|seran|llegaran)|how many/.test(s)) return '';
    var preg = /\?/.test(s);
    if (/tal ?vez|quizas?|a ver si|dejeme ver|dejame ver|deje veo|\bno se\b|(te|le|les) (aviso|confirmo|digo)|confirm\w* (manana|luego|despues|mas tarde|el |en )|depende|no es seguro|no estoy segur|(creo|espero) que si|a lo mejor|puede que|(tengo|hay) que ver|voy a ver|vamos a ver|\bsi (puedo|podemos|me da|nos da|logro|logramos|me dan|nos dan)\b|maybe|not sure|might|let you know|i'll see|아마|모르겠|봐서|확실하지|나중에 알려/.test(s)) return 'tal';
    if (/\bno (puedo|podemos|podre|podremos|voy|vamos|ire|iremos|llego|llegamos|llegare|llegaremos|creo|me|nos|asist\w+|alcanz\w+)\b|^\W*no\b|imposible|tengo (otro|un) (compromiso|evento|viaje)|voy a estar (fuera|trabajando|de viaje)|can'?t\b|cannot|won'?t|not (coming|going)|unable|\bnel\b|못\s?(가|갈|간)|어려[울운워]|어렵|힘들|불참/.test(s)) return 'no';
    if (preg && !/\bsi+\b|claro|confirm|yes|갈게|참석/.test(s)) return '';
    if (/\bsi+p?\b|claro|con (mucho |todo )?gusto|\bvan \d|\basistir(?:e|emos)\b|\basistimos\b|\bpong(a|an)(me|nos)\b|\bcabal\b|\bsimon\b|cuent[ea]n? con|conta con|confirm(o|ad[oa]s?|amos)|\bvoy\b|\bvamos\b|\bire(mos)?\b|\blleg(o|amos|are|aremos)\b|(?:ahi|alli) (est|nos|voy|cae)|estare(mos)?\b|\bcaigo\b|\bcaemos\b|apunt[ae](me|nos)|anot[ae](me|nos)|primero dios|\bde una\b|seguro|\bye+s+\b|\bye+p+\b|\byea+h*\b|\bsure\b|count (me|us)|be there|(i'?m|we'?re|i am|we are) (in\b|coming|going)|^\W*coming\b|갈게|갑니다|가요|참석|\u{1F44D}|\u2705|\u{1F64C}/u.test(s)) return 'si';
    if (re('\\b(somos|seremos|nosotros)\\s+(?:como |los )?' + N).test(s) || re('^ (?:perdon|sorry|corrijo|mejor)?\\W*' + N + ' ?(?:personas?|adultos?|people|명)').test(s)) return 'si';
    return '';
  }
  var UNO = '(?:(?:herman|prim|sobrin|niet|hij|amig|novi|abuel|ti|espos)(?:c?it)[oa]|espos[oa]|novi[oa]|mama|papa|madre|padre|herman[oa]|pareja|marido|mujer|senora?|suegr[oa]|cunad[oa]|abuel[oa]|ti[oa]|prim[oa]|hij[oa]|amig[oa]|sobrin[oa]|niet[oa]|wife|husband|partner|girlfriend|boyfriend|mom|dad|mother|father|son|daughter|brother|sister|friend)';
  var CRIO = '(?:ninos?|ninas?|patoj[oa]s?|hij[oa]s?|nen[eao]s?|chiquitos?|bebes?|pequen[oa]s?|chiqui(?:ll|t)?[oa]s?|kids?|children|child|아이|애들)';
  var GENTES = '(?:cuat[ea]s?|compas?|compañer[oa]s?|companer[oa]s?|amig[oa]s?|prim[oa]s?|herman[oa]s?|sobrin[oa]s?|niet[oa]s?|personas?|invitad[oa]s?|acompanantes?|gente|patoj[oa]s?|ninos?|ninas?|hij[oa]s?)';
  function limpia(txt) {
    var s = ' ' + llano(txt).replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ') + ' ';
    /* Lo que llevan no se cuenta como gente: "llevo el pastel de 3 pisos". */
    return s.replace(/\b(?:llev(?:o|amos|are|aremos)|traigo|pongo|ponemos)\b(?! (?:a |mis? |con |(?:un|una|dos|tres|cuatro|cinco|seis|\d{1,2}) (?:cuat[ea]s?|compas?|companer[oa]s?|amig[oa]s?|prim[oa]s?|herman[oa]s?|sobrin[oa]s?|niet[oa]s?|personas?|invitad[oa]s?|acompanantes?|patoj[oa]s?|ninos?|ninas?|hij[oa]s?)\b))[^,.;!]*?(?=[,.;!]|$| y (?:somos|vamos|voy|llego|llegamos)\b)/g, ' ');
  }
  function gente(txt) {
    var s = limpia(txt), m, k = 0, a = 0, tot = 0;
    s = s.replace(new RegExp('\\b(?:pero |y |but )?(?:(?:mi|my) ' + UNO + '|mis (?:papas|padres|suegros|abuelos|hijos|ninos|patojos)|my (?:parents|kids)) (?:ya )?(?:no (?:creo que )?(?:va a |van a )?(?:pued|pod|va\\b|van\\b|ira|vien|lleg|quier|asist)\\w*|(?:can\'?t|won\'?t|cannot|isn\'?t|is not)\\b(?: (?:come|make it|coming))?)', 'g'), ' ');
    s = s.replace(re('\\bya no (?:somos|vamos|seremos|llegamos) ' + N), ' ').replace(/\b\d{1,2}:\d{2}\b(?: ?[ap]\.? ?m\b\.?)?/g, ' ')
      .replace(/\b(?:pregunt\w+|avis\w+|dig[oa]|permiso|habl\w+|consult\w+)(?: (?:con|a|de|primero|antes))* (?:mis?|my) \w+/g, ' ');
    /* Lo que no son personas: horas, carros, minutos. */
    s = s.replace(re(N + ' ?(?:horas?|hrs?|h\\b|min\\w*|carros?|motos?|pm\\b|am\\b|p\\. ?m|a\\. ?m|cajas?|bolsas?|libras?|docenas?|dias?|cars?|hours?)'), ' ').replace(re('a las? ' + N), ' ').replace(/\b(?:un|una) (?:beso|abrazo|gusto|placer|rato|momento)/g, ' ');
    /* "저희 둘이", "아이 둘": en coreano el número va detrás y sin 명. */
    s = s.replace(/(둘|셋|넷)(?=이서|이요|이랑|이|서|랑|하고|과|\s|,|$)/g, function (x) { return { '둘': '2', '셋': '3', '넷': '4' }[x] + '명'; });
    if ((m = re('(?:^|\\W)' + N + ' ?(?:(?:de (?:ellos|esos|los cuales|nosotros)|of (?:them|us|those)),? )?(?:(?:son|seran|are|will be) )?' + CRIO).exec(s)) || (m = /(?:아이|애)\s?(\d{1,2}|한|두|세|네)\s?명/.exec(s))) k = n(m[1]);
    if (!k) k = (s.match(/\b(?:el|la|mi|un|una|con|my|the) (?:nen[ea]|nin[oa]|bebe|bebita?o?|patoj[oa]|chiquit[oa]|baby|kid)\b/g) || []).length;
    if ((m = re('(?:^|\\W)' + N + ' ?(?:adultos?|grandes|adults?)').exec(s)) || (m = /(?:어른|성인)\s?(\d{1,2}|한|두|세|네)\s?명/.exec(s))) a = n(m[1]);
    if (a) return { a: a, k: k, claro: true, exp: true, partes: true, fin: 0 };
    if (k && /(남편|아내|와이프|여자친구|남자친구)(?:이?랑|하고|과|와)/.test(s)) return { a: 2, k: k, claro: true, exp: true, partes: true, fin: 0 };
    /* "15 y 3 patojos" */
    if ((m = re('(?:^|\\W)(?:(?:somos|vamos|seremos) )?' + N + ' ?(?:y|mas|\\+|and) ' + N + ' ?' + CRIO).exec(s))) return { a: n(m[1]), k: n(m[2]), claro: !/\b(?:somos|vamos|seremos)\b/.test(m[0]), exp: true, partes: true, fin: 0 };
    if ((m = re('(?:^|\\W)' + N + ' ?(?:personas?|people|of us|en total)').exec(s)) || (m = /(\d{1,3}|한|두|세|네|다섯|여섯|일곱|여덟)\s?명/.exec(s)) ||
        (m = re('(?:somos|seremos|seriamos|nosotros|vamos|iremos|llegamos|llegaremos|caemos|estaremos|estamos|ir|llegar|ser|we are|we\'?re)\\s+(?:a (?:ir|llegar|ser) )?(?:como |unos |los |las |todos los )?' + N).exec(s)) ||
        (m = re('(?:asistencia|asistencia de|reserv\\w+|confirm\\w+|there will be|apart\\w+) (?:para |de |a |for )?' + N).exec(s)) || (m = re('(?:\\blos|\\blas|\\ball) ' + N + '(?! ?' + CRIO + ')').exec(s)) || (m = re('(?:\\bsi+|\\byes|confirm\\w+|claro|\u2705|\u{1F44D}|apunt\\w+ con|anot\\w+ con|apunt\\w+|count us in|perdon|mejor)\\W{0,4}(?:con )?' + N).exec(s))) tot = n(m[1]);
    /* Si se corrige en el mismo mensaje, vale el último número: "éramos 5 pero solo vamos 3". */
    var co = re('(?:\\bsolo (?:vamos |somos |llegamos )?|o sea,? |\\bahora (?:somos )?|now it\'?s |mejor )' + N).exec(s) || /했는데.*?(\d{1,2}|한|두|세|네|다섯)\s?명/.exec(s);
    if (co && tot) { tot = n(co[1]); k = 0; } else if (co && !tot) { tot = n(co[1]); m = co; }
    /* "llevo 2 cuates": son gente. */
    if (!tot && !k && (m = re('\\bllev(?:o|are)\\s+' + N + ' ' + GENTES).exec(s))) return { a: n(m[1]) + 1, k: 0, claro: false, u: 1 };
    if (!tot && !k && /\b(?:voy|llego|ire|llegare|vengo)\b[^,.\d]{0,12}\bsol(?:o|a|ito|ita)\b(?! (?:por|un|una|con|a)\b)/.test(s) && !/\bno (?:voy|llego|ire|llegare|vengo)\b/.test(s)) return { a: 1, k: 0, claro: true, exp: true };
    if (!tot && !k && (/\b(?:just|only) (?:me|myself)\b(?! (?:and|plus|with|\+|&))/.test(s) || /\bsol(?:o|ito|ita) yo\b(?! (?:y|con|mas|\+|no)\b)/.test(s) && !/\b(?:con|y) (?:mi|mis|el|la|los|las|un|una)\b/.test(s)) && !/\b(?:and|plus|with) (?:my|a|the|\d)|n'?t\b|\bnot\b/.test(s)) return { a: 1, k: 0, claro: true, exp: true };
    /* "llego con 3": quien escribe más tres. */
    if (!tot && !k && (m = re('\\b(?:llego|voy|ire|llegare|asistire|caigo|cuent\\w+ conmigo|coming|yo)\\b[^.,\\d]{0,14}\\b(?:con|with|y|mas) (?:mis |los |las |otr[oa]s )?' + N).exec(s))) return { a: n(m[1]) + 1, k: 0, claro: false, u: 1 };
    if (tot > 0) {
      var fin = m.index + m[0].length, c = limpia(txt).indexOf(m[0].trim());
      if (re('^[^.]{0,3} y mi ' + UNO).test(s.slice(fin))) tot++;
      fin = c < 0 ? 0 : c + m[0].trim().length;
      if (k && k < tot) return { a: tot - k, k: k, claro: true, exp: true, partes: true, fin: fin };
      return { a: tot, k: 0, claro: true, exp: true, fin: fin, u: tot > 1 };
    }
    /* "mi esposo y mis 3 nietos": los nietos se suman, sin suponer si son niños. */
    var otr = re('(?:^|\\W)(?:mis |los |las |my )?' + N + ' (?:niet|sobrin|prim|herman|amig|cunad|compa|grandkid|cousin|friend|niece|nephew)').exec(s), mas = otr ? n(otr[1]) : 0;
    /* Familia nombrada: "mi esposa, los 2 nenes y yo", "yo y mis papás". */
    var fam = (s.match(new RegExp('\\b(?:mi|my) ' + UNO, 'g')) || []).length + (s.match(/\b(?:y|con|and) (?:el |la |the )?(?:yerno|nuera|suegr[oa]|espos[oa]|novi[oa]|cunad[oa]|abuel[oa]|marido|mujer)\b/g) || []).length + (/\b(mis (papas|padres|suegros|abuelos)|my parents)\b/.test(s) ? 2 : 0) + (/(남편|아내|와이프|여자친구|남자친구|부부)/.test(s) ? 1 : 0);
    /* "Yo no voy pero mi esposa sí": quien escribe no se cuenta. */
    if (fam && !k && /\byo no\b|\bno (?:voy|puedo|llego|podre|ire)\b(?! sol)|\bi (?:can'?t|won'?t|cannot)\b/.test(s)) return { a: fam, k: 0, claro: false, u: 0 };
    var vago = /\bmis (hij|nen|nin|herman|prim|patoj|ti[oa]s|sobrin)|toda la familia|la familia|todos|with the kids|가족|아이들/.test(s) && !k;
    var plural = /\b(vamos|llegamos|iremos|llegaremos|estaremos|caemos|nosotros|nos vemos|cuenten? con nosotros|conta con nosotros|confirmamos|apuntenos|anotenos|we|us)\b/.test(s);
    return { a: 1 + fam + mas, k: k, claro: !mas && !vago && !(plural && !fam && !k), u: mas && !k ? 1 : fam && !k && /\b(?:mi|my) (?:herman|prim|sobrin|niet|hij|amig|son|daughter|brother|sister|friend)/.test(s) ? 1 : 0, sin: !fam && !k && !vago && !/\d/.test(s), cero: /\b(?:somos|vamos|seremos|llegamos) (?:0|cero)\b|\d[.,]\d{3}\b|\b\d{4,}\b/.test(s) };
  }
  /* Señales de que el número puede no ser el que parece. */
  var RIESGO = /\bpero\b(?! (?:(?:llego|llegamos|voy|vamos) )?(?:un (?:poco|poquito) )?tarde)|\bya no\b|\bmenos\b|except|\bsin (?!falta|problema|pena|clavo)|\bqued(?:a|an|aria|arian)\b|\bno (?:va|van|viene|vienen|puede|pueden|llega|llegan|ira|iran|podra|podran|quiere|quieren|se)\b|\+|\beramos\b|\baunque\b|\btal ?vez\b|\bquizas?\b|si acaso|\btambien (?:va|van|llega|llegan|viene|vienen)\b|\bdocena|\bo (?:\d|dos|tres|cuatro|cinco|seis)|\d ?[-\/] ?\d|\baparte\b|\bademas\b|\bcada\b|\bbut\b|without|except|\bplus\b|못 ?[가와]|빼고|제외|\bmas o menos\b/;
  /* Palabras que no cambian la cuenta. Lo que no está aquí hace preguntar. */
  var SABIDAS = ('si fijese fijate fijense siempre solo llegar mi alegre nada todos claro sii siii sip sipi claro que por supuesto obvio cabal va pues vos simon dale ok okay perfecto excelente genial buenisimo seguro segurisimo listo lista voy vamos ir yo nosotros nosotras conmigo llego llegamos llegare llegaremos llegando ire iremos estare estaremos estar estoy estamos somos seremos caigo caemos caeremos asistire asistiremos asistimos asistencia presente presentes confirmo confirmamos confirmado confirmada confirmados confirmar cuente cuenten cuenta conta apunteme apuntenos apuntame apuntanos apunte anoteme anotenos anotame anotanos pongame pongase ponganos ahi alli alla aqui ya con y e a al de del en el la los las lo le les nos vemos me te se su sus tu un una para mucho muchos muchas todo gusto gracias invitacion invitarnos invitarme invitar tomarnos cuenta saludos saludo abrazo abrazos beso besos bendiciones bendicion buen buena buenas buenos dias tardes noches hola porfa porfavor favor primero dios quiere mediante felicidades felicitaciones honor placer jaja jajaja jeje solo solito solita sola solamente juntos juntas encantado encantada encantados personas persona gente adultos adulto grandes total servidor servidora un dia fiesta puntual puntuales temprano tarde poco poquito alegria nena nene seno mija mijo mama mano hermano hermana tia tio amiga amigo dona don comadre compadre anda bien hermosa bonita linda que perdon corrijo mejor hoy ese esa fecha ' +
    'yes yess yesss yep yeah grandes pequeno pequena pequenos pequenas chiquitos chiquitas son ellos sure i im ill we were well be there will is are am the a to at of us coming in and me my both all thanks thank you so much for inviting invite count can cant wait see just only absolutely definitely excited party people adults adult kids kid total be love would it miss hi hey confirming confirmed too great').split(' ').reduce(function (o, w) { o[w] = 1; return o; }, {});
  function desconocidas(q) { return (q.replace(/'/g, '').match(/[a-zñ]{2,}|\d+/g) || []).filter(function (w) { return !SABIDAS[w] && !/^ja[ja]+$|^si+$/.test(w); }); }
  function coreanoRaro(q) {
    q = q.replace(/(?:\d{1,2}|한|두|세|네|다섯|여섯|일곱|여덟)\s?명(?:이요|이에요|입니다|이|요)?/, ' ').replace(/(?:저희|우리|저는|저도|저|제가|네|넵|예|응|모두|다|같이|함께|총|꼭|당연히|그날|초대|감사합니다|감사해요|고마워요|고맙습니다|감사|축하해요|축하합니다|축하드려요|갈게요|갈게|갑니다|가요|갈 ?거예요|참석합니다|참석할게요|참석해요|참석|하겠습니다|할게요|봬요|만나요|봐요|때|안녕하세요|물론이죠|좋아요|기대돼요|남편이랑|남편과|아내랑|아내와|와이프랑|여자친구랑|남자친구랑)/g, ' ');
    return hay(q);
  }
  function hay(q) { return /[가-힣]/.test(q); }
  function dudoso(txt, s, g) {
    var x = limpia(txt).replace(/no se (?:va a poder|puede|podra)/g, ' '), kor = hay(x);
    if (s === 'tal') return re('\\b(?:vamos|somos|van|iremos) ' + N + '|\\byo si\\b|\\bsi (?:voy|vamos)\\b|\\+').test(x);
    if (s === 'no' && !kor) {
      /* Un "no" con otra parte que sí llega: se pregunta. */
      var sinNo = x.replace(/\b(?:no|not|can'?t|cannot|won'?t|unable)\b(?: \S+){1,3}/g, ' ');
      if (/\b(?:llego|llegamos|vamos|voy|somos|van|estaremos|estare|ire|iremos|coming)\b(?! (?:a (?:estar|viajar|trabajar)|de viaje|fuera))/.test(sinNo)) return true;
    }
    if (s === 'no') return kor ? /지만|못 ?가고|만 (?:가|갈|갑|참)|대신|바꿔/.test(x) : /\b(?:pero|but|aunque|although)\b(?=.*\b(?:va|van|voy|vamos|llega|llegan|llego|llegamos|ire|si|coming|will|can|is|are)\b)|\bsolo (?:voy|vamos|llego|somos|yo|mi)|\bsi (?:voy|vamos|llego|llegamos|ire|va|van)\b|\b(?:yo|nosotros|novi[oa]|espos[oa]|ellos) si\b|\b(?:va|van|llega|llegan|manda|mando) (?:mi|mis|la|el|los|las|a)\b|\bya no (?:vamos|somos)\b.*\d|\bmis? \w+ no\b|\b(?:somos|van) \d/.test(x);
    x = x.replace(/(?:\ba las? )?\b\d{1,2}:\d{2}\b(?: ?[ap]\.? ?m\b\.?)?/g, ' ');
    if (RIESGO.test(x) || /^\W*(?:\u{1F44D}|\u2705|\u{1F64C}|\u{1F64F})\W*$/u.test(x)) return true;
    if (kor) return /부부|둘|셋|넷|바꿔|아니|말고|아이|애들|했는데/.test(x) && !/^\D*(?:어른|성인).*(?:아이|애)/.test(x) || (!g.partes && coreanoRaro(x));
    /* Fuera lo que sí se contó; si queda una palabra desconocida o un número suelto, mejor preguntar. */
    x = giros(x).replace(new RegExp('(?:a las?|tipo) ' + N + '(?: y media)?', 'g'), ' ').replace(new RegExp(N + ' ?(?:carros?|motos?)', 'g'), ' ');
    if (g.exp) {
      var cu = x.match(new RegExp('(?:^|\\W)' + N, 'g')) || [];
      if (!g.partes && cu.length > 1) return true;
      if (/ y (?:l[ao]s?|un|una|don|dona) /.test(x) && !g.partes) return true;
      x = x.replace(/\bpara (?=\d)/, ' ');
    }
    if (!g.exp && !g.k && re('(?:^|\\W)' + N).test(x.replace(/\b(?:un|una|uno|one)\b/g, ' '))) return true;
    if (/\bno (?:voy|llego|ire|vengo|llegare) sol[oa]/.test(limpia(txt)) && !g.exp && g.a + g.k < 2) return true;
    if (g.cero || (g.sin && /^\W*(?:primero|si) dios(?: quiere| lo permite| nos presta vida)?\W*$/.test(x))) return true;
    x = x.replace(/\b(?:el|la|mi|un|una|con|my|the) (?:nen[ea]|nin[oa]|bebe|bebita?o?|patoj[oa]|chiquit[oa]|baby|kid)\b/g, ' ').replace(new RegExp('(?:\\b(?:mis|los|las|my|sus) )?(?:\\d+|\\b(?:' + Object.keys(NUM).filter(function (k) { return /^[a-z]+$/.test(k); }).join('|') + ')\\b) ?(?:' + CRIO + '\\b)?', 'g'), ' ').replace(new RegExp('\\b(?:mi|my) ' + UNO + '\\b', 'g'), ' ').replace(/\bmis (?:papas|padres|suegros|abuelos)\b|\bmy parents\b/g, ' ').replace(/\b(?:de|en) (?:la|mi|nuestra) (?:familia|casa|parte)\b|\bde mi parte\b/g, ' ');
    return desconocidas(x).length > 0;
  }
  /* Lo que dice que trae: "llevo hielo, tamales y pastel" son tres cosas. `sale` es el pedazo del mensaje que habla de eso. */
  function trozo(txt) {
    var m = /\b(?:llev(?:o|amos|are|aremos|aré)|traigo|pongo|ponemos)\s+(?:yo\s+)?([^\n.;!?]{3,140})/i.exec(txt) || /(?:(?:i['’]?ll|we['’]?ll|can) bring|\bbringing)\s+([^\n.;!?]{3,140})/i.exec(txt); if (!m) return null;
    if (/^(?:a |mis? |nuestr\w+ |my |our )/i.test(m[1]) || new RegExp('^(?:un|una|dos|tres|cuatro|cinco|seis|\\d{1,2}) ' + GENTES + '\\b').test(llano(m[1]))) return null;
    var par = m[1].replace(/\bplatos y vasos\b/i, 'platos&vasos').replace(/\bplates and cups\b/i, 'plates&cups').split(/(,\s*(?:y |and )?| y | e | and )/i), out = [], largo = 0, i;
    for (i = 0; i < par.length; i += 2) {
      var c = par[i].trim(), l = llano(c);
      if (!c || /\b(?:somos|vamos|voy|vienen?|llego|llegamos|seremos|confirm\w*|gracias|personas?|adultos?|people|adults?|coming|we|i|si|no|pero|but)\b/.test(l) || new RegExp('^(?:mis?|el|la|los|las|un|una|my|\\d+)? ?(?:' + UNO + '|' + CRIO + ')\\b').test(l) || /^\d+$/.test(l)) { if (!i) return null; break; }
      out.push(c.replace(/&/, /plates/i.test(c) ? ' and ' : ' y ').replace(/^(?:el|la|los|las|un|una|unos|unas|the|a|some) /i, '').replace(/\s+(?:para|a) (?:la|el|todos|compartir).*$/i, '').slice(0, 60).trim()); largo += (i ? par[i - 1].length : 0) + par[i].length;
    }
    return { l: out, sale: m[0].slice(0, m[0].length - m[1].length + largo) };
  }
  function traen(txt) {
    var q = trozo(txt), m; if (q) return q.l;
    m = /([^\s,.!?]{1,12}?)[은는을를]?\s?(?:가져갈게|가져갑니다|가져가)/.exec(txt); return m ? [m[1].trim()] : [];
  }
  /* -> [{enlace:true, ...respuesta}] o [{n, r, a, k, t, dice, duda}] ; r '' = no se entendió */
  function leer(t) {
    var orden = [], por = {}, preg = [], ms = mensajes(t);
    function pone(k, x) { if (!(k in por)) orden.push(k); por[k] = x; }
    ms.forEach(function (m, i) {
      var c = /#r=([A-Za-z0-9_-]{8,})/.exec(m.t), k = m.n ? 'n' + nombre(m.n) : 's' + i, r;
      if (c) {
        r = raiz.Enlace.leerRespuesta(c[1]);
        if (r) { r.enlace = true; r.h = m.h || ''; if (!m.n) k = 'g' + r.ev + r.g; var v = por[k]; if (v && v.enlace && v.g !== r.g) k = 'g' + r.ev + r.g; if (!(por[k] && por[k].enlace && por[k].ts > r.ts)) pone(k, r); return; }
      }
      if (/#i=/.test(m.t)) return;
      var nl = m.t.replace(SINLLEVAR, ' '); if (nl !== m.t) { m.o = m.o || m.t; m.t = /[\p{L}\d]/u.test(nl) ? nl.trim() : '…'; }
      var s = sentido(m.t), soloTrae = false, antes = por[k], dice = raiz.Enlace.limpio(m.o || m.t, 90);
      if (!s && traen(m.t).length && !/\?/.test(m.t)) { s = 'si'; soloTrae = true; }
      if (!s) { var gg = /\b(?:y yo|yo y|mi espos[oa]|mi marido|vamos|con mis?)\b/.test(llano(m.t)) || /\d/.test(m.t) ? gente(m.t) : {}; if (!antes && /\?\s*$/.test(m.t.trim())) preg.push((m.n ? m.n + ': ' : '') + dice); else if (!antes) pone(k, { n: raiz.Enlace.limpio(m.n, 80), r: '', a: gg.a || 1, k: gg.k || 0, t: [], dice: dice, h: m.h || '', dn: !!gg.a && !gg.exp }); return; }
      /* Un pulgar arriba suelto no cambia lo que ya había escrito. */
      if (antes && antes.r && !/[\p{L}\d]/u.test(m.t)) return;
      if (antes && antes.dice && antes.dice !== dice) dice = raiz.Enlace.limpio(antes.dice + ' · ' + dice, 200);
      var tz = trozo(m.t), sin = tz ? m.t.replace(tz.sale, ' ').replace(/[,;\s]+(?:y\s*)?$/, '') : m.t; if (!limpia(sin).trim()) sin = 'voy';
      var g = s === 'no' ? { a: 0, k: 0, claro: true } : gente(sin), mt = s === 'tal' && !g.exp && re('(?:tal ?vez|quizas?|de repente|a lo mejor|maybe|perhaps)\\W{1,3}(?:unos |como )?' + N + '\\W*$').exec(limpia(sin));
      if (mt && n(mt[1]) > 0) g = { a: n(mt[1]), k: 0, claro: true, exp: true, u: n(mt[1]) > 1 }; if (s !== 'no' && /\b(?:somos|vamos|seremos|llegamos)\s+(?:\d{1,3}[.,]\d{3}|\d{4,})\b/i.test(m.t)) g.cero = true; var l = s === 'no' ? [] : traen(m.t);
      var dud = soloTrae || dudoso(sin, s, g); if (dud) { if (s === 'no') { s = 'si'; g = gente(m.t); } g.claro = false; }
      /* Un segundo mensaje sin número no baja la cuenta que ya había dado. */
      if (antes && antes.r === s && antes.r !== 'no' && !/\d/.test(m.t) && g.a + g.k <= antes.a + antes.k) { if (l.length) antes.t = l; antes.dice = dice; antes.h = m.h || ''; if (!antes.duda) return; }
      if (antes && antes.enlace) { antes.r = s; antes.a = g.a; antes.k = g.k; if (l.length || s === 'no') antes.t = l; antes.ts = 0; antes.dice = dice; antes.h = m.h || ''; antes.duda = !g.claro; antes.nota = ''; return; }
      pone(k, { n: raiz.Enlace.limpio(m.n, 80), r: s, a: g.a, k: g.k, t: l.length ? l : antes && s !== 'no' ? antes.t : [], dice: dice, h: m.h || '', duda: !g.claro, u: g.u ? 1 : 0, sin: !!g.sin && s !== 'no', cero: !!g.cero, solo: !!g.sin && !dud });
    });
    var sal = orden.map(function (k) { return por[k]; }); sal.preguntas = preg; return sal;
  }
  raiz.Leer = { leer: leer, nombre: nombre, llano: llano, mensajes: mensajes, sentido: sentido, gente: gente };
})(typeof window === 'undefined' ? globalThis : window);
