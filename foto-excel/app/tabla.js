/* tabla.js: 읽은 글자를 사용자의 엑셀 열에 맞춘다. 열 이름, 기존 값, 검산식, 전에 고친 내용을 쓴다. */
(function (root) {
  "use strict";
  const XL = root.XL || require("./xlsx.js");
  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[^a-z0-9가-힣%#]+/g, " ").trim();
  const tight = (s) => norm(s).replace(/ /g, "");
  function lev(a, b) {
    if (a === b) return 0; const n = b.length; let p = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[n];
  }
  const sim = (a, b) => { const m = Math.max(a.length, b.length); return m ? 1 - lev(a, b) / m : 0; };
  const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

  // 같은 뜻의 제목들(스페인어, 영어, 한국어). 위에서부터 먼저 맞는 것을 쓴다
  const CONCEPT = [
    // 장부에서 흔한 다른 이름들. "Factura proveedor"는 상호가 아니라 번호이고, "P. público"는 할인 전 값이다
    ["party", /^productora?$|^quien (?:vendio|vende|entrego|trajo)$/], ["docno", /^(?:no|num|numero) (?:del? )?(?:papel|comprobante|vale)$/], ["pack", /^und?s? (?:x |por )?paq\w*$/], ["desc", /^(?:agroquimicos?|empaques?)$/], ["amount", /^(?:quetzales|hacen?|dan?|son)$/], ["qty", /^cuant[oa]s$/], ["desc", /^que$/], ["price", /^vale q$/], ["price", /^a$/], ["qty", /^cuanto$/], ["note", /^con (?:factura|recibo)$/], ["amount", /^(?:costo|precio|valor|importe|monto) total(?: q)?$/], ["desc", /^lo que (?:se )?(?:hizo|hicieron|compr\w+|llevo|entrego)$/],
    ["docno", /\bfactura (?:del? )?proveedor\b|^recibo proveedor$/], ["code", /^(?:no|num|numero|codigo)(?: de)?(?: la)? (?:parte|pieza)s?$|^part (?:number|no|num)s?$/], ["disc", /^(?:dto|dcto|descto|rebajas?)$/], ["lista", /^(?:p|precio)(?: de| al)? (?:publico|lista)$|^list(?: price)?$/], ["price", /^(?:su costo|c u|cada uno|net price|precio neto)$/],
    ["desde", /^(?:(?:caja|bulto|carton|ctn)s? )?(?:desde|del)$/], ["hasta", /^(?:(?:caja|bulto|carton|ctn)s? )?(?:hasta|a[li])$/], ["pack", /^(?:pzs|pzas?|piezas)(?: por| x)? cajas?$/], ["color", /^tonos?$/], ["initial", /^habia$/], ["in", /^(?:entro|llego|llegaron)$/], ["out", /^(?:salio|(?:se )?(?:uso|usaron)|consumo|consumido|usado)$/], ["final", /^qued(?:a|o|an|aron)$/], ["unit", /^se cuenta por$/], ["amount", /^(?:impte|son q|cobre|cobrado|extension|ext price)$/],
    ["amount", /^(?!.*\b(?:unit\w*|precio|price|costo|cost|p|pu|desc\w*|disc\w*|tarifa|rate)\b).*\b(?:s|sin|con|c|mas|antes del?|incl\w*|excl\w*|without|before|with) (?:el )?(?:iva|vat|tax)\b/], ["qty", /(?:발주|주문|오더)\s?수량/], ["desc", /^(?:mercaderias?|mercancias?|producto recibido|goods)$/], ["damaged", /^(?:con danos?|danad[oa]s?|damaged?)$/], ["desc", /^(?:que fue|que es|en que|que (?:se )?compr[oe]|lleva|platillos?|viajes?|descripcion del? \w+|(?:ln )?part number description|(?:#|n|no|ln|pos) (?:viajes?|descripcion|detalle|producto|concepto|description))$/], ["qty", /^(?:ctd|ord|ordered|pzas?|pzs)$/], ["party", /\bestablecimiento\b|^negocio$|^comercio$|^gasolinera$/],
    ["qty", /\b(?:pza?s?|piezas|pcs|cant|cantidad|qty|quantity)\b.*\b(?:orden|order(?:ed)?|pedid[oa]s?)\b/],
    // "Caja No."는 상자 번호이고 "Cartons"와 "Cant. Cajas"는 상자 수다. 서로 바뀌면 안 된다
    ["boxno", /^(?:cajas?|cartons?|ctns?|bultos?|box) (?:no|num|numero|number|#)$|^(?:no|num|numero|#)(?: de)? (?:caja|carton|ctn|bulto|box)$|^(?:caja|carton|ctn|box)#$/], ["cartons", /^(?:qty|cant|cantidad|total)(?: de)? (?:ctns|cartons|cajas|bultos)$/],
    ["pack", /^(?:pcs|pzas?|piezas|unid(?:ades)?|units?|qty|cant)(?: por| per| x)? (?:ctns?|cartons?|cajas?|box|bultos?)$/], ["price", /^(?:us|usd|q|gtq)(?: por| per| x)? (?:yds?|yardas?|kgs?|lbs?|mts?|metros?|pcs?|pzas?|und?|doc|docena)$/],
    ["price", /^(?:valor|precio|costo|tarifa|q|pago)(?: por| x| de| la)* (?:horas?|dias?)$|\bjornal\b|^(?:sueldo|salario) diario$|^(?:hourly )?rate$|^rate per hour$/], ["amount", /^cantidad (?:q|gtq|usd?|en quetzales)$|\bla (?:cantidad|suma) de\b|^(?:sale en|a cobrar|a pagar|por cobrar)$/], ["party", /\b(?:paguese|pagar|pagado|paguen?) a\b|\bbeneficiario\b|\bpay(?:ment)? to\b|\bpaid to\b|\bpayee\b|\ba quien\b|지급처|받는 ?분/],
    ["extra", /\bextras?\b|overtime|잔업|연장/], ["hours", /\bhoras?\b|\bhrs?\b|\bhours?\b|시간|ordinari/],
    ["price", /\bprecio (?:unit|x|por)|\bp unit|unit price|\bunit cost|단가|\bcosto\b|valor unit|\bpu\b|\bp u\b|\bfob\b|\bprecio\b(?!.*total)|\bprice\b(?!.*total)|\bunitario\b|\btarifa\b|\bvalor hora\b|^p ?i ?u$|^precio[li1](?:gal|lb|kg|un)/],
    ["debit", /^debe$|\bdebitos?\b|^(?!.*\ba cargos?\b).*\bcargos?\b|\bretiros?\b|\bdebit\b|\bwithdrawals?\b|출금|찾으신/], ["credit", /^haber$|\bcreditos?\b|\babonos?\b|\bdepositos?\b|\bcredit\b|\bdeposits?\b|입금|맡기신/], ["tax", /\biva\b|\bimpuestos?\b|\bvat\b|\btax\b|부가세|세액/], ["disc", /descuento|discount|할인|\b(?:desc|descto|dcto|dto|disc) %|% (?:desc|dto|disc)|^(?:desc|descto|dcto|dto) (?:q|gtq|us|usd)$/],
    ["cartons", /\bcartons?\b|\bcajas?\b|\bctns?\b|박스|\bbultos?\b/], ["weight", /\bkgs?\b|\bpeso\b|weight|중량|\blbs?\b/],
    ["initial", /\binicial\b|opening|기초|전일/], ["in", /^entra$|\bentradas?\b|\bingresos?\b|입고 ?수량|^입고$|received/], ["out", /^sale$|\bsalidas?\b|출고|\bissued\b|shipped/], ["min", /\bminimo\b|최소|안전 ?재고|^min$|reorder/], ["addr", /\bdireccion\b|^donde$|\bdomicilio\b|\baddress\b|주소/], ["loc", /\bubicacion\b|\bestante\b|\banaquel\b|\bpasillo\b|\blocation\b|\bshelf\b|\bbin\b|위치|선반/], ["final", /\bfinal\b|^hay$|\bon hand\b|^conteo$|existencia|\bsaldo\b|\bstock\b|재고|기말|balance/],
    ["po", /\bp ?o\b|\borden\b|\bpedido\b|\border\b|오더|발주/], ["style", /\bstyle\b|\bestilo\b|스타일|\bmodelo\b/], ["color", /\bcolou?r\b|색상|컬러/], ["size", /\bsizes?\b|\btallas?\b|사이즈|\bmedida\b|규격/],
    ["date", /\bfecha\b|\bdate\b|일자|날짜|납기|거래일|입고일|\bdia\b/],
    ["nit", /\bnit\b|\brfc\b|\btax id\b|사업자/], ["party", /\bnombre comercial\b|\bproveedor\b|\bsupplier\b|\bvendor\b|\bemisor\b|공급자|거래처|업체|\btienda\b|\bcomercio\b|상호|^empresa$|^company$|^회사$/], ["customer", /\breceptor\b|\bcomprador\b|\bcliente\b|\bcustomer\b|\bbuyer\b|바이어|고객/],
    ["docno", /\bno doc\b|\bdocument (?:no|num|number)\b|\bfactura\b|\binvoice\b|\bticket\b|\brecibo\b|\breceipt\b|\bserie\b|\bdocumento\b|\bdte\b|\bboleta\b|\bcomprobante\b|^doc$|\bfolio\b|\bguia\b|\benvio\b|\brequisicion\b|^(?:no )?(?:de )?cheque(?: no)?$|전표|송장|계산서|명세서 ?번호/],
    ["qty", /\bcantidad\b|\bunds?\b|\bcant\b|\bqty\b|quantity|수량|\bpcs\b|\bpiezas\b|\bpza?s?\b|\bunidades\b|\buds\b|\bgalones\b|\blitros\b|^(?:yardas|yards|yds|metros|mts)$/],
    ["amount", /\btotal\b|^tot$|\bimporte\b|\bmonto\b|\bamount\b|\bamt\b|금액|\bsubtotal\b|\bvalor\b|\bnetos?\b|\bnett?\b|합계/],
    ["code", /\bcodigo\b|^part(?: ?#| no| num| number)?$|\bcod\b|\bref\b|\breferencia\b|\bclave\b|\bcode\b|\bsku\b|코드|품번/], ["desc", /\bdescripcion\b|\bproducto\b|\barticulo\b|\bitem\b|\bconcepto\b|\bdetalle\b|\bmaterial\b|\bdescription\b|\brepuestos?\b|\bservicios?\b|^trabajos?$|\binsumos?\b|품명|품목|내역|적요|\bproduct\b/],
    ["desc", /\bnombre del? (?:articulo|producto|material|insumo)\b/], ["name", /\bnombre\b|\bname\b|이름|성명|\bempleado\b|\boperari[oa]\b|\btrabajador\b/], ["line", /\blinea\b|\bline\b|라인/], ["seq", /^(?:#? ?no|n|num|pos|ln|#|번호|순번|item no|linea no)$/], ["unit", /^(?:u m|um|uom|unit|unidad|unidad de medida|단위)$/], ["note", /\bnotas?\b|\bobserv|\bcomentario|비고|remark/],
  ];
  // 한두 획 잘못 읽힌 제목("수랑", "ENVÍ0No", "Cantldad")은 가장 가까운 제목 낱말로 본다
  const PALABRAS = "cantidad,descripcion,producto,articulo,concepto,detalle,precio,unitario,importe,codigo,factura,proveedor,cliente,nombre,extras,piezas,unidades,entrada,salida,inicial,quantity,amount,description,invoice,supplier,수량,단가,금액,품명,품목,일자,날짜,번호,비고,규격,색상,합계,이름,시간,잔업,입고,출고,재고,공급자,거래처".split(",").map((w) => [w, w.normalize("NFD")]);
  function casi(n) {
    const t = n.replace(/ /g, ""); if (t.length < 2 || t.length > 13) return null; const ko = /^[가-힣]+$/.test(t); if (!ko && t.length < 6) return null;
    const j = ko ? t.normalize("NFD") : t.replace(/0/g, "o").replace(/1/g, "i"); let hit = null;
    for (const [w, d] of PALABRAS) if (/[가-힣]/.test(w) === ko && Math.abs(d.length - j.length) < 2 && lev(j, d) < 2) { if (hit) return null; hit = w; }
    return hit;
  }
  // 새 엑셀의 제목으로 쓸 때는 잘못 읽힌 낱말을 바로잡는다
  const arregla = (l) => { if (/^AI$/.test(l)) return "Al"; if (!/[1-9]/.test(l)) l = l.replace(/(\p{L}{2})0(?=\p{L}|$)/gu, (_, a) => a + (/\p{Ll}$/u.test(a) ? "o" : "O")); const n = norm(l), w = directo(n) ? null : casi(n); return w && /[가-힣]/.test(w) ? w : l; };
  const directo = (n) => { for (const [k, re] of CONCEPT) if (re.test(n)) return k; return null; }, memoC = new Map();
  const concept = (s) => {
    s = String(s ?? ""); if (memoC.has(s)) return memoC.get(s);
    const n = norm(s.replace(/(\p{Lu})0(?=\p{Lu}|$|\s)/gu, "$1O").replace(/(\p{Lu}{4})(N[oº°])\b/gu, "$1 $2")); let k = directo(n); if (!k) { const w = casi(n); if (w) k = directo(w); }
    if (memoC.size > 5000) memoC.clear(); memoC.set(s, k); return k;
  };
  const palabras = (x) => norm(x).split(" ").filter((w) => w && !/^(?:n|no|num|numero|number|de|del|la|el)$/.test(w)).sort().join(" ");
  function labelScore(label, col, mem) {
    const a = tight(label), b = tight(col.name); if (!a || !b) return 0;
    if (mem?.aliases?.[a] !== undefined) return mem.aliases[a] === col.name ? 1.3 : 0;
    if (a === b) return 1.1;
    // 손으로 쓴 공책의 말: "lbs"와 "Libras", "le di"와 "Pagado", "le debo"와 "Debo"
    { const m = (x) => (/^(?:lbs?|libras?)$/.test(x) ? "lb" : /^(?:ledi|pagado|pague)$/.test(x) ? "pagado" : /^(?:ledebo|debo)$/.test(x) ? "debo" : ""), x = m(a); if (x && x === m(b)) return 1; }
    // "% Desc."와 "Descuento (Q)"는 이름이 비슷해도 하나는 비율, 하나는 돈이다. 사이즈("34-38")는 "par", "galón"을 적는 칸에 넣지 않는다
    if (/%/.test(label) !== /%/.test(col.name) && concept(label) === "disc" && concept(col.name) === "disc") return /[(\s](?:Q|US\$?|\$|€)/.test(label + " " + col.name) ? 0 : .7;
    if (concept(label) === "size" && concept(col.name) === "size" && col.lex && col.lex.length > 1 && !col.lex.some((l) => TALLA.test(String(l).trim()) || /\d/.test(l))) return 0;
    if (/^(?:como (?:se )?pag\p{L}+|(?:forma|medio|metodo) de pago)$/u.test(norm(col.name)) && /^(?:(?:forma|medio|metodo) de )?pago(?: con)?$/.test(norm(label))) return 1;
    if (concept(col.name) === "party" && /^(?:(?:forma|medio|metodo|condicion(?:es)?|fecha) de )?pago/.test(norm(label))) return 0;
    const pa = palabras(label); if (pa && pa === palabras(col.name)) return 1.05; // "Cheque No."와 "No. cheque"
    const ca = concept(label), cb = concept(col.name);
    // 돈이 나간 것과 들어온 것을 두 칸으로 적는 장부: 영수증의 금액은 나간 돈이다. 할인 전 값만 있는 서류의 값은 단가다
    if (/^\s*pag(?:ó|ado)(?: q)?\s*$/i.test(label) && col.type === "number" && (/^(?:salio|gastos?|egresos?)$/.test(norm(col.name)) || concept(col.name) === "amount")) return .7;
    if (/^cobr(?:e|ado|o)$/.test(norm(label)) && /^(?:entro|entradas?|ingresos?)$/.test(norm(col.name))) return .9;
    if (ca === "amount" && !/^cobr/.test(norm(label)) && /^(?:salio|salidas?|gastos?|egresos?|cargos?)$/.test(norm(col.name)) || ca === "debit" && cb === "amount" || ca === "lista" && cb === "price" || ca === "price" && cb === "lista") return .63;
    if (ca && cb && ca !== cb) return /^(docno|code)$/.test(ca) && /^(docno|code)$/.test(cb) ? .62 : 0; // "Referencia"는 번호일 때도 코드일 때도 있다
    if (ca && ca === cb) return .85 + .1 * sim(a, b);
    // "Cobró"와 "Cobrado", "Gasto"와 "Gastado"처럼 끝만 다른 같은 말
    const raiz = (x) => /^([a-z]{3,}?)(?:[oóa]|[ai]d[oa]s?)$/.exec(norm(x))?.[1]; if (raiz(label) && raiz(label) === raiz(col.name)) return .84;
    if (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a))) return .8;
    // 두 줄 제목의 아랫말이 같은 열: "Según sistema"와 "Existencias Sistema"
    if (!ca) { const u = (x) => norm(x).split(" ").pop(), w = u(label); if (w.length > 5 && w === u(col.name) && !concept(w)) return .74; }
    const s = sim(a, b); return s >= .72 ? s * .95 : 0;
  }

  // 제목 이름을 몰라도 셈으로 역할을 안다: "Libras × Libra a = Son"이면 수량, 단가, 금액이다. "Cajas × Precio caja"가 맞으면 "Unidades"는 수량 칸에 넣지 않는다
  const CUENTA_COSAS = /\b(?:paquetes|bolsas|sacos|rollos|atados|despachad[oa]s|recibid[oa]s|conformes)\b/;
  function papeles(t, cols, hayDesc) {
    const M = new Map(), quiere = (k) => cols.some((c) => concept(c.name) === k), val = (c) => (c ? readNumber(c.text, null)?.v ?? null : null), N = t.cols.map((c, i) => (c.num >= .7 && !/%/.test(c.label) ? i : -1)).filter((i) => i >= 0), k0 = (i) => concept(t.cols[i].label), kd = t.cols.findIndex((c) => concept(c.label) === "disc");
    let b = null; for (const c of N) for (const p of N) for (const q of N) { if (q === p || q === c || p === c || q > p && k0(q) !== "qty" && k0(p) !== "price") continue; if (/^(price|qty|tax|disc)$/.test(k0(c) || "") || /^(amount|tax|qty)$/.test(k0(p) || "") || /^(amount|price|tax|disc|line|code|po)$/.test(k0(q) || "") || CUENTA_COSAS.test(norm(t.cols[p].label)) || CUENTA_COSAS.test(norm(t.cols[c].label))) continue;
      const F = t.rows.map((f) => [val(f[q]), val(f[p]), val(f[c]), kd < 0 ? 0 : val(f[kd]) || 0]).filter((v) => !v.includes(null)), ok = F.filter(([x, y, z, d]) => x === 0 && z === 0 && y > 0 || x > 0 && y > 0 && (Math.abs(x * y - z) < .011 || d && (Math.abs(x * y - Math.abs(d) - z) < .011 || Math.abs(x * y * (1 - Math.abs(d) / 100) - z) < .011))), claro = ok.filter(([x, y]) => x && x !== 1 && y !== 1).length; if (claro < 2 || ok.length < F.length * .8 || F.length < t.rows.length * .6) continue;
      const s = ok.length + (k0(p) === "price" ? .5 : 0) + (k0(c) === "amount" ? .3 : 0) + (k0(q) === "qty" ? .2 : 0); if (!b || s > b.s) b = { s, q, p, c }; }
    if (b) { M.set(b.q, !quiere("qty") && quiere("final") ? "existencia" : "cantidad"); M.set(b.p, "precio unitario"); M.set(b.c, "total"); }
    if (b && !hayDesc && quiere("desc")) { const L = t.cols.map((c, i) => ({ i, l: c.num <= .15 && !/^(date|docno|party|code|unit|po|nit)$/.test(k0(i) || "") ? t.rows.reduce((a, f) => a + (f[i] ? f[i].text.length : 0), 0) : 0 })).filter((x) => x.l).sort((x, y) => y.l - x.l); if (L.length) M.set(L[0].i, "descripción"); }
    // 급여표의 사람 이름은, 이름 열이 없는 엑셀이면 설명 칸에 넣는다. 하는 일("Mesas")만 남으면 누구인지 알 수 없다
    if (!quiere("name") && quiere("desc")) { const n = t.cols.findIndex((c) => concept(c.label) === "name"); if (n >= 0) { for (const [i, v] of M) if (v === "descripción") M.delete(i); M.set(n, "descripción"); t.cols.forEach((c, i) => { if (i !== n && concept(c.label) === "desc") M.set(i, "puesto"); }); } }
    return M;
  }
  // "Capital 375.00 / Interés 86.25 / Mora 0.00"은 품목 석 줄이 아니라 쪽지 한 장의 항목이다. 엑셀에 그 이름의 열이 있거나 수금 항목이면 한 줄로 읽는다
  const COBRO = /^(?:capital|inter[eé]s(?:es)?|mora|recargo|comisi[oó]n|saldo(?: \p{L}+)?|cuota|abono|seguro)$/iu;
  function esFicha(t, desc) {
    if (!t || t.rows.length < 2 || t.rows.length > 12) return false; const it = t.cols.findIndex((c) => c.num <= .1), iv = t.cols.map((c) => c.num >= .9).lastIndexOf(true); if (it < 0 || iv < 0 || t.cols.filter((c) => c.n).length > 2) return false;
    const L = t.rows.map((f) => (f[it] ? f[it].text.replace(/[\s:：.]+$/, "") : "")), n = L.filter((l) => (desc.nuevo || !desc.columns.length ? COBRO.test(l) : l && desc.columns.some((c) => labelScore(l, c, {}) >= .8))).length; return n >= 2 && n >= L.length * .6 ? t.rows.filter((f) => f[it] && f[iv]).map((f) => ({ nombre: f[it], valor: f[iv] })) : false;
  }

  // ---------- 날짜 ----------
  const MES = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
  // 줄 끝에서 잘린 날짜: "16/08/", "16 de agosto", "16 de"
  const CORTADA = /\d\s*[-/.]$|\d\s*[-/.]\s*[a-z]{3,10}\s*[-/.]$|\d\s*(?:de|del)$|\d\s*(?:de\s+)?[a-záéíóú]{3,10}\.?(?:\s+del?|,)?$/i;
  function findDate(s, order) {
    s = String(s).replace(/(\d\s?[-\/. ])0(?=CT\b)/i, "$1O"); let m, y, mo, d, amb = false;
    const fix = (t) => t.replace(/[oO]/g, "0").replace(/[lI|]/g, "1");
    if ((m = /(20\d\d)\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/.exec(s))) [y, mo, d] = [+m[1], +m[2], +m[3]];
    else if ((m = /(\d{1,2})\s*[-./]\s*(\d{1,2})\s*[-./]\s*((?:20)?\d\d(?=\d{1,2}:\d\d)|(?:20\d\d|\d\d)(?!\d))/.exec(fix(s)))) {
      const a = +m[1], b = +m[2]; y = +m[3] < 100 ? 2000 + +m[3] : +m[3];
      if (a > 12) [d, mo] = [a, b]; else if (b > 12) [mo, d] = [a, b]; else { [d, mo] = order === "mdy" ? [b, a] : [a, b]; amb = a !== b && !order; }
    } else if ((m = /(\d{1,2})\s*(?:de\s+|[-/ ]\s*)?([a-záéíóú]{3,10})\.?\s*(?:de(?:l)?\s+|[-/, ]\s*)?(20\d\d|\d\d)(?!\d)/i.exec(s)) && MES[norm(m[2]).slice(0, 3)]) [d, mo, y] = [+m[1], MES[norm(m[2]).slice(0, 3)], +m[3] < 100 ? 2000 + +m[3] : +m[3]];
    else if ((m = /([a-z]{3,10})\.?\s+([\dlI|]{1,2}),?\s+(?:del?\s+)?(20\d\d)/i.exec(s)) && (m[2] = fix(m[2])) && MES[norm(m[1]).slice(0, 3)]) [mo, d, y] = [MES[norm(m[1]).slice(0, 3)], +m[2], +m[3]];
    else return null;
    const iso = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return XL.isoToSerial(iso) === null ? null : { iso, amb };
  }

  // ---------- 숫자 ----------
  // 읽은 글자를 숫자로. 기존 열이 정수만 쓰면 점도 천 단위로 본다
  // "K7", "B2" 같은 기호는 숫자가 아니다. Q는 돈 표시일 수 있어 뺀다
  const CODIGO = /^(?:[A-PR-Z]\d{1,3}\s*)+$/;
  function readNumber(t, col) {
    if (/^\s*(?!(?:Q|GTQ|RM|USD?|KRW)\b)[A-Z]{1,4}-\d/.test(t)) return null; // "R-7701"은 음수가 아니라 코드다
    if (/^(?!Q|RM|US)[A-Z]{1,3}\d{2,5}[A-Z]{1,2}$/.test(String(t).trim())) return null; // "L88A"는 88이 아니라 로트 번호다
    const cero = /^\D{0,3}[OD][.,]\d\d(?!\d)/.test(t); let s = String(t).replace(/^(\D{0,3})[OD](?=[.,]\d\d(?!\d))/, (m, a) => a + "0").replace(/([.,]\d\d)\s?(?:7R|SR|ZRL?|[SZTEGA])$/, "$1").replace(/\s+/g, "").replace(/^[^\d(.,-]{0,4}(?=[\d(.,-])/, "").replace(/[^\d%).,]+$/, ""), fixed = cero;
    const g = s.replace(/[oOQD]/g, "0").replace(/[lI|]/g, "1").replace(/[Ss]/g, "5").replace(/B/g, "8").replace(/[;:'·]/g, ".");
    if (g !== s) { fixed = true; s = g; }
    // "65 00"처럼 점이 지워진 금액: 붙여 읽으면 100배가 되므로 점을 되살리고 확인하게 한다
    if (/^\D{0,4}\d{1,4} \d{2}\D{0,3}$/.test(String(t).trim()) && /^\d{3,6}$/.test(s) && !(col && col.dec === 0)) return { v: +(s.slice(0, -2) + "." + s.slice(-2)), fixed: true };
    if (!/\d/.test(s)) return null;
    if (col && col.dec === 0 && /^\d{1,3}([.,]\d{3})+$/.test(s)) return { v: +s.replace(/[.,]/g, ""), odd: /\./.test(s) && /,/.test(s), fixed };
    if (/^0?[.,]\d+$/.test(s) && !(col && col.dec === 0)) return { v: +s.replace(",", "."), fixed };
    if (/^\d{1,3}([.,]\d{3})+[.,]\d{1,2}$/.test(s)) { const i = Math.max(s.lastIndexOf("."), s.lastIndexOf(",")); return { v: +(s.slice(0, i).replace(/[.,]/g, "") + "." + s.slice(i + 1)), odd: s[i] === "," && !/\./.test(s.slice(0, i)), fixed }; }
    if (/^\d{1,3}([.,]\d{3}){2,}$/.test(s)) return { v: +s.replace(/[.,]/g, ""), fixed };
    const p = XL.parseNumber(s); if (!p) return null;
    return { v: p.v, odd: p.odd && !(col && col.dec >= 1 && /,\d{1,2}$/.test(s)), fixed: fixed || CODIGO.test(String(t).trim()), pct: p.pct };
  }

  // ---------- 기울기 펴기 ----------
  function straighten(boxes) {
    const B = boxes.map((b) => { const [a, c, d, e] = b.q, cx = (a[0] + c[0] + d[0] + e[0]) / 4, cy = (a[1] + c[1] + d[1] + e[1]) / 4, w = Math.hypot(c[0] - a[0], c[1] - a[1]), h = Math.hypot(e[0] - a[0], e[1] - a[1]); return { b, cx, cy, w, h, s: ((c[1] - a[1]) + (d[1] - e[1])) / ((c[0] - a[0]) + (d[0] - e[0]) || 1) }; });
    const W = Math.max(...B.map((b) => b.cx + b.w / 2)), H = Math.max(...B.map((b) => b.cy)), xm = W / 2;
    // 사진 속 가로줄은 한 점(소실점)으로 모인다. 기울기 = (a + k*y) / (1 + k*x)
    let use = B.filter((b) => b.w > 2.5 * b.h); if (use.length < 4) use = B;
    const ym0 = H / 2; let a = median(use.map((b) => b.s)), k = 0;
    for (let it = 0; it < 10 && use.length >= 6; it++) {
      let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (const b of use) { const x = b.cx - xm, y = b.cy - ym0, u = (y - b.s * x) / W, e = b.s - (a + k * W * u), w = Math.min(b.w / b.h, 14) ** 2 / (1 + (e / [.06, .06, .03, .03, .015, .015, .008, .008, .006, .006][it]) ** 2); sw += w; sx += w * u; sy += w * b.s; sxx += w * u * u; sxy += w * u * b.s; }
      const d = sw * sxx - sx * sx + 1e-4 * sw * sw, kk = (sw * sxy - sx * sy) / d; k = kk / W; a = (sy - kk * sx) / sw;
    }
    // 글자 기울기만으로는 조금 어긋난다. 같은 줄의 글자들이 가장 잘 나란해지는 값으로 다듬는다
    if (B.length >= 6) {
      const Yk = (b, a, k) => { const x = b.cx - xm, y = b.cy - ym0; return y - (a + k * y) / (1 + k * x || 1e-6) * x; }, h0 = median(B.map((b) => b.h)), cap = .7 * h0;
      const rc = (a, k) => { const Y = B.map((b) => Yk(b, a, k)), n = B.length; let c = 0; for (let i = 0; i < n; i++) { let m = cap, f = cap; const bi = B[i]; for (let j = 0; j < n; j++) { const dx = Math.abs(B[j].cx - bi.cx); if (j === i || dx < (B[j].w + bi.w) / 2) continue; const d = Math.abs(Y[i] - Y[j]); if (d < m) m = d; if (dx > .3 * W && d < f) f = d; } c += m + 1.5 * f; } return c; };
      let best = rc(a, k); const a0 = a, k0 = k;
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const A = a0 + i * .006, K = k0 + j * .035 / W, c = rc(A, K) + (Math.abs(i) + Math.abs(j)) * .01 * h0; if (c < best) { best = c; a = A; k = K; } }
      for (let st = 1; st > .06; st /= 2) for (let r = 0; r < 2; r++) for (const [da, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = a + da * .004 * st, K = k + dk * .025 * st / W, c = rc(A, K); if (c < best - 1e-6) { best = c; a = A; k = K; } }
    }
    // 비스듬히 찍힌 도장이나 서명은 표의 글자가 아니다
    if (B.length >= 8) for (let i = B.length - 1; i >= 0; i--) { const b = B[i], e = (a + k * (b.cy - ym0)) / (1 + k * (b.cx - xm) || 1e-6); if (b.w > 2 * b.h && Math.abs(Math.atan(b.s) - Math.atan(e)) > .13) { B.splice(i, 1); const X = b.b.q.map((p) => p[0]), Y = b.b.q.map((p) => p[1]); for (const o of B) if (Math.max(...o.b.q.map((p) => p[0])) > Math.min(...X) && Math.min(...o.b.q.map((p) => p[0])) < Math.max(...X) && o.cy > Math.min(...Y) && o.cy < Math.max(...Y)) o.b = { ...o.b, gap: true }; } } // 도장이 덮은 글자는 확인하게 한다
    const flat = (x, y) => { x -= xm; y -= ym0; const s = (a + k * y) / (1 + k * x || 1e-6); return y - s * x + ym0; };
    for (const b of B) { b.Y = flat(b.cx, b.cy); b.l = [(b.b.q[0][0] + b.b.q[3][0]) / 2, (b.b.q[0][1] + b.b.q[3][1]) / 2]; b.r = [(b.b.q[1][0] + b.b.q[2][0]) / 2, (b.b.q[1][1] + b.b.q[2][1]) / 2]; }
    // 세로줄: 왼쪽 끝이나 오른쪽 끝이 위아래로 가장 잘 맞는 기울기를 찾는다
    const X = (x, y, p) => { x -= xm; y -= ym0; const t = (p[0] + p[1] / W * x) / (1 + p[1] / W * y || 1e-6); return x - t * y + xm; };
    const S = B.slice().sort((a, b) => a.Y - b.Y), hh = median(B.map((b) => b.h));
    const cost = (p) => { let c = 0; const L = S.map((b) => [X(b.l[0], b.l[1], p), X(b.r[0], b.r[1], p)]); for (let i = 0; i < S.length; i++) { let m = 3 * hh; for (let j = i + 1, n = 0; j < S.length && n < 45; j++) { const dy = S[j].Y - S[i].Y; if (dy < .8 * hh) continue; if (dy > 9 * hh) break; n++; m = Math.min(m, Math.abs(L[i][0] - L[j][0]), Math.abs(L[i][1] - L[j][1])); } c += Math.min(m, hh); } return c; };
    let p = [0, 0, 0], best = cost(p);
    for (let v = -.12; v <= .1201; v += .01) { const c = cost([v, 0, 0]); if (c < best - 1e-6) { best = c; p = [v, 0, 0]; } }
    for (let st = .02; st > .0012; st /= 2) for (let r = 0; r < 3; r++) for (const i of [0, 1]) for (const g of [-1, 1]) { const q = p.slice(); q[i] += g * st * (i ? 2 : 1); const c = cost(q); if (c < best - 1e-6) { best = c; p = q; } }
    for (const b of B) { b.L = X(b.l[0], b.l[1], p); b.R = X(b.r[0], b.r[1], p); b.text = b.b.text; }
    // 같은 글자를 두 번 찾은 상자는 하나만 남긴다
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; if (B.some((o, j) => j !== i && o.text === b.text && Math.abs(o.L - b.L) < .5 * hh && Math.abs(o.Y - b.Y) < .85 * hh && (o.b.conf > b.b.conf || (o.b.conf === b.b.conf && j < i)))) B.splice(i, 1); }
    return { B, hh };
  }
  function toRows(B, hh) {
    const rows = [];
    for (const b of B.slice().sort((a, c) => a.Y - c.Y)) {
      const r = rows.length && rows.slice(-3).reverse().find((r) => Math.abs(r.Y - b.Y) < .5 * Math.max(hh * .8, Math.min(b.h, r.h)) && !r.cells.some((c) => Math.min(c.R, b.R) - Math.max(c.L, b.L) > .5 * Math.min(c.R - c.L, b.R - b.L)));
      if (r) { r.cells.push(b); r.Y += (b.Y - r.Y) / r.cells.length; r.h = Math.max(r.h, b.h); } else rows.push({ Y: b.Y, h: b.h, cells: [b] });
    }
    for (const r of rows) r.cells.sort((a, b) => a.L - b.L);
    return rows.sort((a, b) => a.Y - b.Y);
  }
  // 글자 상자를 from~to 글자만 남긴 상자로 자른다
  function part(cell, from, to) {
    let ch = cell.b.chars.slice(from, to); while (ch.length && !ch[0].ch.trim()) { ch = ch.slice(1); from++; } while (ch.length && !ch[ch.length - 1].ch.trim()) { ch = ch.slice(0, -1); to--; }
    if (!ch.length) return null;
    const all = cell.b.chars, gap = all.length > 1 ? (all[all.length - 1].x - all[0].x) / (all.length - 1) / 2 : .5, u0 = from <= 0 ? 0 : Math.max(0, ch[0].x - gap), u1 = to >= all.length ? 1 : Math.min(1, ch[ch.length - 1].x + gap), q = cell.b.q, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const nb = { q: [mix(q[0], q[1], u0), mix(q[0], q[1], u1), mix(q[3], q[2], u1), mix(q[3], q[2], u0)], text: ch.map((c) => c.ch).join(""), chars: ch.map((c) => ({ ...c, x: (c.x - u0) / (u1 - u0 || 1) })), conf: ch.reduce((s, c) => s + c.p, 0) / ch.length };
    return { ...cell, b: nb, text: nb.text, L: cell.L + (cell.R - cell.L) * u0, R: cell.L + (cell.R - cell.L) * u1 };
  }

  // "CantidadDescripción", "ReciboNo."처럼 띄어쓰기가 사라진 제목에 빈칸을 되살린다
  function unstick(b) {
    // "SUBT0TAL": 대문자 낱말 속의 0은 글자 O다
    if (b.chars.length === b.text.length && /\p{Lu}{2}0\p{Lu}{2}/u.test(b.text)) { const t = b.text.replace(/(\p{Lu}{2})0(?=\p{Lu}{2})/gu, "$1O"); b = { ...b, text: t, chars: b.chars.map((c, i) => (c.ch === t[i] ? c : { ...c, ch: t[i] })) }; }
    // 글자 사이가 눈에 띄게 벌어졌는데 빈칸이 없으면 넣는다("LECHE ENTERA1L"). 숫자끼리는 나누지 않는다
    if (b.chars.length === b.text.length && b.chars.length > 3) {
      const w = Math.hypot(b.q[1][0] - b.q[0][0], b.q[1][1] - b.q[0][1]) / (Math.hypot(b.q[3][0] - b.q[0][0], b.q[3][1] - b.q[0][1]) || 1), g = b.chars.slice(1).map((c, i) => (c.x - b.chars[i].x) * w), lim = Math.max(.9, 1.9 * median(g)), o = [b.chars[0]];
      b.chars.slice(1).forEach((c, i) => { const a = b.chars[i].ch; if (g[i] >= lim && /[\p{L}\d]/u.test(a) && /[\p{L}\d]/u.test(c.ch) && !(/\d/.test(a) && /\d/.test(c.ch))) o.push({ ch: " ", p: 1, x: (c.x + b.chars[i].x) / 2 }); o.push(c); });
      if (o.length > b.chars.length) b = { ...b, text: o.map((c) => c.ch).join(""), chars: o };
    }
    const m = /^(.*?\p{Ll}{2})(\p{Lu}(?:\p{Ll}{3}|[oº°]\b).*)$/u.exec(b.text) || /^(\p{Lu}{4,})(\p{Lu}\p{Ll}{3}.*)$/u.exec(b.text); if (!m || b.chars.length !== b.text.length) return b;
    const l = m[1].split(/\s+/).pop(), w = m[2].split(/[\s.:]/)[0]; if (!concept(l) || !(concept(w) || /^N[oº°]$/.test(w))) return b;
    const k = m[1].length, x = (b.chars[k - 1].x + b.chars[k].x) / 2;
    return { ...b, text: m[1] + " " + m[2], chars: [...b.chars.slice(0, k), { ch: " ", p: 1, x }, ...b.chars.slice(k)] };
  }
  // 두 항목이 한 상자로 붙은 경우("Cliente: ... Recibo No. FAC-")를 나눈다
  const INNER = /^(.{2,}?[:：].*?\s)((?:factura|recibo|env[ií]o|ticket|serie|documento|pedido|orden|fecha|nit|cliente|proveedor|invoice|date|n[uú]mero\s+de\s+dte)\s*(?:n[oº°]\.?|[:：]).*|(?:n[oº°]\.?|n[uú]m\.?)\s*[:：].*)$/i;
  // "Fecha: 05/11/2026 Turno: Diurno Mesa: 3"처럼 한 줄에 이어 적은 항목도 나눈다
  const SIGUE = /^(.*?(?:[:：]\s*\S|\d).*?\s)(\p{Lu}\p{L}+(?:\s(?:\p{Ll}{2,}|Date|Name|Number|No|To)){0,2}\s?[:：]\s*\S.*)$/u;
  function parts(c) { const m = c.b.text.length === c.b.chars.length && (SIGUE.exec(c.b.text) || INNER.exec(c.b.text)); if (!m) return [c]; const a = part(c, 0, m[1].length), b = part(c, m[1].length, 999); return a && b ? [a, ...parts(b)] : [c]; }

  const TOTAL = /^\s*(?:van\s*(?:[Q\d.,:]|$)|pasan\s*(?:[Q\d.,:]|$)|suman?\s+[Q\d]|(?:sub|gran|grand)?\s*-?\s*total(?:es|s|e)?\b|imponibile\b|sumas?\b|합\s*계|총\s*계|소\s*계|총\s*액|계\s*$|(?:i\.?v\.?a\.?|efectivo|cambio|tarjeta|vuelto|descuento|base\s+imponible)\s*(?:\(?\d+\s*%\)?)?\s*[:：]?\s*$|과세|면세|공급가|부\s*가\s*세|받[을은]|거스름|카드\s*결제|현\s*금)/i, NETO = /^\s*(?:sub|i\.?v|efectivo|cambio|tarjeta|vuelto|descuento|base|소\s*계|과세|면세|공급가|부\s*가|받|거스름|카드|현)/i;
  const RAYA = /^\s*[-–—]\s*$/, VIENE = /^(?:vienen?|brought forward|carried over|전\s?(?:장|면)\s?이월|이월)(?:\s+(?:Q\.?\s*)?[\d.,]+)?$/i, ADORNO = /^\W*(?:fin del? (?:reporte|informe|documento|listado)|end of (?:report|document)|[uú]ltima l[ií]nea|nada m[aá]s)\b[\W\d]{0,8}$/i;
  const RESUMEN = /^\W*(?:gst|sst|vat|tax|iva)\W{0,3}(?:s\p{L}{1,4}m\p{L}*ry|analysis|rate\b)/iu;
  const IMPUESTO = /^\W*(?:[SZ]RL?|code|tax|gst|sst|iva)\b.*(?:%|\btax\b)/i; // 영수증 아래쪽 세금 요약표의 줄
  // 같은 줄이라도 멀리 떨어진 것은 다른 칸이다(보내는 회사와 받는 회사)
  const contigua = (C, c) => { const i = C.findIndex((x) => x.b === c.b); if (i < 0) return [c]; let a = i, z = i; const lim = 3 * c.h; while (a > 0 && C[a].L - C[a - 1].R < lim) a--; while (z + 1 < C.length && C[z + 1].L - C[z].R < lim) z++; return C.slice(a, z + 1); };
  const PAPEL = /^(?:gr[aá]fica de|cuadro |plan de|formato |semana |quincena |bit[aá]cora|control de|planta \d|producci[oó]n (?:por|diaria|semanal|de)|carta de porte|estado de|avance|relaci[oó]n de|pendientes|paseo|lista |programa |rol de|horario|apuntes|notas? de|recibo|cuentas? |tu viaje|(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b|control de|hoja de|hoja no|planilla|registro|listado|solicitud|kardex|comprobante|constancia|vale|informe|boleta|statement|report|daily|sheet|bill)\b/; // 상호가 아니라 서류의 제목
  const TITLE = /factura|^reintegro|^aviso de|invoice|packing|recibo|ticket|거\s*래\s*명\s*세|견적|영수증|reporte|inventario|orden de|envio|nota de|cotizaci|remision|lista|grafica de|cuadro comp|produccion por|carta de porte|^libro de|^asistencia|^liquidacion|^registro de|^bitacora|^comprobante|^hoja de|^corte de/i;

  // "Horas / Ord.", "Total / Devengado"처럼 두 줄로 적은 제목을 한 줄로 합친다. 한 줄짜리 제목은 두 줄 사이에 떠 있다
  function juntaTitulos(rows, hh) {
    const numero = (c) => /\d/.test(c.text), titulo = (r) => r && r.cells.length >= 2 && r.cells.every((c) => !/\d|[:：]/.test(c.text) && c.text.length < 28);
    for (let i = 0; i + 2 < rows.length; i++) {
      if (!titulo(rows[i])) continue; let j = i; while (j - i < 2 && titulo(rows[j + 1]) && rows[j + 1].Y - rows[j].Y < 1.25 * hh) j++; if (j === i) continue;
      const cuerpo = rows.slice(j + 1, j + 4).filter((r) => r.cells.filter(numero).length >= 2); if (cuerpo.length < 2) continue;
      const G = []; for (const c of rows.slice(i, j + 1).flatMap((r) => r.cells)) { const g = G.find((x) => Math.min(x.R, c.R) - Math.max(x.L, c.L) > .45 * Math.min(x.R - x.L, c.R - c.L)); if (g) { g.cs.push(c); g.L = Math.min(g.L, c.L); g.R = Math.max(g.R, c.R); } else G.push({ L: c.L, R: c.R, cs: [c] }); }
      if (!G.some((g) => g.cs.length > 1) || G.some((g) => g.cs.length > 3) || G.length < 4 || G.length < Math.max(...cuerpo.map((r) => r.cells.length)) * .7) continue;
      const cells = G.sort((a, b) => a.L - b.L).map((g) => (g.cs.length > 1 ? join(g.cs.sort((a, b) => a.Y - b.Y)) : g.cs[0])); rows = [...rows.slice(0, i), { ...rows[i], Y: rows[j].Y, cells, extra: rows.slice(i, j + 1).flatMap((r) => r.cells.map((c) => c.b)) }, ...rows.slice(j + 1)]; break;
    }
    return rows;
  }
  // 본문 칸들이 차지한 가로 자리. 줄마다 빈칸이 있어도 표 전체를 겹쳐 보면 열이 드러난다
  function franjas(body, hh) {
    // 사진이 기울면 아래 줄로 갈수록 자리가 조금씩 밀려 이웃 열과 닿는다. 칸마다 가장자리를 조금 깎고 겹쳐 본다
    const m = (c) => Math.min(.25 * (c.R - c.L), .35 * hh), F = []; for (const c of body.flatMap((r) => r.cells).sort((a, b) => a.L + m(a) - b.L - m(b))) { const L = c.L + m(c), R = c.R - m(c), u = F[F.length - 1]; if (u && L < u.r) { u.r = Math.max(u.r, R); u.L = Math.min(u.L, c.L); u.R = Math.max(u.R, c.R); u.n++; } else F.push({ L: c.L, R: c.R, r: R, n: 1 }); }
    return F;
  }
  // 제목 i번이 i번째 자리와 이웃 자리 사이에 있는가
  const encajan = (H, F) => H.length === F.length && H.every((h, i) => (!i || h.R > F[i - 1].R - (F[i - 1].R - F[i - 1].L) * .5) && (i + 1 === H.length || h.L < F[i + 1].L));
  // 제목마다 몇 번째 자리인지. 한 열이 통째로 비어 자리가 하나 모자라면, 어느 제목이 빈 열인지 거리로 정한다. 비슷비슷하면 정하지 않는다
  function reparte(H, F) {
    if (encajan(H, F)) return H.map((_, i) => i); if (F.length !== H.length - 1 || F.length < 4) return null; const med = (c) => (c.L + c.R) / 2;
    const op = H.map((_, v) => { const S = H.filter((_, i) => i !== v); return { v, ok: encajan(S, F), d: S.reduce((a, h, i) => a + Math.abs(med(h) - med(F[i])), 0) }; }).filter((x) => x.ok).sort((a, b) => a.d - b.d); if (!op.length || (op[1] && op[0].d > .75 * op[1].d)) return null;
    return H.map((_, i) => (i === op[0].v ? -1 : i > op[0].v ? i - 1 : i));
  }
  // "2,850 Línea 2"처럼 옆 열과 한 상자로 붙은 칸: 다른 줄에서 늘 나뉘는 자리면 거기서 나눈다
  function despega(body, hh) {
    const nuevos = [];
    const cortes = body.flatMap((r) => r.cells.slice(1).map((c, i) => [r.cells[i].R, c.L]));
    for (const r of body) r.cells = r.cells.flatMap((c) => { const m = /^(\d[\d.,]*)\s+(?=\p{L})/u.exec(c.text); if (!m || c.b.text !== c.text) return [c]; const x = part(c, 0, m[1].length), y = part(c, m[1].length, 999); if (!x || !y || cortes.filter(([a, b]) => Math.abs(a - x.R) < .6 * hh && Math.abs(b - y.L) < .6 * hh).length < 2) return [c]; x.corte = true; nuevos.push(x.b, y.b); return [x, y]; }); return nuevos;
  }
  // 상자 하나에 붙은 것을 빈칸마다 자른다
  const palabrasDe = (c) => { if (c.b.text !== c.text || c.b.chars.length !== c.text.length) return []; const o = []; for (const m of c.text.matchAll(/\S+/g)) { const p = part(c, m.index, m.index + m[0].length); if (p) o.push({ ...p, de: m.index, a: m.index + m[0].length }); } return o; };
  const DINERO = /^(?:Q|US|\$|₩)*\.?-?\d[\d.,]*[.,]\d{2,3}$/, FECHA0 = /^(?:\d{1,2}\s?[/.-]\s?(?:\d{1,2}|\p{L}{3,10})\s?[/.-]\s?\d{2,4}|20\d\d-\d\d-\d\d|\d{1,2} de \p{L}{3,10}(?: del?)? 20\d\d)\s*(?=\p{L})/iu;
  // 제목 상자 하나에 여러 열의 이름이 붙은 것("Galones Precio/gal Importe")과 값 상자 하나에 두 칸이 붙은 것("29.15 512.75", "218 faltan 2")을, 본문이 차지한 자리를 보고 나눈다
  function desune(rows, hh) {
    const med = (c) => (c.L + c.R) / 2, bajo = (c, h) => med(c) > h.L - .5 * hh && med(c) < h.R + .5 * hh, num = (t) => /^\D{0,3}\d[\d.,]*$/.test(t);
    for (let i = 0; i + 1 < rows.length; i++) {
      const T = rows[i].cells; if (T.some((c) => /\d{3}|[:：]/.test(c.text) || c.text.length > 60 || T.length < 2 && c.text.split(" ").filter((x) => concept(x)).length < 3)) continue;
      const W = T.map(palabrasDe), sabe = new Set(W.flatMap((w) => w.flatMap((x, k) => [concept(x.text), k + 1 < w.length ? concept(x.text + " " + w[k + 1].text) : null])).concat(T.map((c) => concept(c.text))).filter(Boolean)); if (sabe.size < 2) continue;
      const body = []; for (let j = i + 1; j < rows.length; j++) { const q = rows[j]; if (q.Y - rows[j - 1].Y > 4 * hh || q.cells.some((c) => TOTAL.test(c.text) || FIN.test(c.text))) break; body.push(q); } if (!body.some((q) => q.cells.length > 1 && q.cells.some((c) => /\d/.test(c.text)))) continue;
      const B = body.map((q) => ({ q, cells: q.cells.flatMap((c) => { const w = c.text.split(/\s+/); if (w.length < 2 || !w.every((x) => DINERO.test(x))) return [c]; const p = palabrasDe(c); return p.length === w.length ? p.map((x) => ({ ...x, corte: true })) : [c]; }) }));
      const util = B.filter((b) => b.cells.length > 1); let cambia = false;
      const H = T.flatMap((h, z) => {
        const w = W[z]; if (w.length < 2) return [h]; const corta = (ks) => { const o = []; ks.concat(w.length).reduce((a, k) => { o.push(part(h, w[a].de, w[k - 1].a)); return k; }, 0); if (o.some((x) => !x)) return [h]; cambia = true; return o; };
        // 날짜와 다음 열이 붙은 표
        for (let k = 1; k < w.length; k++) if (concept(h.text.slice(0, w[k - 1].a)) === "date" && concept(h.text.slice(w[k].de)) !== "date") { const V = util.map((b) => b.cells.find((c) => FECHA0.test(c.text))).filter(Boolean); if (V.length >= 2 && V.length >= util.length * .6) { for (const b of util) b.cells = b.cells.flatMap((c) => { const m = FECHA0.exec(c.text); if (!m) return [c]; const x = part(c, 0, m[0].trimEnd().length), y = part(c, m[0].length, 999); return x && y ? [{ ...x, corte: true }, y] : [c]; }); return corta([k]); } }
        const V = util.map((b) => b.cells.filter((c) => bajo(c, h)));
        // "LIN CODIGO" 아래의 "1 10021"
        if (w.length === 2 && util.length >= 3) { const dos = (v) => v.length === 1 && /^\S*\d\S* \S*\d\S*$/.test(v[0].text) && palabrasDe(v[0]).length === 2, n = V.filter(dos).length; if (n >= 2 && V.filter((v) => dos(v) || v.length === 2).length >= util.length * .8) { util.forEach((b, k) => { if (dos(V[k])) b.cells = b.cells.flatMap((c) => (c === V[k][0] ? palabrasDe(c).map((x) => ({ ...x, corte: true })) : [c])); }); return corta([1]); } }
        const varios = V.filter((v) => v.length > 1); if (!varios.length || varios.length < util.length * .5) return [h]; const F = franjas(varios.map((cells) => ({ cells })), hh); if (F.length < 2 || F.length > w.length) return [h];
        const f = w.map((x) => F.map((y, k) => [Math.max(0, Math.max(x.L, y.L) - Math.min(x.R, y.R)) + .01 * Math.abs(med(x) - (y.L + y.R) / 2), k]).sort((a, b) => a[0] - b[0])[0][1]); if (f.some((x, k) => k && x < f[k - 1])) return [h];
        // 낱말이 하나도 걸리지 않은 자리가 있고 낱말 수와 자리 수가 같으면 차례대로 짝짓는다
        if (new Set(f).size < F.length) return w.length === F.length ? corta(w.map((_, k) => k).slice(1)) : [h];
        return corta(f.map((x, k) => (k && x !== f[k - 1] ? k : 0)).filter(Boolean));
      });
      // 숫자 칸과 글 칸이 붙은 값: 다른 줄에서 그 제목 아래에 숫자만 있을 때, 두 제목 사이에 가장 가까운 자리에서 자른다
      for (const b of B) b.cells = b.cells.flatMap((c) => {
        const k = H.findIndex((h, j) => H[j + 1] && c.L < h.R + .3 * hh && c.L > h.L - 3 * hh && c.R > H[j + 1].L + .5 * hh); if (k < 0 || !/^\d/.test(c.text) || !/\p{L}/u.test(c.text) || c.b.text !== c.text || FECHA0.test(c.text) || !/\p{L}{3}/u.test(H[k].text)) return [c];
        if (b.cells.some((o) => o !== c && bajo(o, H[k])) || !B.some((o) => o !== b && o.cells.some((x) => num(x.text) && bajo(x, H[k]))) || B.filter((o) => o !== b && o.cells.some((x) => bajo(x, H[k]) && !/^\D{0,3}\d/.test(x.text))).length > 1) return [c];
        const meta = (H[k].R + H[k + 1].L) / 2, op = []; for (const m of c.text.matchAll(/\s+(?=\S)/g)) op.push([m.index, m.index + m[0].length]); const pg = /^\d[\d.,]*(?=\p{L}{3})/u.exec(c.text); if (pg) op.push([pg[0].length, pg[0].length]);
        const L = op.map(([a, z]) => ({ x: part(c, 0, a), y: part(c, z, 999) })).filter(({ x, y }) => x && y && num(x.text) && /\p{L}/u.test(y.text) && Math.abs((x.R + y.L) / 2 - meta) < 1.6 * hh).sort((p, q) => Math.abs((p.x.R + p.y.L) / 2 - meta) - Math.abs((q.x.R + q.y.L) / 2 - meta))[0]; if (!L) return [c]; return [{ ...L.x, corte: true }, L.y];
      });
      if (!cambia && B.every((b) => b.cells.length === b.q.cells.length)) continue;
      const m = new Map(B.map((b) => [b.q, b.cells])); return rows.map((q, j) => (j === i ? { ...q, cells: H } : m.has(q) ? { ...q, cells: m.get(q) } : q));
    }
    return rows;
  }
  // "Tallas" 아래에 "S M L XL"이 따로 적힌 두 층 제목: 묶음 이름을 빼고 아랫줄 이름을 그 자리에 넣는다
  // 묶음 이름이 위로, 합친 칸의 제목이 가운데로 가면 세 줄이 되기도 한다
  function juntaGrupo(rows, hh) {
    const mal = (c) => /[:：]|\d{3}/.test(c.text) || c.text.length > 24, med = (c) => (c.L + c.R) / 2;
    for (let i = 0; i + 4 < rows.length; i++) for (const k of [2, 3]) {
      const T = rows.slice(i, i + k); if (T.some((r, j) => r.cells.some(mal) || (j && r.Y - T[j - 1].Y > 2 * hh))) continue;
      const cuerpo = rows.slice(i + k, i + k + 10).filter((r) => r.cells.length >= 3 && !r.cells.some((c) => TOTAL.test(c.text))); if (cuerpo.length < 3 || rows[i + k].cells.length < 3) continue; const F = franjas(cuerpo, hh);
      // 묶음 이름: 바로 아래에 이름이 둘 넘게 있는, 줄마다 하나뿐인 칸. 아랫줄 이름들은 모두 그 양옆 제목 사이에 있다
      const D = T[k - 1].cells, otros = T.slice(0, k - 1).flatMap((r) => r.cells), g = otros.find((c) => med(c) > D[0].L && med(c) < D[D.length - 1].R && otros.every((o) => o === c || o.R < D[0].L || o.L > D[D.length - 1].R)); if (!g || D.length < 2 || otros.length < 3 || otros.length - 1 + D.length !== F.length) continue;
      const solo = D.every((c) => TALLA.test(c.text.toUpperCase()) || /^\d{1,2}T?$/i.test(c.text)), H = otros.filter((c) => c !== g).concat(D.map((c) => ({ ...c, text: solo ? c.text.toUpperCase() : g.text + " " + c.text }))).sort((a, b) => a.L - b.L); if (!encajan(H, F)) continue;
      return [...rows.slice(0, i), { ...rows[i], Y: T[k - 1].Y, cells: H, extra: T.flatMap((r) => r.cells.map((c) => c.b)) }, ...rows.slice(i + k)];
    }
    return rows;
  }
  // 제목의 단위가 따로 떨어진 것("Flete" "Q")은 앞 제목에 붙인다. 그 아래에 따로 적힌 값이 있으면 진짜 열이다
  function juntaUnidad(rows, hh) {
    return rows.map((r, i) => {
      if (r.cells.length < 4 || r.cells.some((c) => /\d{3}|[:：]/.test(c.text))) return r; const u = r.cells.findIndex((c, k) => k > 0 && /^\(?(?:Q|US\$|\$|kgs?|lbs?|yds?)\.?\)?$/i.test(c.text.trim()) && /\p{L}{3}/u.test(r.cells[k - 1].text) && c.L - r.cells[k - 1].R < 1.3 * hh); if (u < 0) return r;
      const a = r.cells[u - 1], b = r.cells[u], toca = (c, x) => Math.min(c.R, x.R) - Math.max(c.L, x.L) > 0, cuerpo = rows.slice(i + 1, i + 5).filter((q) => q.cells.length >= 3); if (!cuerpo.length || cuerpo.some((q) => { const x = q.cells.filter((c) => toca(c, a) || toca(c, b)); return x.length > 1; })) return r;
      return { ...r, cells: [...r.cells.slice(0, u - 1), join([a, b]), ...r.cells.slice(u + 1)] };
    });
  }
  // boxes: OCR 결과, cols: 엑셀 열(describe의 columns), mem: 전에 배운 것
  function map(boxes, desc, mem = {}) {
    const cols = desc.columns.filter((c) => c.type !== "formula" && !c.seq), out = { rows: [], header: [], totals: [], loose: [], docDate: null };
    if (!boxes.length) return out;
    if (!mem.dateOrder && boxes.some((b) => /\b(?:fecha|factura|cantidad|descripci[oó]n|cuenta|recibo|cant\.|estilo|talla|gu[ií]a|cliente|proveedor|responsable|nit|ticket|placa|efectivo|vuelto|entr[oó]|sali[oó]|lleva)(?![\p{L}])/iu.test(b.text))) mem = { ...mem, dateOrder: "dmy" }; // 스페인어 서류는 늘 일/월 순서다
    if (!mem.dateOrder && !boxes.some((b) => /\b(?:invoice|date|total due|description)\b/i.test(b.text)) && boxes.filter((b) => /\s(?:de|del|y|para|por|con|la|los)\s|[ñÑ]/.test(b.text)).length > 1) mem = { ...mem, dateOrder: "dmy" };
    if (!mem.dateOrder) { let dm = 0, md = 0; for (const b of boxes) for (const m of b.text.matchAll(/(?:^|[^\d.,/-])(\d{1,2})([/.-])(\d{1,2})\2(?:20)?\d\d(?!\d)/g)) { if (+m[1] > 12 && +m[3] <= 12) dm++; else if (+m[3] > 12 && +m[1] <= 12) md++; } if (dm && !md) mem = { ...mem, dateOrder: "dmy" }; else if (md && !dm) mem = { ...mem, dateOrder: "mdy" }; }
    boxes = boxes.map(unstick); const { B, hh } = straighten(boxes); let rows = toRows(B, hh);
    rows = rows.filter((r) => !ADORNO.test(r.cells.map((c) => c.text).join(" ")));
    // 앞 장에서 넘어온 금액("VIENEN 21,675.00")은 품목이 아니다. 합계를 견줄 때만 쓴다
    rows = rows.filter((r) => { if (r.cells.length > 7 || !r.cells.some((c) => VIENE.test(c.text.trim())) || r.cells.length > 3 && !r.cells.every((c) => VIENE.test(c.text.trim()) || /^\W*(?:Q\s*)?[\d.,]+$|^[-–—]$/.test(c.text.trim()))) return true; const v = readNumber(r.cells[r.cells.length - 1].text.replace(/^\p{L}+\s*/u, ""), null); if (!v) return true; out.viene = r.cells.map((c) => readNumber(c.text.replace(/^\p{L}+\s*/u, ""), null)?.v).filter((x) => x > 0); return false; });
    rows = juntaUnidad(juntaTitulos(juntaGrupo(desune(rows, hh), hh), hh), hh);
    // 1. 제목 줄 찾기
    let hd = null;
    rows.forEach((r, i) => {
      if (r.cells.length < 2 || /^\W*(?:item\s*count|change|cash|cambio|vuelto|efectivo|sub\W?total)\b/i.test(r.cells[0].text) || /^\W*(?:gst|sst|vat|tax|iva)?\W*(?:summary|resumen|analysis)\b|^tax\s*code|^\W*rate\b/i.test(r.cells[0].text)) return;
      // 세금 요약표("CODE  AMOUNT  %  TAX")는 품목표가 아니다
      if (r.cells.some((c) => /\b(?:tax|gst|sst|vat|iva)\b/i.test(c.text)) && !r.cells.some((c) => /^(?:desc|qty|price|date)$/.test(concept(c.text) || ""))) return; let s = 0, n = 0; const used = new Set();
      for (const c of r.cells) { const best = Math.max(0, ...cols.map((k) => labelScore(c.text, k, mem))), known = concept(c.text); if (/\d{3,}/.test(c.text) || c.text.length > 40) { s -= .8; continue; } if (/[:：]\s*(?:\S|$)/.test(c.text)) { s -= .3; continue; } if (best >= .72 || known) { s += Math.max(best, .6); n++; used.add(known || c.text); } else s -= .15; }
      for (const q of [1, 2]) if (rows[i + q] && rows[i + q].cells.length >= Math.max(2, r.cells.length * .6) && rows[i + q].cells.some((c) => /^\D{0,3}\d[\d.,]*$/.test(c.text))) s += .4; // 아래에 숫자 줄이 이어지면 표의 제목이다
      if (n >= 2 && used.size >= 2 && (!hd || s > hd.s + .3)) hd = { s, i };
    });
    // 사이즈가 옆으로 늘어선 발주서: "XS S M L XL"이 있는 줄이 제목이다
    const curva = rows.findIndex((r) => tallas(r.cells.map((c) => c.text)).length > 0 && r.cells.some((c) => concept(c.text))); if (curva >= 0) hd = { s: 99, i: curva };
    // 낱말을 몰라도 모양으로 안다: 숫자가 없는 칸이 넷 넘게 있고, 바로 아래에 같은 자리의 줄이 이어지며 그 줄들에 숫자 칸이 여럿이다("Defecto | Cod. | Mayor | Menor")
    let solida = false; {
      const esNum = (t) => /^\D{0,3}\d[\d.,]*\s?%?\)?$/.test(t.trim()), porFranjas = (i) => { // 제목과 숫자의 자리가 어긋나도, 본문이 차지한 자리의 수와 순서가 제목과 같고 숫자 열 위에 숫자가 아닌 이름이 있으면 제목 줄이다
          const H = rows[i].cells, n = H.length; if (n < 4 || H.some((c) => c.text.length > 28 || /[:：]\s*\S/.test(c.text)) || !H.some((c) => /\p{L}{3}/u.test(c.text))) return 0;
          const C = []; for (let j = i + 1; j < rows.length && C.length < 14; j++) { const q = rows[j]; if (q.cells.length > n || q.cells.length < Math.max(3, n * .5) || q.cells.some((c) => TOTAL.test(c.text)) || q.Y - rows[j - 1].Y > 4 * hh) break; C.push({ cells: [...q.cells] }); } if (C.length < 3) return 0;
          despega(C, hh); const F = franjas(C, hh); if (!encajan(H, F)) return 0;
          let num = 0; for (const [k, f] of F.entries()) { const v = C.flatMap((q) => q.cells.filter((c) => c.L >= f.L - 1 && c.R <= f.R + 1)); if (v.length < 2 || v.filter((c) => esNum(c.text)).length < v.length * .8) continue; num++; if (!/\p{L}{2}/u.test(H[k].text) && !/^\p{L}{1,3}-?\d{1,2}$|^%$/u.test(H[k].text)) return 0; }
          return num >= 2 ? C.length * n : 0;
        },
        // 제목이 시각이나 달로 된 표("Equipo | 6:00 | 10:00", "Rubro | Nov. 2026 | Oct. 2026"): 그 줄에만 있고 아랫줄에는 없을 때 낱말로 본다
        forma = (i) => {
        const PER = /^(?:\d{1,2}:\d\d(?:\s?[ap]\.?\s?m\.?)?|\p{L}{3,10}\.?\s(?:de(?:l)?\s)?(?:20)?\d\d|20\d\d)$/iu, per = rows[i].cells.filter((c) => PER.test(c.text.trim())).length > 1 && rows[i + 1] && !rows[i + 1].cells.some((c) => PER.test(c.text.trim())), r = per ? { ...rows[i], cells: rows[i].cells.map((c) => (PER.test(c.text.trim()) ? { ...c, text: "Mes" } : c)) } : rows[i], n = r.cells.length; if (n < 4 || r.cells.some((c) => c.text.length > 28 || /[:：]\s*\S/.test(c.text) || /\d{3}/.test(c.text)) || r.cells.filter((c) => /\d/.test(c.text) && !/^\p{L}{1,4}[ .-]?\d{1,2}$/u.test(c.text)).length > n * .6 || !r.cells.some((c) => /\p{L}{3}/u.test(c.text)) || r.cells.filter((c) => esNum(c.text) && !/^\p{L}{1,3}-?\d{1,2}$/u.test(c.text)).length > 1) return 0;
        let k = 0, nums = 0; for (let j = i + 1; j < rows.length; j++) { const q = rows[j]; if (q.cells.length > n + 1 || q.cells.length < Math.max(3, n * .55) || q.cells.some((c) => TOTAL.test(c.text)) || q.Y - rows[j - 1].Y > 4 * hh) break; const enc = q.cells.filter((c) => r.cells.filter((h) => Math.min(h.R, c.R) - Math.max(h.L, c.L) > 0).length === 1).length; if (enc < q.cells.length * .5) break; k++; nums += q.cells.filter((c) => esNum(c.text)).length; }
        return k >= 2 && nums >= k * 2 ? k * n : 0;
      };
      const F = rows.map((_, i) => forma(i) || porFranjas(i)), mejor = F.indexOf(Math.max(...F)); if (curva < 0 && F[mejor] > 0 && (!hd || !F[hd.i] && rows[hd.i].cells.length <= rows[mejor].cells.length)) hd = { s: 50, i: mejor }; solida = !!hd && F[hd.i] > 0;
    }
    // 첫 표 아래에 제목이 다른 표가 또 있으면("2. Personal": Personal | Turnos | Pago) 섞지 않고, 읽지 않은 표가 있다고 알린다
    { const letra = (r) => r.cells.length > 1 && r.cells.some((c) => /\p{L}{3}/u.test(c.text)) && r.cells.every((c) => !/\d/.test(c.text) && /\p{L}/u.test(c.text) && (r.cells.length > 2 || /\p{L}{3}/u.test(c.text)) && c.text.length < 30 && !TOTAL.test(c.text)), num = (r) => r && r.cells.length > 1 && r.cells.some((c) => /^\D{0,3}\d[\d.,]*$/.test(c.text.trim())) && /\p{L}{3}/u.test(r.cells[0].text);
      const k = rows.findIndex((r, i) => i > (hd ? hd.i : 3) + 2 && letra(r) && num(rows[i + 1]) && (num(rows[i + 2]) || num(rows[i + 3])) && rows[i - 1].cells.length === 1 && !/\d{3}/.test(rows[i - 1].cells[0].text) && /\p{L}{3}/u.test(rows[i - 1].cells[0].text) && rows.slice(0, i).filter(num).length > 1); const ya = hd && rows[hd.i].cells.map((c) => tight(c.text)); if (k > 0 && !(ya && rows[k].cells.length > 3 && rows[k].cells.filter((c) => ya.includes(tight(c.text))).length >= rows[k].cells.length * .6)) { out.otraTabla = rows[k].cells.map((c) => c.text); rows = rows.slice(0, k - 1); } }
    let table = null;
    // 영수증 끝의 세금 요약("GST Summary" 아래)은 품목이 아니므로 표를 찾을 때 보지 않는다
    const kt = rows.findIndex((r, i) => i > 3 && (!hd || i > hd.i) && RESUMEN.test(r.cells[0].text)), todas = rows; if (kt > 0) rows = rows.slice(0, kt);
    // 여러 방법으로 읽어 보고, 합계로 증명되는 쪽을 고른다
    // readTable은 접힌 품명을 줄에 합치며 rows를 바꾸므로, 다른 방법이 바뀐 줄을 읽지 않게 복사본을 준다
    const copia = rows.map((r) => ({ ...r, cells: [...r.cells] })), hdt = hd && readTable(copia, hd.i, hh, cols, mem), pr = [hd && leerPrueba(rows, hd.i), leerPrueba(hd ? rows.slice(0, hd.i) : rows, -1), hd && leerPrueba(rows, -1)].filter(Boolean).sort((a, b) => b.n - a.n)[0] || (hd && leerPrueba(rows, hd.i, true)) || leerPrueba(rows, -1, true); let dobles = leerDobles(rows, hd ? hd.i : -1);
    const texto = (t) => t.rows.filter((f) => f.some((c) => c && LETRAS.test(c.text) && !UNIDAD.test(c.text.trim()))).length, conocidas = hdt ? new Set(hdt.cols.map((c) => concept(c.label)).filter(Boolean)).size : 0;
    // 수량×단가=금액이 맞는 줄 수: 제목으로 읽은 표가 셈이 덜 맞으면 합계로 증명된 쪽을 쓴다
    const cuadran = (t) => { const k = ["qty", "price", "amount"].map((x) => t.cols.findIndex((c) => concept(c.label) === x)); return k.includes(-1) ? 0 : t.rows.filter((f) => { const [q, p, a] = k.map((i) => (f[i] ? readNumber(f[i].text, null)?.v : null)); return q > 0 && p > 0 && Math.abs(q * p - a) < .011; }).length; };
    const prueba3 = (t) => { const K = t.cols.map((c, i) => (c.num >= .7 ? i : -1)).filter((i) => i >= 0), V = t.rows.map((f) => K.map((i) => (f[i] ? readNumber(f[i].text, null)?.v : null))); for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) for (let c = b + 1; c < K.length; c++) if (V.filter((v) => v[a] > 0 && v[b] > 0 && Math.abs(v[a] * v[b] - v[c]) < .011).length >= Math.max(2, V.length * .8)) return true; return false; };
    const prueba0 = (t) => { const K = t.cols.map((c, i) => (c.num >= .7 ? i : -1)).filter((i) => i >= 0), V = t.rows.map((f) => K.map((i) => (f[i] ? readNumber(f[i].text, null)?.v ?? null : null))); for (let c = 2; c < K.length; c++) for (let b = 1; b < c; b++) for (let a = 0; a < b; a++) { const B = V.filter((v) => v[a] !== null && v[b] !== null && v[c] !== null && Math.abs(v[a] * v[b] - v[c]) < .011); if (B.length === V.length && B.filter((v) => v[a] > 1 && v[b] > 0).length >= 2) return true; } return false; };
    // 나누어 적은 장부(차변, 대변)는 한 줄에 금액이 하나뿐이라 셈으로 증명되지 않는다
    const libro = hdt && ["debit", "credit"].every((k) => hdt.cols.some((c) => concept(c.label) === k)) && hdt.rows.length > (pr ? pr.n : 1);
    // 영수증에서 다음 줄로 접힌 품명은 제목으로 읽은 표에서 가져온다
    if (hdt && pr && hdt.rows.length === pr.n) { const L = pr.rows.map((f, i) => { const j = f.findIndex((c) => c && /\p{L}{2}/u.test(c.text)), c = f[j], g = c && hdt.rows[i].find((x) => x && x.text.length > c.text.length + 1 && x.text.startsWith(c.text + " ") && x.text.length < c.text.length + 40 && !/\d[.,]\d\d\b|^ \d+\s*x?$/i.test(x.text.slice(c.text.length))); return g && { f, j, g }; }).filter(Boolean); if (L.length >= pr.n * .6) for (const { f, j, g } of L) f[j] = g; }
    // 제목마다 한 칸씩 빈틈없이 채워진 표(요일별 시간표처럼)는 영수증이 아니다. 영수증으로 읽으면 가운데 열이 말없이 빠진다
    const rejilla = hdt && pr && curva < 0 && (hdt.rows.length >= 4 || hdt.cols.length >= 9) && hdt.rows.length >= pr.n && hdt.cols.length >= 6 && hdt.cols.every((c) => c.cells && c.cells.length === 1 && c.label && (c.num >= .95 || c.num <= .05)) && hdt.rows.every((f) => f.filter((c) => c && !c.unida && (c.qs || [1]).length === 1).length >= hdt.cols.length - 1) && llenas(hdt) >= hdt.rows.length * hdt.cols.length * .97;
    // 칸이 하나도 비지 않고, 열마다 모두 숫자이거나 모두 글이고, 제목 이름을 셋 넘게 아는 표
    const completa = hdt && pr && curva < 0 && hdt.cols.length >= 4 && hdt.cols.length > pr.cols.length - (cuadran(pr) ? 0 : 1) && hdt.rows.length >= 2 && hdt.rows.length >= pr.n && conocidas >= 3 && hdt.cols.every((c) => c.cells && c.cells.length === 1 && /\p{L}|%|#/u.test(c.label) && (c.num >= .95 || c.num <= .05)) && llenas(hdt) === hdt.rows.length * hdt.cols.length && hdt.rows.every((f) => f.every((c) => !c.pegada)) && cuadran(hdt) >= cuadran(pr);
    const resumen = hdt && pr && hdt.cols.some((c) => /\b(?:tax|gst|sst|vat|iva)\b/i.test(c.label)) && !hdt.cols.some((c) => /^(?:desc|qty|price|date|name|code)$/.test(concept(c.label) || ""));
    // 제목이 모두 글자이고, 열마다 한 가지 모양이며, 영수증으로 읽은 것보다 열도 값도 많은 표. 영수증으로 읽으면 이름 칸 둘이 붙거나 가운데 열이 빠진다
    const clara = (() => {
      if (!hdt || !pr || curva >= 0 || hdt.cols.length < 4 || hdt.cols.length <= pr.cols.length || hdt.rows.length < Math.max(2, pr.n) || conocidas < 2 || texto(hdt) < texto(pr) || llenas(hdt) <= llenas(pr) || llenas(hdt) < hdt.rows.length * hdt.cols.length * .7) return false;
      if (!hdt.cols.every((c) => c.cells && c.cells.length === 1 && !c.entero && /\p{L}{2}|%|#/u.test(c.label) && !/\d{3}/.test(c.label) && (c.num >= .85 || c.num <= .15)) || hdt.rows.some((f) => f.some((c) => c && c.pegada))) return false;
      const val = (c) => (c ? readNumber(c.text, null)?.v : null) || 0, suma = (t, k) => t.rows.reduce((a, f) => a + val(f[k]), 0), NU = hdt.cols.map((c, k) => (c.num >= .85 ? k : -1)).filter((k) => k >= 0), ka = pr.cols.findIndex((c) => concept(c.label) === "amount");
      // 영수증으로 읽은 쪽의 금액 합이 제목 표의 한 열과 같아야 한다. 줄이 절반도 안 되면 견줄 것이 없다
      if (pr.n >= hdt.rows.length * .5 && ka >= 0 && !NU.some((k) => Math.abs(suma(hdt, k) - suma(pr, ka)) < .011)) return false;
      const T = (f) => f.filter(Boolean).map((c) => tight(c.text)), pega = pr.rows.filter((f) => { const L = hdt.rows.flatMap((h) => (T(h).filter((x) => /[a-z가-힣]{3}/.test(x) && T(f).some((y) => y !== x && y.includes(x))).length > 1 ? [1] : [])); return L.length; }).length;
      return NU.length >= 2 || NU.length === 1 && pega >= pr.n * .6;
    })();
    // 수량×단가=금액이 줄마다 맞고(보내지 않은 줄은 0) 영수증으로 읽은 것보다 줄이 많은 표
    const cabal = !!hdt && !!pr && !resumen && curva < 0 && hdt.rows.length > pr.n && hdt.cols.length >= 5 && conocidas >= 4 && prueba0(hdt);
    const buena = cabal || hdt && !resumen && (completa || clara || libro || rejilla || solida && pr && cuadran(pr) < pr.n * .5 && hdt.cols.length >= 4 && hdt.rows.length >= pr.n && hdt.cols.every((c, i) => c.num >= .5 || c.n < hdt.rows.length * .3 || c.n >= hdt.rows.length * .9) && llenas(hdt) >= llenas(pr) + hdt.rows.length || hdt.cols.length >= 5 && conocidas >= 4 && pr && hdt.rows.length === pr.n && llenas(hdt) >= hdt.rows.length * hdt.cols.length * .9 && hdt.cols.every((c) => !c.cells || c.label === c.cells[0].text) && hdt.cols.every((c, i) => c.num >= .7 || hdt.rows.every((f) => f[i])) && prueba3(hdt) || curva >= 0 && hdt.rows.length >= (pr ? pr.n : 1) || (!pr || cuadran(hdt) >= cuadran(pr)) && (!pr || cuadran(hdt) >= 2 && !cuadran(pr) && cuadran(hdt) >= hdt.rows.length * .8 || (hdt.rows.length === pr.n && texto(hdt) >= Math.max(texto(pr), pr.n * (conocidas >= 4 ? .6 : 1)) && hdt.cols.filter((c) => c.num >= .7).length >= 2)));
    if (pr && dobles) { const suma = dobles.rows.reduce((a, f) => a + (f[3] ? readNumber(f[3].text, null)?.v || 0 : 0), 0); if (texto(pr) > texto(dobles) || dobles.rows.length !== pr.n || !(pr.totals[0] && Math.abs(suma - pr.totals[0].v) < .0051)) dobles = null; }
    const tk = !pr && !dobles && ((hd && leerTicket(rows, hd.i, hh)) || leerTicket(hd ? rows.slice(0, hd.i) : rows, -1, hh)), ficha = !tk && !(pr && pr.n > 1) && leerFicha(rows, hh);
    if (ficha && (!hd || (hd.i >= ficha.a && hd.i <= ficha.b))) { hd = null; out.ficha = ficha.pares; for (const x of ficha.pares) x.valor.b.par = x.nombre.b; }
    else if ((completa || clara || cabal) && !resumen || mem.cuadro && hdt && hdt.rows.length > 1) table = hdt; else if (dobles) table = dobles; else if (pr && !buena) table = pr; else if (tk) table = tk; else { const bq = leerBloques(rows, hh); if (bq && (!hdt || hdt.rows.length < bq.rows.length || llenas(bq) >= .88 * llenas(hdt))) table = bq; else table = hd ? hdt : readLoose(rows, hh); }
    if (table && table === hdt && curva < 0) segunda(table, copia, hd.i, hh, cols, mem);
    rows = (hdt && table === hdt ? copia : rows).concat(kt > 0 ? todas.slice(kt) : []);
    { const f = esFicha(table, desc); if (f) { table = null; hd = null; out.ficha = f; out.hojita = true; for (const r of rows) for (const c of r.cells) { const g = /^(\p{L}[\p{L} ]{2,22}?)\s+((?:Q|\$|₩)?\s?\d[\d.,]*[.,]\d\d)$/u.exec(c.text), a = g && part(c, 0, g[1].length), z = g && part(c, c.text.length - g[2].length, 999); if (a && z && !TOTAL.test(c.text)) f.push({ nombre: a, valor: z }); } } }
    if (!table && !out.ficha) table = leerPares(rows);
    if (table) table = conCodigo(conCantidad(table));
    if (!table && !out.ficha) { // "Nombre: María López"가 줄마다 이어지는 서류
      const f = []; for (const [i, r] of rows.entries()) for (const [j, c] of r.cells.entries()) {
        const v = r.cells[j + 1]; if (/^[^\d:：]{2,28}[:：]\s*$/.test(c.text) && v && !/[:：]\s*$/.test(v.text)) { f.push({ nombre: c, valor: v, i }); continue; }
        // 값이 다음 줄로 넘어간 경우("... setenta y cinco / quetzales")
        const u = f[f.length - 1]; if (u && u.i === i - 1 && r.cells.length === 1 && !/[:：\d]/.test(c.text) && r.Y - rows[i - 1].Y < 1.6 * hh && c.L > u.nombre.L + 2 * hh) { u.valor = join([u.valor, c]); continue; }
        const m = /^([^\d:：]{2,28}?)\s*[:：]\s*(\S.*)$/.exec(c.text); if (m) { const at = c.b.text.indexOf(m[2], m[1].length), a = part(c, 0, m[1].length), b = part(c, at, 999); if (a && b) f.push({ nombre: a, valor: b, i }); } }
      if (f.length >= 3) out.ficha = f;
    }
    if (table !== dobles || !table) { const f = leerCasillas(rows, hh); if (f && (!table || table === hdt || table.rows.length <= f.length)) { table = null; hd = null; out.ficha = f; for (const x of f) x.valor.b.par = x.nombre.b; } }
    // 두 열짜리 표("Concepto | Valor Q")는 서류에 적힌 제목을 그대로 쓴다
    if (table && table !== hdt && hd && table.cols.length === 2) { const H = todas[hd.i].cells; if (H.length === 2 && /^(?:concepto|descripci[oó]n|detalle|art[ií]culo|description|적요|내용)$/i.test(H[0].text.trim()) && /^(?:valor|monto|importe|total|precio|amount|금액)\s*\(?(?:Q|US\$|\$)?\.?\)?$/i.test(H[1].text.trim())) { H.forEach((c, i) => (table.cols[i].label = c.text)); table.used.push(...H.map((c) => c.b)); } }
    if (table) rellena(table); if (table && table === hdt && curva >= 0) table = curvaDe(table, cols, mem);
    // FEL: "IVA 1535.95"처럼 적힌 칸은 숫자만 남긴다. 처음 만드는 엑셀이든 쓰던 엑셀의 IVA 열이든 똑같이 들어간다
    if (table) table.cols.forEach((h, i) => { const v = table.rows.map((f) => f[i]).filter(Boolean); if (!v.length || !v.every((x) => /^IVA\s*:?\s*Q?\.?\s*\d[\d.,]*$/i.test(x.text))) return; h.iva = true; h.num = h.dig = 1; for (const f of table.rows) if (f[i]) f[i] = { ...f[i], ...part(f[i], f[i].text.search(/\d/), 999) }; h.sample = v.slice(0, 2).map((x) => x.text.replace(/^\D+/, "")); });
    const inTable = new Set(table ? table.used : []), free = [];
    // 같은 제목이 되풀이되면 바로 윗줄이 묶음 이름이다: "Empaques del Valle | Impresos" 아래 "Precio Total Precio Total"
    if (table && table === hdt) { const T = table.cols.map((c) => tight(c.label || "")), arriba = todas[hd.i - 1], G = arriba ? arriba.cells : [], k = G.length; if (k > 1 && G.every((c) => !/\d|[:：]/.test(c.text) && c.text.length < 40) && T.some((x) => x && T.filter((y) => y === x).length === k) && T.every((x) => [1, k].includes(T.filter((y) => y === x).length))) { out.grupos = table.cols.map((c, i) => { const v = T.map((x, j) => (x === T[i] ? j : -1)).filter((j) => j >= 0); return v.length === k ? G[v.indexOf(i)].text.trim() : ""; }); for (const c of G) inTable.add(c.b); } }
    for (const r of rows) for (const c of r.cells) if (!inTable.has(c.b)) for (const k of parts(c)) free.push({ ...k, row: r });
    if (!table && !(out.ficha && out.ficha.length > 3)) { const f = leerSuma(rows); if (f) { table = f; hd = null; delete out.ficha; delete out.hojita; } }
    if (table) { parteDos(table, hh); subeTitulo(table); firmas(table); libras(table); dosMontos(table); tresMontos(table); pieConNombre(table); if (hd && table === hdt) apartados(table, copia, hd.i); pieProbado(table); sinNumero(table); numeroNota(table); }
    // 표 아래에 이름과 금액으로 적힌 소계, 세금, 할인, 운임
    if (table) {
      const pie = (table.abajo || []).map((x) => ({ ...x, v: readNumber(x.valor.text, null)?.v })); for (const r of rows.concat(todas)) { const i = r.cells.findIndex((c) => PIE.test(c.text) || c.Y > (table.totals?.[0]?.cell?.Y ?? Infinity) + .5 * hh && /^\p{L}[\p{L} .-]{2,24}\s+Q\.?\s?\d[\d,]*\.\d\d$/u.test(c.text.trim())); if (i < 0) continue; const c = r.cells[i], v = r.cells[i + 1] && /^[-(]?\s*(?:Q|US|\$|₩)*\.?\s*\$?\d[\d.,]*\)?$/.test(r.cells[i + 1].text) ? r.cells[i + 1] : null, m = v ? null : /^(.*?\p{L}.*?)\s*[:：]?\s+((?:Q|US|\$)*\.?\s*\$?\d[\d,]*\.\d\d)$/u.exec(c.text), val = v || (m && c.b.text === c.text && part(c, c.text.length - m[2].length, 999)); if (!val || table.cols.some((h) => h.cells && h.cells[0] === c)) continue; const nombre = (m ? m[1] : c.text).replace(/[\s:：]+$/, ""); if (!pie.some((x) => tight(x.nombre) === tight(nombre)) && Y1(table) < c.Y) pie.push({ nombre, valor: val, v: readNumber(val.text, null)?.v }); }
      if (pie.length) { out.pie = pie; mem = { ...mem, pie }; }
    }
    // 2. 표의 열을 엑셀 열에 맞추기
    const assign = new Map();
    if (table) {
      const noVa = (ti) => mem.aliases?.[tight(table.cols[ti].label)] === null || !!mem.quietos && mem.quietos.includes(tight(table.cols[ti].label)) && !mem.aliases?.[tight(table.cols[ti].label)], pairs = []; if (desc.nuevo) for (const c of cols) if (c.ti !== undefined && table.cols[c.ti] && table.cols[c.ti].label === c.lab) pairs.push([9, c.ti, c]); const hayDesc = table.cols.some((t) => tight(t.label) !== "item" && concept(t.label) === "desc"), papel = desc.nuevo ? new Map() : papeles(table, cols, hayDesc), roles = new Set([...papel.values()].map((x) => concept(x)).filter(Boolean)); table.cols.forEach((t, ti) => cols.forEach((c) => { const rot = hayDesc && tight(t.label) === "item" && tight(c.name) !== "item" ? "código" : t.label, propio = labelScore(rot, c, mem), kc = concept(c.name), s = (propio >= 1 || !roles.has(kc) ? propio : papel.has(ti) ? (concept(papel.get(ti)) === kc ? .97 : 0) : propio - .3) - (t.n ? 0 : .3) - typeGap(t, c); if (s >= .6 && s < .7 && concept(c.name) === "docno" && concept(rot) === "code" && findField(c, free, rows, hh, mem)) return; /* 서류 번호가 따로 적혀 있으면 품목 코드를 그 칸에 넣지 않는다 */ if (s >= .6) pairs.push([s, ti, c]); }));
      const ut = new Set(table.cols.map((_, ti) => ti).filter(noVa)), uc = new Set(); pairs.sort((a, b) => b[0] - a[0]);
      for (const [, ti, c] of pairs) if (!ut.has(ti) && !uc.has(c.c)) { ut.add(ti); uc.add(c.c); assign.set(c.c, ti); }
      // 표에 날짜 열이 있는데("Issued", "Paid on") 엑셀의 날짜 칸이 비면 거기서 가져온다. 이름이 '지급'이면 지급일, 아니면 발행일이나 첫 날짜 열이다
      if (!desc.nuevo) { const F = table.cols.map((t, ti) => ti).filter((ti) => !ut.has(ti) && table.cols[ti].fecha), D = cols.filter((c) => !uc.has(c.c) && (c.type === "date" || concept(c.name) === "date")), PAGO = /pag|paid|pay|지급|결제/i, VENCE = /venc|due|만기/i; for (const c of D) { const L = F.filter((ti) => !ut.has(ti)), ti = L.find((i) => (PAGO.test(c.name) ? PAGO.test(table.cols[i].label) : VENCE.test(c.name) ? VENCE.test(table.cols[i].label) : !PAGO.test(table.cols[i].label) && !VENCE.test(table.cols[i].label))); if (ti !== undefined) { ut.add(ti); uc.add(c.c); assign.set(c.c, ti); } } }
      // 제목은 달라도 값이 그 엑셀 열에 늘 적던 것이면("De dónde": Setul, Rax Pek → "Aldea") 그 열이다
      if (!desc.nuevo) for (const c of cols) { if (uc.has(c.c) || c.type === "number" || c.type === "date" || !c.lex || c.lex.length < 2) continue; const X = new Set(c.lex.map((x) => tight(x))), ti = table.cols.findIndex((t, i) => { if (ut.has(i) || t.num > .3) return false; const v = table.rows.map((f) => f[i] && tight(f[i].text)).filter(Boolean), si = v.filter((x) => X.has(x)); return si.length >= v.length * .5 && new Set(si).size >= 2; }); if (ti >= 0) { ut.add(ti); uc.add(c.c); assign.set(c.c, ti); } }
      // 엑셀의 품명 칸이 비었고, 표에 짝을 못 찾은 글 열이 꼭 하나면("Cuota de", "Motivo") 그 글을 넣고 확인하게 한다
      if (!desc.nuevo) { const D = cols.filter((c) => !uc.has(c.c) && concept(c.name) === "desc" && c.type !== "number"), G = table.cols.map((t, ti) => ti).filter((ti) => !ut.has(ti) && table.cols[ti].n >= table.rows.length * .6 && !table.cols[ti].fecha && (table.cols[ti].dig ?? table.cols[ti].num) <= .1 && !/^(?:date|docno|party|customer|nit|code|po|size|color|unit|name|note|style|line|addr|loc|seq)$/.test(concept(table.cols[ti].label) || "") && table.rows.filter((f) => f[ti] && /\p{L}{3}/u.test(f[ti].text)).length >= 2); if (D.length === 1 && G.length === 1) { ut.add(G[0]); uc.add(D[0].c); assign.set(D[0].c, G[0]); } }
      // 제목을 알아보지 못한 숫자 열이 하나, 짝을 못 찾은 숫자 열이 하나면 서로 짝이다. 확인하도록 표시한다
      const st = table.cols.map((t, ti) => ti).filter((ti) => !ut.has(ti) && table.cols[ti].n >= 2 && table.cols[ti].num >= .8 && !concept(table.cols[ti].label)), sc = cols.filter((c) => !uc.has(c.c) && c.type === "number" && /^(qty|price|amount|hours|extra)$/.test(concept(c.name) || ""));
      if (st.length === 1 && sc.length === 1 && !(roles.size && !roles.has(concept(sc[0].name)) && table.cols.some((t, i) => papel.has(i) && i === st[0]))) { assign.set(sc[0].c, st[0]); out.pareja = sc[0].c; }
      table.cols.forEach((t, i) => out.header.push({ label: t.label, col: [...assign].find(([, ti]) => ti === i)?.[0] ?? null, sample: t.sample, i }));
    }
    if (table) out.asg = new Map([...assign].map(([c, i]) => [i, c]));
    // 3. 표 밖의 값(날짜, 번호, 상호 등)
    const techo = Math.min(...todas.flatMap((r) => r.cells).filter((c) => inTable.has(c.b)).map((c) => c.Y));
    const once = {};
    for (const c of cols) if (!assign.has(c.c)) { const hojita = out.hojita && out.ficha.filter((x) => c.type !== "number" || /\d/.test(x.valor.text)).map((x) => ({ v: x.valor, s: labelScore(x.nombre.text.replace(/[\s:：]+$/, ""), c, mem) - (/anterior|previo/i.test(x.nombre.text) && !/anterior|previo/i.test(c.name) ? .3 : 0) })).filter((x) => x.s >= .78 && !(c.type === "number" && HORAFECHA.test(x.v.text))).sort((a, b) => b.s - a.s)[0]; if (hojita) { once[c.c] = hojita.v; continue; } const largo = c.type !== "number" && out.ficha && out.ficha.find((x) => x.valor.qs?.length > 1 && labelScore(x.nombre.text.replace(/[\s:：]+$/, ""), c, mem) >= .85), v = largo ? largo.valor : findField(!desc.nuevo && tight(c.name) === "papel" ? { ...c, name: "No. documento" } : c, free, rows, hh, mem, techo); if (v && !(c.type === "number" && (!/\d/.test(v.text) || HORAFECHA.test(v.text) || table && table.rows.length > 2 && !v.unaVez && v.Y > Y1(table))) && !(concept(c.name) === "party" && SIN_ANIO.test(v.text.trim()) && sinAnio(v.text))) once[c.c] = v; }
    // 4. 행 만들기
    // 표 바로 아래의 안내문("Revise el sello…  Depósito de envase 300.00"): 숫자 열 둘 이상에 글이 들어간 마지막 줄은 품목이 아니다
    if (table && table.rows.length > 2 && table.rows[table.rows.length - 1].filter(Boolean).every((c) => /^\p{L}[\p{L} .]*:\s*[\d.,]+$/u.test(c.text.trim()))) table.rows.pop();
    if (table && table.rows.length > 2 && table.rows.every((f) => !f.otra)) { const f = table.rows[table.rows.length - 1], NU = table.cols.map((c, i) => i).filter((i) => table.rows.slice(0, -1).every((g) => !g[i] || readNumber(g[i].text) && !/\p{L}{3}/u.test(g[i].text))); if (NU.filter((i) => f[i]).length && NU.filter((i) => f[i] && /\p{L}{3}/u.test(f[i].text)).length >= 2) table.rows.pop(); }
    const R = table ? table.rows : [null], mano = !!table && aMano(table);
    R.forEach((row, ri) => {
      const o = {}; let any = false;
      for (const c of cols) {
        const cell = assign.has(c.c) ? row[assign.get(c.c)] : once[c.c];
        if (!cell && row && row.otra && assign.has(c.c)) { o[c.c] = { text: "", flags: [], none: false }; continue; }
        // 서류에 한 번 적힌 소계나 세금은 첫 줄에만 넣는다. 줄마다 되풀이하면 열을 더했을 때 몇 배가 된다
        if (cell && cell.unaVez && ri > 0) { o[c.c] = { text: "", flags: [], none: true }; continue; }
        if (!cell) { o[c.c] = { text: "", flags: assign.has(c.c) && !(row && row.completa && table.curva.includes(assign.get(c.c))) ? ["empty"] : [], none: !assign.has(c.c) }; continue; }
        if (assign.has(c.c) && mano && c.type !== "number") { const v = o[c.c] = value(c, cell, mem); any = true; if (concept(c.name) === "size" && !TALLA.test(v.text)) { v.text = v.text.replace(/X[I1l]$/, "XL"); if (!v.flags.length) v.flags.push("low"); } else if (cell.b.conf < .985 && !v.flags.length) v.flags.push("low"); continue; }
        o[c.c] = assign.has(c.c) ? value(c, cell, mem) : { ...value(c, cell, mem), shared: true }; any = true;
      }
      if (any) out.rows.push(o);
    });
    if (out.pareja !== undefined) for (const o of out.rows) if (o[out.pareja].text && !o[out.pareja].flags.includes("low")) o[out.pareja].flags.push("low");
    { const de = (k) => cols.find((c) => concept(c.name) === k && assign.has(c.c)), a = de("amount"); if (a) for (const o of out.rows) if (o[a.c].num < 0) for (const c of [de("qty"), de("price")]) if (c && !o[c.c].text) o[c.c].flags = []; }
    // 어떤 행에도 없던 빈칸은 원래 빈칸일 수 있다: 절반 넘게 비면 표시하지 않는다
    // 입금과 출금처럼 둘 중 하나만 적는 열은 짝이 차 있으면 빈칸이 맞다
    for (const [u, w] of [["debit", "credit"], ["in", "out"]]) { const deb = cols.find((c) => concept(c.name) === u && assign.has(c.c)), cre = cols.find((c) => concept(c.name) === w && assign.has(c.c)), sal = cols.find((c) => concept(c.name) === "final"); if (deb && cre) for (const o of out.rows) if (u === "in" && !o[deb.c].text && !o[cre.c].text && sal && o[sal.c].text) o[deb.c].flags = o[cre.c].flags = []; if (deb && cre) for (const o of out.rows) for (const [x, y] of [[deb, cre], [cre, deb]]) if (!o[x.c].text && o[y.c].text) o[x.c].flags = o[x.c].flags.filter((f) => f !== "empty"); }
    // "지급액 - 공제 = 실수령"이 다른 줄에서 맞으면, 공제가 빈 줄은 두 금액이 같을 때 원래 빈칸이다
    { const C = cols.filter((c) => c.type === "number" && assign.has(c.c)), n = (o, c) => o[c.c].num ?? null; for (const c of C) { const V = out.rows.filter((o) => !o[c.c].text); if (!V.length || V.length === out.rows.length) continue; const LL = out.rows.filter((o) => o[c.c].text); if (LL.length < 2) continue; const par = C.flatMap((a) => C.map((b) => [a, b])).find(([a, b]) => a !== b && a !== c && b !== c && LL.every((o) => n(o, a) !== null && n(o, b) !== null && n(o, c) !== null && Math.abs(n(o, a) - n(o, c) - n(o, b)) < .011)); if (par) for (const o of V) if (n(o, par[0]) !== null && n(o, par[0]) === n(o, par[1])) o[c.c].flags = o[c.c].flags.filter((f) => f !== "empty"); } }
    // 비고 칸은 비어 있는 것이 보통이다
    for (const c of cols) if (concept(c.name) === "note") out.rows.forEach((r) => (r[c.c].flags = r[c.c].flags.filter((f) => f !== "empty")));
    for (const c of cols) if (assign.has(c.c)) { const e = out.rows.filter((r) => r[c.c].flags.includes("empty")).length; if ((e === out.rows.length || (e >= 5 && e >= out.rows.length * .7)) && !(c.type === "number" && /^(qty|price|amount)$/.test(concept(c.name) || ""))) out.rows.forEach((r) => (r[c.c].flags = r[c.c].flags.filter((f) => f !== "empty"))); }
    for (const c of cols) if (assign.has(c.c) && c.type !== "number" && c.type !== "date") {
      const v = out.rows.map((r) => r[c.c]).filter((x) => x.text), al = v.filter((x) => /\p{L}/u.test(x.text));
      if (v.length > 2 && al.length >= v.length * .6) { for (const x of v) if (/^[015]+$/.test(x.text)) { x.flags.push("low"); x.text = x.text.replace(/5/g, "S").replace(/0/g, "O").replace(/1/g, "L"); } }
      else if (al.length > 1 && concept(c.name) === "size") { for (const x of v) if (/^[0158]$/.test(x.text)) { if (!x.flags.includes("low")) x.flags.push("low"); if (x.text === "5") x.hint = "S"; } }
    }
    // 사이즈가 모두 글자인 표에서 "S"는 5가 아니다. 5로도 읽힐 수 있다는 이유만으로 묻지 않는다
    for (const c of cols) if (assign.has(c.c) && concept(c.name) === "size") { const v = out.rows.map((r) => r[c.c]).filter((x) => x.text); if (v.length > 3 && v.every((x) => /^\d?X{0,4}[SML]$/.test(x.text))) for (const x of v) if (x.letra && x.flags.join() === "low") x.flags = []; }
    // 코드의 모양이 다른 줄과 한 글자만 다른 칸("TL.277"과 "TL-210"), 인치 표시를 도로 읽은 칸(2°)은 묻는다
    for (const c of cols) if (assign.has(c.c) && c.type !== "number" && c.type !== "date") {
      const v = out.rows.map((r) => r[c.c]).filter((x) => x.text), guion = v.filter((x) => /^[A-Z]{1,4}-\d+$/.test(x.text)).length;
      for (const x of v) { const h = guion >= 3 && /^[A-Z]{1,4}[._ ]\d+$/.test(x.text) ? x.text.replace(/[._ ]/, "-") : /\d°(?!\s?[CF]\b)/.test(x.text) ? x.text.replace(/(\d)°/g, '$1"') : ""; if (h) { x.hint = x.text; x.text = h; if (!x.flags.includes("low")) x.flags.push("low"); } }
    }
    // 코드의 첫 글자 I, O, S, B가 어떤 줄에서만 1, 0, 5, 8로 읽힌 열("I1003" 사이의 "11002"): 글자로 읽힌 줄이 셋 가운데 하나를 넘으면 모두 글자다
    for (const c of cols) if (assign.has(c.c) && c.type !== "number" && c.type !== "date") {
      const v = out.rows.map((r) => r[c.c]).filter((x) => /^\S{3,12}$/.test(x.text)); if (v.length < 4 || v.length < out.rows.length * .8) continue;
      for (const [L, d, re] of [["I", "1", /^I\d{2,}$/], ["O", "0", /^O\d{2,}$/], ["S", "5", /^S\d{2,}$/], ["B", "8", /^B\d{2,}$/]]) {
        const A = v.filter((x) => re.test(x.text)); if (A.length < 2 || A.length < v.length * .34 || v.some((x) => /^\p{L}/u.test(x.text) && x.text[0] !== L)) continue; const len = median(A.map((x) => x.text.length));
        for (const x of v) { const seguro = Math.min(1, ...(x.chars || []).filter((h) => /\d/.test(h.ch)).slice(re.test(x.text) ? 0 : 1).map((h) => h.p)) >= .9; if (x.text.length === len && x.text[0] === d && /^\d+$/.test(x.text)) { x.hint = x.text; x.text = L + x.text.slice(1); x.flags = ["low"]; } else if (A.includes(x) && x.text.length === len) { if (seguro) x.flags = x.flags.filter((f) => f !== "low"); } else if (!x.flags.includes("low")) { x.flags.push("low"); if (/^\d+$/.test(x.text) && x.text.length === len - 1) x.hint = L + x.text; } }
        break;
      }
    }
    // 기준이 없는 새 열: 소수 줄이 하나도 없고 "2.258"만 있으면 쉼표를 점으로 읽은 것이다
    for (const c of cols) if (assign.has(c.c) && c.type === "number" && c.dec === undefined && (!/^(price|weight|amount|hours|extra)$/.test(concept(c.name) || "") || /단가|금액|합계/.test(c.name))) {
      const v = out.rows.map((r) => r[c.c]).filter((x) => x.num !== undefined), raw = (x) => x.raw.replace(/[^\d.,]/g, ""), A = v.filter((x) => /^\d{1,3}\.\d{3}$/.test(raw(x))); if (!A.length || v.some((x) => /[.,]\d{1,2}$/.test(raw(x)))) continue;
      const seguro = v.some((x) => /^\d{1,3}(,\d{3})+$/.test(raw(x))); for (const x of A) { x.num = +raw(x).replace(".", ""); x.text = String(x.num); x.flags = x.flags.filter((f) => f !== "sep"); if (!seguro) x.flags.push("sep"); }
    }
    // 소수를 쉼표로 적는 서류("1.482,50")에서는 "18,450"도 18.45이다
    { const v = boxes.flatMap((b) => b.text.match(/\d[\d.,]*\d/g) || []), co = v.filter((x) => /\d,\d\d$/.test(x)).length; if (co > 3 && !v.some((x) => /\d\.\d\d$/.test(x))) for (const o of out.rows) for (const c of cols) { const x = o[c.c], k = x && c.type === "number" && x.num !== undefined && /^\D*(\d{1,3}),(\d{3})\D*$/.exec(x.raw || ""); if (!k) continue; x.num = Math.sign(x.num || 1) * +(k[1] + "." + k[2]); x.text = String(x.num); x.flags = x.flags.filter((f) => f !== "sep"); } }
    // 하나씩 커지는 번호 사이에서 자릿수만 다른 것은 잘못 읽은 것이다(5130, 51311, 5132)
    for (const c of cols) { const v = out.rows.map((o) => o[c.c]), n = v.map((x) => (x && /^\d{3,}$/.test(x.text) ? +x.text : null)); if (n.length > 3) v.forEach((x, i) => { const a = n[i - 1], b = n[i + 1]; if (n[i] && x.flags && !x.flags.length && (a && b && b - a === 2 && n[i] !== a + 1 && n.filter((y, j) => j && y === n[j - 1] + 1).length > n.length * .5)) x.flags.push("low"); }); }
    if (table && table.porCaja) out.porCaja = true;
    // 제목은 있는데 한 줄도 읽지 못한 열. 손으로 쓴 값을 놓쳤을 수 있어 알려 준다
    if (table && table.rows.length > 1) out.vacias = table.cols.filter((c) => c.cells && c.cells[0] && !c.n && /\p{L}{3}/u.test(c.label) && !/firma|sign|서명|observ|nota/i.test(c.label)).map((c) => arregla(c.label));
    // 서류가 실제로 청구하는 총액. 줄의 합이 할인이나 운임 전의 소계와 같을 때 구별해서 말해 준다
    { const g = todas.filter((x) => /^\W*(?:gran |grand )?total(?: (?:due|a pagar|general|factura|invoice|amount))?\b(?!.*\b(?:pcs|pzs|piezas|bultos|ctns?|cartons?|docenas|cortado)\b)/i.test((x.cells.find((c) => TOTAL.test(c.text)) || x.cells[0]).text)).map((x) => [...x.cells.map((c) => c.text).join(" ").matchAll(/\d[\d.,]*[.,]\d\d(?!\d)/g)].map((y) => readNumber(y[0], null)?.v).pop()).filter(Boolean); if (g.length) out.gran = g[g.length - 1]; }
    if (table) out.want = wants(table, assign, boxes);
    if (table) {
      out.fuera = fuera(table, todas, hh); const N = table.rows.length;
      // 줄 수만큼 빠졌으면 열이 통째로 빠진 것이다. 제목으로 읽은 표에 그 열이 있으면 이름을 알려 주고, 그 표로 바꿀 수 있게 한다
      if (out.fuera.length >= Math.max(2, N) || out.fuera.some((x) => x.i < 0)) { out.faltaCol = N >= 4 || out.fuera.some((x) => x.i < 0); if (hdt && hdt !== table && hdt.rows.length === N && texto(hdt) >= texto(table) && fuera(hdt, todas, hh).length < out.fuera.length * .3) { out.cuadro = out.faltaCol = true; out.titulos = hdt.cols.filter((h) => h.label && !/^\W*$/.test(h.label) && !table.cols.some((k) => k.label && (tight(k.label) === tight(h.label) || concept(k.label) && concept(k.label) === concept(h.label))) && out.fuera.filter((x) => x.X > h.cells?.[0].L - hh && x.X < h.cells?.[0].R + hh).length >= N * .5).map((h) => arregla(h.label)); } }
    }
    if (table) for (const t of table.totals) { const c = [...assign].find(([, ti]) => ti === t.i)?.[0]; out.totals.push({ c: c ?? null, i: t.i, v: t.v, cell: t.cell }); }
    // 표 위에 쌍점 없이 "이름 | 값"으로 두 줄 넘게 나란히 적힌 것("Dependencia | Secretaría Municipal")
    { const P = todas.filter((r) => r.Y < techo && r.cells.length === 2 && /^\p{L}[^\d:：]{2,24}$/u.test(r.cells[0].text) && !r.cells.some((c) => inTable.has(c.b))), A = P.filter((r) => P.some((q) => q !== r && Math.abs(q.cells[0].L - r.cells[0].L) < hh && Math.abs(q.cells[1].L - r.cells[1].L) < hh)); if (A.length >= 2) out.pares = A.map((r) => ({ nombre: r.cells[0].text, valor: r.cells[1].text })); }
    out.free = free.map((c) => c.text).concat((table && table.netos) || []); out.table = table;
    // 쉼표가 소수점인 서류면 "7,85"마다 묻지 않는다
    { const v = boxes.flatMap((b) => b.text.match(/\d[\d.,]*\d/g) || []), co = v.filter((x) => /\d,\d\d$/.test(x)).length; if (co > 4 && co > 5 * v.filter((x) => /\d\.\d\d$/.test(x)).length) for (const r of out.rows) for (const x of Object.values(r)) if (x.flags && x.flags.includes("sep") && /\d,\d{1,2}\)?\s*%?\s*$/.test(x.raw || "")) x.flags = x.flags.filter((f) => f !== "sep"); }
    ceros(out, cols); check(out, desc, cols);
    return out;
  }
  // 다른 줄에서 "Exento + Gravado = Total"이면, Gravado와 Total이 같은 줄의 빈 Exento는 정말 빈칸이다
  function ceros(out, cols) {
    const K = cols.filter((c) => c.type === "number").map((c) => c.c), N = (r, c) => { const x = r[c]; if (!x || x.text === "") return null; const p = XL.parseNumber(x.text); return p ? p.v : null; }, ig = (a, b) => Math.abs(a - b) < .0151;
    for (const c of K) { const F = out.rows.filter((r) => r[c]?.flags?.join() === "empty"); if (!F.length) continue; for (const a of K) for (const b of K) { if (a === b || a === c || b === c) continue; const L = out.rows.filter((r) => [a, b, c].every((k) => N(r, k) !== null) && N(r, c) !== 0); if (L.length < 2 || L.filter((r) => ig(N(r, c) + N(r, a), N(r, b))).length < L.length * .8) continue; for (const r of F) if (N(r, a) !== null && N(r, b) !== null && ig(N(r, a), N(r, b))) r[c].flags = []; } }
  }
  // 표의 줄 옆에 적혀 있는데 어느 칸에도 들어가지 않은 글자. 합계가 맞아도 열이 통째로 빠질 수 있어서 자리로 확인한다
  function fuera(table, rows, hh) {
    const C = table.rows.map((f) => f.filter(Boolean)), out = [];
    const cajas = (c) => (c.qs && c.qs.length > 1 ? c.qs.map((q) => ({ L: Math.min(...q.map((p) => p[0])), R: Math.max(...q.map((p) => p[0])) })) : []);
    C.forEach((f, i) => {
      const ys = f.map((c) => c.Y), y0 = Math.min(...ys) - .45 * hh, y1 = Math.max(...ys) + .45 * hh;
      for (const r of rows) for (const c of r.cells) {
        if (c.Y < y0 || c.Y > y1 || !/[\p{L}\d]/u.test(c.text) || TOTAL.test(c.text) || /^\W*(?:sr|zrl?|s|x|rm|q|\d+\s?x|x\s?\d*|0+(?:[.,]0+)?\s?%?)\W*$/i.test(c.text) && !(table.cols.length > 5) || out.some((x) => x.c === c)) continue;
        const w = c.R - c.L, junto = C.slice(Math.max(0, i - 1), i + 2).flat(); if (junto.some((x) => Math.abs(x.Y - c.Y) < .9 * hh && [x, ...cajas(x)].some((k) => Math.min(k.R, c.R) - Math.max(k.L, c.L) > .4 * w))) continue;
        if (tight(c.text).length > 3 && junto.some((x) => tight(x.text).includes(tight(c.text)))) continue;
        out.push({ c, i });
      }
    });
    // 표와 같은 모양인데 통째로 빠진 줄
    const Y = C.map((f) => Math.min(...f.map((c) => c.Y))), paso = Y.length > 1 ? (Y[Y.length - 1] - Y[0]) / (Y.length - 1) : 2 * hh, todas = C.flat(), n = Math.max(...C.map((f) => f.length)), tope = Math.max(-1e9, ...table.cols.flatMap((k) => (k.cells || []).slice(0, 1).map((c) => c.Y)).filter((y) => y < Y[0])) + .8 * hh;
    for (const r of rows) {
      const cs = r.cells.filter((c) => /[\p{L}\d]/u.test(c.text)); if (cs.length < Math.max(3, n * .6) || cs.some((c) => TOTAL.test(c.text) || /[:：]/.test(c.text)) || !cs.some((c) => /^\D{0,2}\d[\d.,]*$/.test(c.text)) || r.Y < tope || r.Y < Y[0] - 2.5 * paso || r.Y > Y[Y.length - 1] + 2.5 * paso || todas.some((x) => Math.abs(x.Y - r.Y) < .7 * hh || (x.qs && cs.some((c) => x.qs.includes(c.b.q))))) continue;
      if (cs.filter((c) => todas.some((x) => Math.min(x.R, c.R) - Math.max(x.L, c.L) > .3 * Math.min(x.R - x.L, c.R - c.L))).length >= cs.length * .7) for (const c of cs) out.push({ c, i: -1 });
    }
    return out.map(({ c, i }) => ({ text: c.text, q: c.b.q, i, X: (c.L + c.R) / 2 }));
  }
  // 한 칸에 글이 여러 줄인 표: 줄 간격이 좁은 묶음과 묶음 사이의 넓은 틈으로 행을, 글의 왼쪽 끝으로 열을 나눈다
  const llenas = (t) => t.rows.reduce((s, r) => s + r.filter((c) => c && !c.unida).length, 0);
  function leerBloques(rows, hh) {
    if (rows.length < 12) return null; const gaps = rows.slice(1).map((r, i) => r.Y - rows[i].Y), s = gaps.slice().sort((a, b) => a - b), g0 = s[Math.floor(s.length * .3)], corte = 1.75 * g0, G = [[rows[0]]]; gaps.forEach((g, i) => (g > corte ? G.push([rows[i + 1]]) : G[G.length - 1].push(rows[i + 1])));
    // 제목: 숫자가 거의 없는 칸이 5개 넘게 있고, 바로 아래에 묶음이 이어지는 줄
    let hi = -1; rows.some((r, i) => { if (r.cells.length >= 5 && r.cells.filter((c) => !/\d/.test(c.text) && c.text.length < 26).length >= r.cells.length * .8 && r.cells.every((c) => c.R - c.L < 16 * hh)) { hi = i; return true; } return false; }); if (hi < 0) return null;
    let H = rows[hi].cells, bl = G.map((g) => g.filter((r) => rows.indexOf(r) > hi)).filter((g) => g.length); if (bl.length < 4 || bl.filter((g) => g.length >= 2).length < bl.length * .7) return null;
    // 제목 둘째 줄이 첫 묶음에 붙은 경우: 칸이 하나뿐인 앞줄을 뗀다
    const extra = []; while (bl[0].length > 1 && bl[0][0].cells.length < Math.max(2, H.length * .25)) extra.push(...bl[0].shift().cells);
    const lefts = bl.flatMap((g, i) => g.flatMap((r) => r.cells.map((c) => ({ x: c.L, i }))));
    // 제목 글자를 읽지 못한 열: 묶음마다 같은 자리에서 시작하는 글이 있는데 그 위에 제목이 없다. 이름 없는 열로 둔다
    { const nue = []; for (const p of lefts) { const v = lefts.filter((q) => Math.abs(q.x - p.x) < .45 * hh); if (new Set(v.map((q) => q.i)).size < bl.length * .7) continue; const x = median(v.map((q) => q.x)); if (!nue.some((n) => Math.abs(n.x - x) < 1.5 * hh)) nue.push({ x, R: median(bl.flatMap((g) => g.flatMap((r) => r.cells.filter((c) => Math.abs(c.L - x) < .6 * hh).map((c) => c.R)))) }); }
      nue.sort((a, b) => a.x - b.x); const add = nue.filter((n, i) => n.x > H[0].R && !H.some((h) => h.R > n.x && h.L < (nue[i + 1]?.x ?? 1e9))); if (add.length && nue.length >= 4) H = H.concat(add.map((n) => ({ L: n.x, R: n.R, text: "", qs: [], b: null }))).sort((a, b) => a.L - b.L); }
    const cen = H.map((c) => (c.L + c.R) / 2);
    // 옆 칸과 한 상자로 붙은 열은 상자 안의 낱말 시작 자리로 찾는다
    const dentro = bl.flatMap((g, i) => g.flatMap((r) => r.cells.flatMap((c) => c.b.chars.map((h, j, a) => (j && h.ch.trim() && (!a[j - 1].ch.trim() || /[가-힣]/.test(a[j - 1].ch) !== /[가-힣]/.test(h.ch)) ? { x: c.L + h.x * (c.R - c.L), i } : null)).filter(Boolean))));
    const busca = (k, lefts) => {
      const lo = k ? cen[k - 1] : -1e9, hiX = cen[k]; let best = null; for (const p of lefts) { if (p.x <= lo || p.x > hiX + hh * .3) continue; const cerca = lefts.filter((q) => Math.abs(q.x - p.x) < .45 * hh), n = new Set(cerca.map((q) => q.i)).size; if (!best || n > best.n) best = { x: median(cerca.map((q) => q.x)), n }; }
      return best && best.n >= Math.max(2, bl.length * .3) ? best.x : null; }, borde = H.map((c, k) => { const x = busca(k, lefts); return x === null && k ? busca(k, dentro.concat(lefts).filter((p) => p.x > c.L - 2.5 * hh)) : x; });
    borde.forEach((b, k) => { if (b === null) borde[k] = k ? Math.min(H[k].L, cen[k]) : -1e9; }); borde[0] = -1e9; if (borde.some((b, k) => k && b <= borde[k - 1])) return null;
    const col = (x) => { let k = 0; while (k + 1 < borde.length && borde[k + 1] <= x + .7 * hh) k++; return k; };
    const parte = (c) => { // 두 칸이 한 상자로 붙었으면 열 경계에서 가장 가까운 빈칸이나 글자 사이에서 자른다
      const k = col(c.L), b = borde[k + 1]; if (b === undefined || c.R < b + .8 * hh || c.b.chars.length < 3) return [c]; const xs = c.b.chars, u = (b - c.L) / (c.R - c.L); let bi = -1, bd = 1e9;
      for (let i = 1; i < xs.length; i++) { const esp = !xs[i - 1].ch.trim(), d = Math.abs(((xs[i].x + xs[i - 1].x) / 2 - u) * (c.R - c.L)) - (esp ? 1.2 * hh : 0) - (xs[i].x - xs[i - 1].x) * (c.R - c.L) * .5; if (d < bd) { bd = d; bi = i; } }
      const x = part(c, 0, bi), y = part(c, bi, 999); return x && y ? [{ ...x, corte: true }, ...parte({ ...y, L: Math.max(y.L, b), corte: true })] : [c]; };
    const used = H.concat(extra).map((c) => c.b).filter(Boolean), filas = bl.map((g) => { const f = H.map(() => []); for (const r of g) for (const c of r.cells) { used.push(c.b); for (const q of parte(c)) f[col(q.L)].push(q); } const out = f.map((a) => (a.length ? { ...join(a), cortada: a.some((q) => q.corte) } : null)); out.full = g[0]; return out; }).filter((f) => f.filter(Boolean).length >= Math.max(2, H.length * .3)); if (filas.length < 3) return null;
    const lab = H.map((c) => c.text); for (const c of extra) { const k = H.map((h, i) => [Math.abs((c.L + c.R) / 2 - cen[i]), i]).sort((a, b) => a[0] - b[0])[0][1]; lab[k] += " " + c.text; }
    return { cols: H.map((c, k) => { const v = filas.map((f) => f[k]).filter(Boolean); return { label: lab[k], L: borde[k], R: borde[k + 1] ?? c.R, n: v.length, num: 0, sample: v.slice(0, 2).map((x) => x.text) }; }), rows: filas, totals: [], used, bloques: true };
  }
  // 합쳐진 칸과 "위와 같음" 표시를 채운다
  const IGUAL = /^(?:[VvㄴᄂLJ✓✔√〃"”']|\s|\.)+$/;
  function rellena(t) {
    const Y = t.rows.map((r) => r.full?.Y), R = t.rows.length; if (R < 3 || Y.some((y) => y === undefined)) return;
    const pos = (y) => { let i = 0; while (i < R - 2 && Y[i + 1] < y) i++; return i + (y - Y[i]) / (Y[i + 1] - Y[i] || 1); };
    t.cols.forEach((h, k) => {
      const c = concept(h.label), num = /^(qty|price|amount|debit|credit|seq|tax|disc)$/.test(c || ""); if (num) return;
      // 합쳐진 칸: 값이 자기 묶음의 한가운데에 있다. 첫 줄부터 끝 줄까지 묶음이 빈틈없이 이어질 때만 채운다
      const V = t.rows.map((r) => r[k] && { cell: r[k], p: pos(r[k].Y) }).filter(Boolean).concat((t.sueltas || []).filter((x) => x.k === k).map((x) => ({ cell: x.cell, p: pos(x.Y) }))).sort((a, b) => a.p - b.p);
      if (V.length >= 2 && V.length < R && V.some((v) => Math.abs(v.p - Math.floor(v.p) - .5) < .25)) {
        let a = 0; const g = []; for (const v of V) { const f = 2 * v.p - a, b = Math.round(f); if (b < a || Math.abs(f - b) > .6) break; g.push([a, b, v.cell]); a = b + 1; }
        if (g.length === V.length && a === R) { for (const [x, y, cell] of g) for (let i = x; i <= y; i++) t.rows[i][k] = { ...cell, unida: y > x }; h.n = R; return; }
      }
      // 체크 표시(손글씨에서는 V로 읽힌다)나 따옴표: 위 칸과 같다는 뜻이다
      if (c === "size") return; const D = t.rows.map((r) => !!r[k] && IGUAL.test(r[k].text)); let n = D.filter(Boolean).length;
      // 표시가 흐려 하나도 못 읽었을 때: 첫 줄에만 품명이나 색이 있고 아래가 모두 비었으면 같은 값으로 짐작하고 확인하게 한다
      if (/^(desc|color)$/.test(c || "") && R >= 3 && t.rows[0][k] && t.rows.slice(1).every((r) => !r[k] || r[k].text.trim().length < 2)) { n = R; t.rows.slice(1).forEach((r, i) => { if (r[k]) D[i + 1] = true; }); }
      // 색 하나에 줄이 셋씩인 표("Marfil / Pedido, Empacado, Falta")처럼 고른 간격으로만 적힌 칸은 아래로 이어진다
      { const J = t.rows.map((r, i) => (r[k] ? i : -1)).filter((i) => i >= 0), p = J[1] - J[0]; if (!D.some(Boolean) && /^(desc|color|style|name|party|line)$/.test(c || "") && J.length > 1 && J[0] === 0 && p > 1 && J.every((x, i) => x === i * p) && R === J.length * p) { n = R; t.rows.forEach((r, i) => { if (!r[k]) D[i] = true; }); } }
      if (n < 2 || D[0] || !t.rows[0][k] || !/\p{L}{3}/u.test(t.rows[0][k].text)) return;
      let u = null; t.rows.forEach((r, i) => { if (r[k] && !D[i]) { u = r[k]; return; } if (u && (D[i] || n >= R * .5)) r[k] = { ...u, qs: r[k]?.qs || u.qs, guess: true }; }); h.n = t.rows.filter((r) => r[k]).length;
    });
  }
  // 빈칸으로 남은 자리를 짐작해 그 부분만 다시 읽게 한다
  function wants(t, assign, boxes) {
    const inside = (p, q) => { let s = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (c < 0) return false; s++; } return true; };
    const W = [], cen = (q) => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], used = new Set(assign.values());
    t.rows.forEach((row, i) => t.cols.forEach((h, k) => {
      if (row[k] || !used.has(k)) return; let ref = -1; for (let d = 1; d < 5 && ref < 0; d++) for (const j of [i - d, i + d]) if (t.rows[j]?.[k]?.qs.length === 1) { ref = j; break; } if (ref < 0) return;
      let nb = -1; for (let d = 1; d < t.cols.length && nb < 0; d++) for (const j of [k - d, k + d]) if (row[j]?.qs.length === 1 && t.rows[ref][j]?.qs.length === 1) { nb = j; break; } if (nb < 0) return;
      const vert = (c) => { const q = c.qs[0]; return [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2]; }, a = vert(row[nb]), b = vert(t.rows[ref][nb]); const q = t.rows[ref][k].qs[0].map((p) => [p[0] + a[0] - b[0], p[1] + a[1] - b[1]]); if ([.2, .5, .8].some((u) => { const m = [0, 1].map((d) => ((q[0][d] + q[3][d]) * (1 - u) + (q[1][d] + q[2][d]) * u) / 2); return boxes.some((x) => inside(m, x.q)); })) return; W.push({ q });
    }));
    return W.slice(0, 60);
  }
  const typeGap = (t, c) => (c.type === "number" && t.n >= 2 && t.num < .3 ? .5 : 0);

  // 줄마다 1, 2, 3이 매겨진 표에서 번호도 숫자도 없는 줄은 윗줄의 글이 접힌 것이다
  const cuantas = (t) => { for (const [i, c] of t.cols.entries()) { const v = t.rows.map((f) => f[i]).filter(Boolean), nu = v.filter((x) => /^[-(]?\s*(?:Q|US|\$|₩)*\.?\s*\$?[-(]?\d[\d.,]*\s?%?\)?$/.test(x.text.trim())).length; t.cols[i] = { ...c, n: v.length, num: v.length ? nu / v.length : 0, dig: v.length ? v.filter((x) => /\d/.test(x.text)).length / v.length : 0, sample: v.slice(0, 2).map((x) => x.text) }; } };
  // 제목을 찾지 못한 표의 첫 줄에 숫자가 하나도 없고 아래가 숫자로 이어지면 그 줄이 제목이다
  // 손글씨 두 칸이 한 덩어리로 읽힌 열("Mercado Sur Portón Alcaraván"): 왼쪽 칸이 비었고 글이 왼쪽 제목 아래에서 시작하면 두 제목 사이의 가장 넓은 틈에서 나눈다
  function parteDos(t, hh) {
    for (let j = 1; j < t.cols.length; j++) {
      const A = t.cols[j - 1].cells?.[0], B = t.cols[j].cells?.[0]; if (!A || !B || A === B) continue; const F = t.rows.filter((f) => !f[j - 1] && f[j] && f[j].L < A.L + 1.2 * hh && f[j].R > B.L + hh && /\p{L}{2}.*\s.*\p{L}{2}/u.test(f[j].text)); if (F.length < 2 || F.length < t.rows.length * .4) continue;
      for (const f of F) { const c = f[j], x = c.b.chars || []; let k = -1, g = -9; for (let i = 1; i + 1 < x.length; i++) { if (x[i].ch.trim()) continue; const w = x[i + 1].x - x[i - 1].x, m = c.L + (x[i].x) * (c.R - c.L); if (Math.abs(m - B.L) < 3.5 * hh && w - Math.abs(m - B.L) / (c.R - c.L) * .6 > g) { g = w - Math.abs(m - B.L) / (c.R - c.L) * .6; k = i; } } { const z = x.findIndex((y, i) => i > 0 && y.ch === " " && y.x === 0 && y.p === 1); if (z > 0) k = z; } if (k < 1) continue; const a = part(c, 0, k), b = part(c, k + 1, 999); if (a && b) { f[j - 1] = a; f[j] = b; t.cols[j - 1].n++; } }
    }
  }
  function subeTitulo(t) {
    if (t.rows.length < 3 || t.cols.length < 3 || t.cols.some((c) => c.cells && c.cells[0] && c.cells[0].text)) return;
    const N = (c) => c && /^\D{0,3}\d[\d.,]*\s?%?\)?$/.test(c.text.trim()); let j = -1; for (const k of [0, 1]) { const f = t.rows[k], L = f.filter(Boolean); if (L.length >= Math.max(3, t.cols.length * .6) && L.every((c) => !/\d/.test(c.text) && c.text.length < 30) && t.cols.filter((_, i) => f[i] && t.rows.slice(k + 1).filter((g) => N(g[i])).length >= Math.max(2, t.rows.slice(k + 1).filter((g) => g[i]).length * .6)).length >= 2) { j = k; break; } }
    if (j < 0) return; const f = t.rows[j]; t.rows.splice(0, j + 1); for (const [i, c] of t.cols.entries()) if (f[i]) t.cols[i] = { ...c, label: f[i].text, cells: [f[i]], w: undefined }; cuantas(t);
  }
  // 어느 열의 값이 위의 줄을 모두 더한 것과 같으면 그 줄부터는 합계다("Todas", "PESO LIMPIO LB", "Bruto")
  const HORAFECHA = /\d:\d\d|\d[\/-]\d{1,2}[\/-]\d{2}/; // "Llegó: 9:35"나 "Entró: 2/12/2026"은 들어온 수량이 아니다
  // "Firma del agente", "Supervisor"와 그 위의 서명 자국은 표의 줄이 아니다
  function firmas(t) {
    if (t.bloques || t.ticket) return; const F = (f) => { const C = f.filter(Boolean); return C.length > 0 && C.length < 4 && C.every((c) => !/\d/.test(c.text)) && C.some((c) => /^(?:firma|recib[ií] conforme|supervisor|vo\.? ?bo|autorizad[oa])\b/i.test(c.text.trim())); }, G = (f) => { const C = f.filter(Boolean); return C.length > 0 && C.length < 4 && C.every((c) => /^[wmnuvil~\s-]{1,6}$/i.test(c.text)); };
    let k = -1; for (let i = t.rows.length - 1; i > 1 && i >= t.rows.length - 3; i--) if (F(t.rows[i])) k = i; if (k < 2) return; while (k > 2 && G(t.rows[k - 1])) k--; t.rows.splice(k); cuantas(t);
  }
  // 손글씨 "3 lb"는 "3 1b", "1.5 16"으로 읽힌다. 같은 열에 둘 넘게 있으면 단위로 보고, 확인하도록 표시한다
  function libras(t) {
    t.cols.forEach((h, j) => { const V = t.rows.filter((f) => f[j]), L = V.filter((f) => /^\d[\d.]*\s*[1Il|]b\.?$/.test(f[j].text.trim())); if (L.length < 2) return; for (const f of V) { const m = /^(\d[\d.]*)(?:\s*[1Il|]b\.?|\s+16)$/.exec(f[j].text.trim()); if (m) f[j] = { ...f[j], text: m[1] + " lb", cortada: true }; } cuantas(t); });
  }
  // "Piezas | c/u | Q" 아래의 "1850.4583.25", "210 0.45 | 94.50": 세 숫자가 붙은 것이다. 수량에 단가를 곱해 금액이 되는 자리에서만 나눈다
  function tresMontos(t) {
    const i = t.cols.findIndex((c, k) => concept(c.label) === "qty" && concept(t.cols[k + 1]?.label) === "price" && t.cols[k + 2] && (concept(t.cols[k + 2].label) === "amount" || /^(?:q|son|total|valor)\.?$/i.test(String(t.cols[k + 2].label).trim()))); if (i < 0) return;
    const num = (c) => (c && /^\d[\d,]*(?:\.\d+)?$/.test(c.text.trim()) ? +c.text.replace(/,/g, "") : null), bien = (q, p, a) => q !== null && p !== null && a !== null && Math.abs(q * p - a) < .011, S = t.rows.map((f) => {
      const G = [f[i], f[i + 1], f[i + 2]].filter(Boolean); if (!G.length || bien(num(f[i]), num(f[i + 1]), num(f[i + 2]))) return null; const c = join(G), x = c.text, D = []; if (c.b.chars.length !== x.length) return null; for (let k = 0; k < x.length; k++) if (/[\d.,]/.test(x[k])) D.push(k); else if (x[k] !== " ") break;
      const s = D.map((k) => x[k]).join(""), R = []; for (let a = 1; a < s.length - 6 && a < 6; a++) { const q = s.slice(0, a), m = /^(\d{1,4}\.\d\d)(\d[\d,]*\.\d\d)\d{0,4}$/.exec(s.slice(a)); if (/^\d+$/.test(q) && m && bien(+q, +m[1], +m[2].replace(/,/g, ""))) R.push([0, D[a - 1] + 1, D[a], D[a + m[1].length - 1] + 1, D[a + m[1].length], D[a + m[1].length + m[2].length - 1] + 1]); }
      if (R.length !== 1) return null; const [a, b, d, e, g, h] = R[0], cola = x.slice(h).trim(); return { v: [part(c, a, b), part(c, d, e), part(c, g, h)], z: cola ? part(c, x.length - cola.length, 999) : undefined };
    });
    if (S.filter(Boolean).length < 2) return; const nota = S.some((s) => s && s.z); if (S.some((s) => s && s.v.some((x) => !x))) return; t.rows.forEach((f, k) => { const s = S[k]; if (s) { [f[i], f[i + 1], f[i + 2]] = s.v; } if (nota) f.splice(i + 3, 0, s ? s.z : undefined); });
    if (nota) { const h = t.cols[i + 2]; t.cols.splice(i + 3, 0, { label: "Nota", L: h.R, R: h.R + 1 }); for (const x of t.totals || []) if (x.i > i + 2) x.i++; } cuantas(t);
  }
  // "a Son" 아래의 "15 30", "2884"(28과 84): 단가와 금액이 붙은 것이다. 수량을 곱해 맞는 자리에서만 나눈다
  function dosMontos(t) {
    for (let i = 1; i < t.cols.length; i++) {
      const h = t.cols[i], w = String(h.label || "").trim().split(/\s+/), c0 = h.cells && h.cells[0], q = t.cols.findIndex((c, k) => k < i && concept(c.label) === "qty"); if (w.length !== 2 || q < 0 || !c0 || h.cells.length > 1 || concept(w[0]) !== "price" || concept(w[1]) !== "amount") continue;
      const S = t.rows.map((f) => { const c = f[i], n = f[q] && parseFloat(f[q].text); if (!c || !n) return null; for (let k = 1; k < c.text.length; k++) { const a = c.text.slice(0, k).trim(), m = /^\s*(\d[\d,]*(?:\.\d\d)?)(?=\s|$)(.*)$/.exec(c.text.slice(k)); if (m && /^\d[\d,]*(?:\.\d\d)?$/.test(a) && Math.abs(+a.replace(/,/g, "") * n - +m[1].replace(/,/g, "")) < .011) return [k, k + m[0].length - m[2].length]; } return null; });
      if (S.filter(Boolean).length < Math.max(2, t.rows.length * .6)) continue; const nota = t.rows.some((f, k) => S[k] && f[i].text.slice(S[k][1]).trim()); 
      t.rows.forEach((f, k) => { const c = f[i], s = S[k], z = s && c.text.slice(s[1]).trim() ? part(c, c.text.length - c.text.slice(s[1]).trimStart().length, 999) : undefined, a = s ? part(c, 0, s[0]) : undefined, b = s ? part(c, s[0] + (c.text[s[0]] === " " ? 1 : 0), s[1]) : c; f.splice(i, 1, a || undefined, b || undefined, ...(nota ? [z || undefined] : [])); });
      const med = (c0.L + c0.R) / 2; t.cols.splice(i, 1, { ...h, label: w[0], cells: [{ ...c0, text: w[0] }], R: med }, { ...h, label: w[1], cells: [{ ...c0, text: w[1] }], L: med }, ...(nota ? [{ label: "Nota", L: h.R, R: h.R + 1 }] : [])); for (const x of t.totals || []) if (x.i >= i) x.i++; cuantas(t); return;
    }
  }
  // 숫자만 있던 열에 "Labor", "Alquiler" 같은 이름이 오고 금액이 하나뿐인 끝줄들은 품목이 아니라 아래의 셈이다
  function pieConNombre(t) {
    if (t.bloques || t.ticket || t.rows.length < 3) return; const cifra = (c) => /^\W*(?:[0O]\s|Q|US|\$|₩)*\.?\s*\$?\d[\d.,]*\)?(?:\s[0O])?$/.test(c.text.trim()), k = (f, j) => { const C = f.map((c, i) => [c, i]).filter(([c]) => c), z = C[C.length - 1], n = C[C.length - 2]; if (!n || !cifra(z[0]) || !/^\p{L}{4}/u.test(n[0].text.trim()) || C.length > 3) return null; const A = t.rows.slice(0, j).map((g) => g[n[1]]).filter(Boolean); return A.length >= 2 && A.every(cifra) ? { nombre: n[0].text.trim(), valor: z[0] } : null; };
    let j = t.rows.length, L = []; for (let i = 2; i < t.rows.length; i++) { const R = t.rows.slice(i).map((f) => k(f, i)); if (R.every(Boolean)) { j = i; L = R; break; } } if (!L.length) return; t.rows.splice(j); t.totals = (t.totals || []).filter((x) => !L.some((y) => y.valor === x.cell)); t.abajo = L; cuantas(t);
  }
  function pieProbado(t) {
    if (t.bloques || t.ticket || t.rows.length < 4 || t.rows.some((f) => f.otra)) return; const MONT = /^\p{L}[\p{L}\/ ]{2,14}\.?\s?(\d[\d,]*\.\d\d)$/u, V = t.rows.map((f) => f.map((c) => { if (!c || /^[1I|l一—-]$/.test(c.text.trim()) && f.filter(Boolean).length > 2 && f.some((x) => x && /\p{L}{4}/u.test(x.text) && f.indexOf(x) > 1)) return null; const m = MONT.exec(c.text.trim()); return m ? +m[1].replace(/,/g, "") : !/\p{L}{3}/u.test(c.text) ? readNumber(c.text, null)?.v ?? null : null; })), n = t.cols.length;
    for (let j = 3; j < t.rows.length; j++) {
      const L = [...Array(n).keys()].filter((i) => V[j][i] !== null && V.slice(0, j).filter((v) => v[i] !== null).length >= Math.max(2, j * .6)); if (!L.length) continue;
      const ok = L.filter((i) => Math.abs(V[j][i]) > 1 && Math.abs(V.slice(0, j).reduce((a, v) => a + (v[i] || 0), 0) - V[j][i]) < .011), otros = [...Array(n).keys()].filter((i) => !L.includes(i) && t.rows[j][i] && V[j][i] !== null && !/^[1I|l一-]$/.test(t.rows[j][i].text.trim())); if (!ok.length || ok.length < L.length * .6 || otros.length) continue;
      if (ok.length < 2 && t.rows[j].filter((c) => c && !/^[1I|l一—-]$/.test(c.text.trim())).length > Math.max(2, n * .5) && !t.rows[j].some((c) => c && TOTAL.test(c.text))) continue;
      for (const i of ok) if (!(t.totals = t.totals || []).some((x) => x.i === i)) t.totals.push({ i, v: V[j][i], cell: t.rows[j][i] }); t.rows.splice(j); cuantas(t); return;
    }
  }
  // 두 칸짜리 쪽지("Embobinar motor | 850"): 숫자를 모두 더하면 아래에 적힌 금액이 될 때만 표로 본다
  function leerSuma(rows) {
    const Q = /^(?:Q\.?\s*)?\d[\d,]*(?:\.\d\d)?$/, si = (r) => r.cells.length === 2 && /\p{L}{2}/u.test(r.cells[0].text) && Q.test(r.cells[1].text.trim()); let a = rows.findIndex((r, i) => si(r) && rows[i + 1] && si(rows[i + 1])); if (a < 0) return null; let z = a; while (rows[z] && si(rows[z]) && !TOTAL.test(rows[z].cells[0].text)) z++; if (z - a < 3) return null;
    const v = rows.slice(a, z).map((r) => readNumber(r.cells[1].text, null)?.v || 0), s = v.reduce((x, y) => x + y, 0), pie = rows.slice(z, z + 5).flatMap((r) => r.cells).map((c) => { const m = /\d[\d,]*(?:\.\d\d)?$/.exec(c.text.trim()); return m && { c, v: +m[0].replace(/,/g, "") }; }).filter(Boolean), tot = pie.find((x) => Math.abs(x.v - s) < .011); if (!tot) return null;
    const h = rows[a - 1] && rows[a - 1].cells.length === 2 && !rows[a - 1].cells.some((c) => /\d/.test(c.text)) ? rows[a - 1].cells : null, F = rows.slice(a, z).map((r) => [...r.cells]), t = { cols: [0, 1].map((i) => ({ label: h ? h[i].text : i ? "Total" : "Descripción", cells: h ? [h[i]] : undefined, L: Math.min(...F.map((f) => f[i].L)), R: Math.max(...F.map((f) => f[i].R)) })), rows: F, totals: [{ i: 1, v: s, cell: tot.c }], used: F.flat().concat(h || []).map((c) => c.b), sueltas: [], netos: [] }; cuantas(t); return t;
  }
  // "Dio Nota" 아래에 "25", "10 trae 15 el lunes", "no ha dado"가 섞여 있으면 앞은 숫자 열, 뒤는 비고 열이다
  function numeroNota(t) {
    for (let i = 0; i < t.cols.length; i++) {
      const h = t.cols[i], w = String(h.label || "").trim().split(/\s+/), c0 = h.cells && h.cells[0], V = t.rows.map((f) => f[i]).filter(Boolean); if (w.length < 2 || w.length > 3 || !c0 || h.cells.length > 1 || concept(w[w.length - 1]) !== "note" || V.length < 3) continue;
      const M = V.map((c) => /^(?:Q\.?\s*)?\d[\d.,]*(?=\s|$)/.exec(c.text.trim())), solo = V.filter((c, k) => M[k] && M[k][0] === c.text.trim()).length; if (solo < 2 || solo === V.length || M.filter(Boolean).length < V.length * .5) continue;
      const k = h.label.trim().lastIndexOf(" "), ha = part(c0, 0, k), hb = part(c0, k + 1, 999); if (!ha || !hb) continue;
      for (const f of t.rows) { const c = f[i], m = c && /^\s*(?:Q\.?\s*)?\d[\d.,]*(?=\s|$)/.exec(c.text); let a, b; if (m && m[0].length === c.text.trimEnd().length) a = c; else if (m) { a = part(c, 0, m[0].length); b = part(c, m[0].length + 1, 999); if (!a || !b) { a = undefined; b = c; } } else b = c; f.splice(i, 1, a, b); }
      const med = (hb.L + ha.R) / 2; t.cols.splice(i, 1, { ...h, label: ha.text, cells: [ha], R: med }, { ...h, label: hb.text, cells: [hb], L: med }); for (const x of t.totals || []) if (x.i > i) x.i++; cuantas(t); i++;
    }
  }
  // "1. DEVUELVE" 표와 "2. SE LLEVA" 표를 이어 붙였으면 어느 쪽인지 열로 남긴다. 말없이 섞이면 돌려준 것까지 산 것이 된다
  function apartados(t, rows, hi) {
    // 열의 자리까지 같은 두 표는 한 표로 읽히고, 되풀이된 제목 줄이 품목 줄이 된다. 그 줄을 빼고 뒤의 줄을 둘째 표로 본다
    { const W = t.cols.map((c) => tight(c.label || "")), H = (f) => f.filter(Boolean).length > 2 && f.every((c, i) => !c || W[i] && tight(c.text) === W[i]), k = t.bloques || t.ticket ? -1 : t.rows.findIndex((f, i) => i > 0 && H(f)), j = k < 0 ? -1 : rows.findIndex((r, i) => i > hi && r.cells.length > 2 && r.cells.every((c) => W.includes(tight(c.text)))); if (j > 0) { t.rows.slice(k + 1).forEach((f) => { f.otra = true; f.tabla = j; }); t.rows.splice(k, 1); cuantas(t); } }
    const O = t.rows.filter((f) => f.otra); if (!O.length || t.bloques) return; const js = [hi, ...new Set(O.map((f) => f.tabla))]; if (js.includes(undefined)) return;
    const T = js.map((j) => { const r = rows[j - 1]; return r && r.cells.length === 1 && /\p{L}{3}/u.test(r.cells[0].text) && r.cells[0].text.length < 40 && !/\d{2}|[:：]/.test(r.cells[0].text) ? r.cells[0] : null; }); if (T.some((x) => !x) || new Set(T.map((x) => tight(x.text))).size < T.length) return;
    const L = Math.max(...t.cols.map((c) => c.R || 0)); t.cols.push({ label: "Apartado", L, R: L + 1 }); for (const f of t.rows) f.push(join([T[f.otra ? js.indexOf(f.tabla) : 0]])); cuantas(t);
  }
  function sinNumero(t) {
    // "Rengl. Agroquímico" 아래에 "1 Curatil", "2 Trípsol"이 이어지거나 "Docenas A las" 아래에 "15 5:30"이 이어지면 두 열이 붙은 것이다
    for (let i = 0; i < t.cols.length; i++) {
      const h = t.cols[i], w = String(h.label || "").trim().split(/\s+/), V = t.rows.map((f) => f[i]).filter(Boolean); if (w.length < 2 || w.length > 4 || V.length < 3 || !h.cells || !h.cells[0]) continue;
      const M = V.map((c) => /^(\d{1,3})[.)]?\s+(?=\p{L}{2})/u.exec(c.text.trim())), seq = V.length === t.rows.length && M.every((m, j) => m && +m[1] === j + 1), H = V.map((c) => /^(\d{1,4})\s+(?=\d{1,2}:\d\d$)/.exec(c.text.trim())), hora = !seq && H.filter(Boolean).length >= Math.max(3, V.length * .6); if (!seq && !hora) continue;
      const corte = h.label.trim().indexOf(" "), ha = part(h.cells[0], 0, corte), hb = part(h.cells[0], corte + 1, 999); if (!ha || !hb || h.cells.length > 1) continue;
      for (const f of t.rows) { const c = f[i], m = c && (seq ? /^(\d{1,3})[.)]?\s+/ : /^(\d{1,4})\s+(?=\d{1,2}:\d\d$)/).exec(c.text); let a, b = c; if (m) { a = part(c, 0, m[1].length); b = part(c, m[0].length, 999); if (!a || !b) { a = undefined; b = c; } } f.splice(i, 1, a, b); }
      const med = (h.L + h.R) / 2; t.cols.splice(i, 1, { ...h, label: ha.text, cells: [ha], R: med }, { ...h, label: hb.text, cells: [hb], L: med }); for (const x of t.totals || []) if (x.i > i) x.i++; cuantas(t); i++;
    }
    // "Bultos | Clase" 아래에 "216 fardos"가 한 덩어리로 읽혀 앞 열이 비어 있으면 나눈다
    for (let i = 0; i + 1 < t.cols.length; i++) if (t.cols[i].label && t.cols[i + 1].label && t.rows.length > 1 && t.rows.every((f) => !f[i] && f[i + 1] && /^\d[\d.,]*\s+\p{L}{1,}\.?$/u.test(f[i + 1].text.trim()))) { for (const f of t.rows) { const c = f[i + 1], k = c.text.search(/\s/), a = part(c, 0, k), b = part(c, k + 1, 999); if (a && b) { f[i] = a; f[i + 1] = b; } } t.cols[i] = { ...t.cols[i], n: t.rows.length, num: 1, dig: 1, sample: t.rows.slice(0, 2).map((f) => f[i] && f[i].text) }; t.cols[i + 1] = { ...t.cols[i + 1], num: 0, dig: 0, sample: t.rows.slice(0, 2).map((f) => f[i + 1].text) }; }
    const k = t.cols.findIndex((c, i) => { const v = t.rows.map((f) => f[i] && f[i].text.trim()).filter(Boolean); return i < 2 && v.length > 1 && v.length < t.rows.length && v.every((x, j) => /^\d{1,3}[.)]?$/.test(x) && parseInt(x, 10) === j + 1); }); if (k < 0 || !t.rows[0][k]) return;
    const N = t.cols.map((c, i) => i).filter((i) => i !== k && t.rows.filter((f) => f[k] && f[i]).length && t.rows.every((f) => !f[k] || !f[i] || readNumber(f[i].text, null))); if (!N.length || t.rows.some((f) => !f[k] && N.some((i) => f[i]))) return;
    const o = []; for (const f of t.rows) { if (f[k]) { o.push(f); continue; } const p = o[o.length - 1]; f.forEach((c, i) => { if (c) p[i] = p[i] ? join([p[i], c]) : c; }); } t.rows.splice(0, t.rows.length, ...o);
  }
  // 앞 장의 제목을 제목 없이 이어지는 다음 장에 얹는다. 열의 수와 숫자 열의 자리가 같을 때만
  function plantilla(m) { const C = m.table && m.table.cols; if (!C || C.length < 4 || C.filter((c) => /\p{L}{2}/u.test(c.label)).length < C.length * .8) return null; const a = C[0].L, w = C[C.length - 1].R - a; return w > 0 ? C.map((c) => ({ t: c.label, a: (c.L - a) / w, b: (c.R - a) / w, d: (c.dig || 0) >= .5 })) : null; }
  function continua(cajas, m, P) {
    const C = m.table && m.table.cols, F = m.table && m.table.rows; if (!P || !C || F.length < 3 || C.filter((c) => /\p{L}/u.test(c.label)).length > 1 || F[0].filter((c) => c && !/\d/.test(c.text)).length === F[0].filter(Boolean).length || C.length > P.length + 1 || C.length < P.length - 2) return null;
    const a = C[0].L, w = C[C.length - 1].R - a, igual = C.filter((c) => { const x = ((c.L + c.R) / 2 - a) / w, p = P.reduce((q, y) => (Math.abs((y.a + y.b) / 2 - x) < Math.abs((q.a + q.b) / 2 - x) ? y : q)); return Math.abs((p.a + p.b) / 2 - x) < .09 && p.d === ((c.dig || 0) >= .5); }).length; if (igual < C.length * .75) return null;
    const f = F.slice(0, 3).sort((x, y) => y.filter(Boolean).length - x.filter(Boolean).length)[0], Z = f.filter(Boolean), z0 = Z[0].b.q, z1 = Z[Z.length - 1].b.q, H = Math.hypot(z0[3][0] - z0[0][0], z0[3][1] - z0[0][1]), j = F.indexOf(f), D = Math.hypot(z1[1][0] - z0[0][0], z1[1][1] - z0[0][1]) || 1, u = [(z1[1][0] - z0[0][0]) / D, (z1[1][1] - z0[0][1]) / D], n = [-u[1], u[0]], paso = F.length > 1 ? Math.abs((F[F.length - 1].find(Boolean).Y - F[0].find(Boolean).Y) / (F.length - 1)) : H * 1.6, sube = (j + 1) * paso;
    const o = [z0[0][0] - n[0] * sube, z0[0][1] - n[1] * sube], en = (d, h) => [o[0] + u[0] * d + n[0] * h, o[1] + u[1] * d + n[1] * h], lejos = (b) => (b.q[0][0] - o[0]) * n[0] + (b.q[0][1] - o[1]) * n[1];
    const L = P.map((p, i) => { const x0 = p.a * D, tope = ((P[i + 1] || { a: 1.02 }).a - p.a) * D * .92, an = Math.max(H, Math.min(p.t.length * H * .5, tope)), ini = p.d ? Math.max(0, p.b * D - an) : x0; return { text: p.t, conf: 1, puesta: true, q: [en(ini, 0), en(ini + an, 0), en(ini + an, H), en(ini, H)], chars: [...p.t].map((ch, i) => ({ ch, p: 1, x: (i + .5) / p.t.length })) }; });
    // 제목이 제대로 있는 새 서류에는 얹지 않는다: 표 위에 글이 거의 없거나, 이어진다는 말이나 쪽 번호가 있어야 한다
    const sobre = cajas.filter((b) => lejos(b) < H * 1.2); if (sobre.length > 2 && !sobre.some((b) => VIENE.test(b.text.trim()) || /(?:p[aá]g(?:ina)?\.?|hoja|page)\s*[2-9]\b|\b[2-9]\s*(?:de|of|\/)\s*[2-9]\b|continua|\bcont\./i.test(b.text)) || sobre.length > 6) return null;
    return cajas.filter((b) => !(VIENE.test(b.text.trim()) && lejos(b) < H * 1.5)).map((b) => (lejos(b) < H * 1.2 && lejos(b) > -H * 3 ? { ...b, q: b.q.map(([x, y]) => [x - n[0] * paso * 1.5, y - n[1] * paso * 1.5]) } : b)).concat(L);
  }
  // "Unds./paq. Despachadas Conformes"처럼 제목 여럿이 한 덩어리로 읽힌 것을 아래 열의 자리대로 나눈다
  function parteTitulo(rows, hi, hh) {
    const body = []; for (let j = hi + 1; j < rows.length && body.length < 12; j++) { if (rows[j].cells.length < 3 || rows[j].cells.some((c) => TOTAL.test(c.text))) break; body.push(rows[j]); } if (body.length < 3) return;
    rows[hi].cells = rows[hi].cells.flatMap((h) => {
      const w = [...h.text.matchAll(/\S+/g)]; if (w.length < 3 || h.R - h.L < 6 * hh) return [h]; const B = []; for (const c of body.flatMap((r) => r.cells).filter((c) => c.R > h.L && c.L < h.R)) { const b = B.find((x) => Math.min(x.R, c.R) - Math.max(x.L, c.L) > 0); if (b) { b.L = Math.min(b.L, c.L); b.R = Math.max(b.R, c.R); b.n++; } else B.push({ L: c.L, R: c.R, n: 1 }); }
      B.sort((a, b) => a.L - b.L); if (B.length < 2 || B.length > w.length || B.some((b, i) => b.n < body.length * .8 || i && b.L < B[i - 1].R)) return [h];
      const xs = w.map((m) => h.L + (m.index + m[0].length / 2) / h.text.length * (h.R - h.L)), g = xs.map((x) => B.reduce((q, b, i) => { const d = Math.max(b.L - x, x - b.R, 0); return d < q.d ? { d, i } : q; }, { d: 1e9, i: 0 }).i); if (g.some((x, i) => i && x < g[i - 1]) || new Set(g).size !== B.length) return [h];
      const o = B.map((_, i) => { const a = w[g.indexOf(i)].index, z = w[g.lastIndexOf(i)]; return part(h, a, z.index + z[0].length); }); return o.every(Boolean) ? o : [h];
    });
  }
  // 전기 요금처럼 "IVA 12%" 아래에 항목이 더 이어지고, 모두 더하면 종이의 합계가 되면 IVA도 항목 한 줄이다
  function ivaEnMedio(rows, i, body) {
    if (!/^\W*i\.?v\.?a\.?\b/i.test(rows[i].cells[0].text) || !body.length) return false;
    const fin = (r) => { const m = /(\d[\d,]*\.\d\d)\s*$/.exec(r.cells[r.cells.length - 1].text); return m ? +m[1].replace(/,/g, "") : null; }; let s = 0, mas = 0;
    for (const r of body) { const v = fin(r); if (v === null) return false; s += v; }
    for (let k = i; k < rows.length && k < i + 9; k++) { const v = fin(rows[k]), t = rows[k].cells.map((c) => c.text).join(" "); if (/\btotal\b/i.test(t)) return mas > 0 && v !== null && Math.abs(v - s) < .011; if (v === null || k > i && TOTAL.test(t)) return false; s += v; if (k > i) mas++; }
    return false;
  }
  function readTable(rows, hi, hh, cols, mem) {
    parteTitulo(rows, hi, hh);
    const used = [], H = rows[hi].cells.map((c, i, T) => ({ L: c.L, R: c.R, label: / [0O]$/.test(c.text) && T.some((o) => o !== c && /\sQ$/.test(o.text)) || /^(?:desc|dcto|neto|total|importe|valor|precio|monto|tarifa|iva)\.? 0$/i.test(c.text) ? c.text.replace(/[0O]$/, "Q") : c.text, hL: c.L, hR: c.R, cells: [c] })); H.forEach((h) => used.push(h.cells[0].b)); used.push(...(rows[hi].extra || []));
    // 제목 상자 하나에 두 제목이 붙어 있으면 나눈다
    for (let i = 0; i < H.length; i++) {
      const h = H[i], w = h.label.split(/\s+/); if (w.length < 2 || /\ba cargo\b/i.test(h.label) || cols.some((c) => labelScore(h.label, c, mem) >= 1)) continue;
      for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(" "), b = w.slice(k).join(" "), ca = concept(a), cb = concept(b); if (ca && cb && ca !== cb && !/\/$/.test(a) && !/^\//.test(b) && !/^(unit|gross|net|no|p)$/.test(norm(a)) && !/^(unit|unitario|total|no|number|con|sin|incl|incluye|with|de|del)\b/.test(norm(b)) && !/\b(con|sin|incl|incluye|with|de|del)$/.test(norm(a))) { const at = h.cells[0].b.text.indexOf(b), x = part(h.cells[0], 0, at), y = part(h.cells[0], at, 999); if (x && y) { H.splice(i, 1, ...[x, y].map((c, z) => ({ entero: z ? null : { ...h }, L: c.L, R: c.R, hL: c.L, hR: c.R, label: c.text, cells: [c] }))); break; } } }
    }
    // "C. Producto", "Pos. Descripción"이 한 상자이고 아래 칸들도 "2 Ponedora"처럼 숫자로 시작하면, 앞의 숫자는 따로 한 열이다
    for (let i = 0; i < H.length; i++) {
      const h = H[i], m = h.cells.length === 1 && /^((?:c|cant|cdad|ctd|pos|ln|no|n[oº°]|#|it|item|und?|uds?)\.?)\s+(\p{L}.{3,})$/iu.exec(h.label); if (!m || concept(m[2]) !== "desc") continue; const orden = /^(?:pos|ln|no|n[oº°]|#)/i.test(m[1]);
      const V = rows.slice(hi + 1).filter((r) => r.cells.length > 1).map((r) => r.cells[0]).filter((c) => c && Math.min(c.R, h.R) - Math.max(c.L, h.L) > 0 && /\p{L}{2}/u.test(c.text) && !TOTAL.test(c.text)), S = V.filter((c) => (orden ? /^\d{1,3}\s+[\p{L}\d]/u : /^\d[\d.,]{0,6}\s+\p{L}/u).test(c.text)); if (S.length < 2 || S.length < V.length * .6) continue;
      const at = h.cells[0].b.text.indexOf(m[2]), x = part(h.cells[0], 0, at), y = part(h.cells[0], at, 999); if (!x || !y) continue; const cant = /^c\.?$/i.test(m[1]) ? "Cant." : m[1]; H.splice(i, 1, ...[x, y].map((c, z) => ({ L: c.L, R: c.R, hL: c.L, hR: c.R, label: z ? c.text : cant, cells: [c] }))); break;
    }
    // 제목이 두 줄이면 아랫줄을 붙인다
    let start = hi + 1; const nx = rows[start];
    if (nx && nx.Y - rows[hi].Y < 1.7 * hh && nx.cells.length < H.length && nx.cells.every((c) => !/\d/.test(c.text) && c.text.length < 16)) { let ok = true; const add = nx.cells.map((c) => { const h = H.find((h) => Math.min(h.R, c.R) - Math.max(h.L, c.L) > .4 * (c.R - c.L)); if (!h) ok = false; return h; }); if (ok) { nx.cells.forEach((c, i) => { add[i].label += " " + c.text; used.push(c.b); }); start++; } }
    // 품명이 두 줄로 접힌 칸: 반 줄 어긋난 외톨이 글자를 가까운 줄에 합친다
    for (let i = start; i < rows.length; i++) {
      const r = rows[i]; if (r.cells.length !== 1 || /^\W*\d[\d.,]*$/.test(r.cells[0].text) || TOTAL.test(r.cells[0].text)) continue;
      const near = [rows[i - 1], rows[i + 1]].filter((q) => q && q !== rows[hi] && q.cells.length > 1 && !q.cells.some((c) => TOTAL.test(c.text)) && Math.abs(q.Y - r.Y) < .95 * hh).sort((a, b) => Math.abs(a.Y - r.Y) - Math.abs(b.Y - r.Y))[0]; if (!near) continue;
      const c = r.cells[0], j = near.cells.findIndex((o) => Math.min(o.R, c.R) - Math.max(o.L, c.L) > .3 * Math.min(o.R - o.L, c.R - c.L)), src = near.src0 || near.cells.map((o) => o.b);
      const yo = (o) => o.y0 ?? o.Y; if (j < 0) near.cells = near.cells.concat(c).sort((a, b) => a.L - b.L); else { const o = near.cells[j], arr = c.Y < yo(o) ? [c, o] : [o, c]; near.cells = near.cells.slice(); near.cells[j] = { ...join(arr), Y: Math.max(c.Y, yo(o)), y0: Math.min(c.Y, yo(o)), corte: true }; }
      near.src0 = [...src, c.b]; rows = rows.filter((q) => q !== r); i--;
    }
    const body = [], totals = []; let prev = rows[hi].Y, pitch = 0; const gaps = [];
    for (let i = start; i < rows.length; i++) {
      const r = rows[i], g = r.Y - prev;
      if (gaps.length && r.cells.length < H.length * .6 && r.cells.some((c) => /\p{L}{3}\s*[:：][\s_.]*$/u.test(c.text)) && !r.cells.some((c) => TOTAL.test(c.text))) break;
      const tot = r.cells.findIndex((c, k) => TOTAL.test(c.text) && !(k > 0 && r.cells.length >= H.length * .7 && /^(?:efectivo|tarjeta|현금|카드\s*결제)$/i.test(c.text.trim())));
      if (tot >= 0 && !ivaEnMedio(rows, i, body) && (gaps.length || !/^\s*efectivo\b/i.test(r.cells[tot].text))) { totals.push(r); r.total = true; prev = r.Y; if (totals.length > 3) break; continue; }
      if (totals.length) break;
      if (gaps.length >= 2 && g > 2.6 * median(gaps) && !(g < 4.5 * hh && r.cells.length >= Math.max(3, H.length * .8) && body.some((q) => q.cells.length >= H.length * .8) && r.cells.some((c) => /\d/.test(c.text)) && r.cells.every((c) => H.some((h) => Math.min(h.hR, c.R) - Math.max(h.hL, c.L) > 0)))) break;
      if (!gaps.length && g > 9 * hh) break;
      if (body.length > 1 && r.cells.some((c) => H.some((h) => h.label.length > 3 && c.text.startsWith(h.label + " ") && /^\s*[\d,]*\.\d\d$/.test(c.text.slice(h.label.length))))) break; // "Entregó Q 625.00": 제목을 되풀이한 줄은 합계다
      const turno = concept(H[0].label) === "seq" && /^(\d{1,3})\s+\p{L}{3}/u.exec(r.cells[0].text), sigue = turno && +turno[1] > 2 && [turno[1] - 1, turno[1] - 2].every((n) => body.some((q) => parseInt(q.cells[0].text, 10) === n));
      if (H.length > 2 && !sigue && r.cells.length === 1 && gaps.length && (H.filter((h) => Math.min(h.hR, r.cells[0].R) - Math.max(h.hL, r.cells[0].L) > .5 * (h.hR - h.hL)).length >= 2 || g > 1.25 * median(gaps))) break;
      r.src = r.src0 || r.cells.map((c) => c.b); body.push(r); gaps.push(g); prev = r.Y;
    }
    // "11 Papel para trazo"처럼 수량과 품명이 한 상자로 붙은 경우를 먼저 나눈다
    // "2CINTA MASKING": 숫자와 품명 사이의 빈칸이 읽히지 않은 줄이 많고, 제목에 수량이 있으면 나눈다
    { const P = /^(\d{1,4})\s*(?=\p{Lu}{2})/u, iq = H.findIndex((h, i) => concept(h.label) === "qty" && H[i + 1] && !/^(price|amount)$/.test(concept(H[i + 1].label) || "")), V = iq < 0 ? [] : body.filter((r) => P.test(r.cells[0].text) && r.cells[0].R > H[iq].hR); if (iq === 0 && V.length >= 2 && V.length >= body.length * .6) for (const r of V) { const c = r.cells[0], n = P.exec(c.text)[1].length, x = part(c, 0, n), y = part(c, n, 999); if (x && y) { x.corte = true; r.cells = [x, y, ...r.cells.slice(1)]; } } }
    // 손글씨에서 붙은 두 금액("8.5085.00", "15.00 90.00")이 제목 둘에 걸쳐 있으면 나눈다
    for (const r of body) r.cells = r.cells.flatMap((c) => { const m = /^(\d[\d,]*\.\d\d)\s*\d[\d,]*\.\d\d$/.exec(c.text); if (!m || H.filter((h) => Math.min(h.hR, c.R) - Math.max(h.hL, c.L) > .4 * (h.hR - h.hL)).length !== 2) return [c]; const x = part(c, 0, m[1].length), y = part(c, m[1].length, 999); if (x && y) x.corte = true; return x && y ? [x, y] : [c]; });
    let junta = -1; // 한 줄에서라도 나뉘었으면 같은 표의 다른 줄도 같은 열에서 나눈다
    for (const again of [false, true]) for (const r of body) r.cells = r.cells.flatMap((c) => {
      const m = /^(\d[\d.,]*)\s+(?=\p{L})/u.exec(c.text) || (c === r.cells[0] && concept(H[0].label) === "seq" && /^(\d{1,3})\s+(?=[\p{L}\d]*\p{L}|\d[\w-]*-)/u.exec(c.text)) || /^((?:Q|\$|₩)?\s?\d[\d.,]*[.,]\d\d)\s*(?=\p{L}{3})/u.exec(c.text); if (!m) return [c]; const dinero = /[.,]\d\d$/.test(m[1]);
      const i = H.findIndex((h, i) => H[i + 1] && (dinero ? /^(price|amount|tax|disc)$/ : /^(qty|seq|cartons|code)$/).test(concept(h.label) || "") && !/^(qty|price|amount|cartons|seq)$/.test(concept(H[i + 1].label) || "") && c.L < h.hR + (again && i === junta ? 2.5 * hh : 0) && (c.R > H[i + 1].hL || (concept(h.label) === "qty" && concept(H[i + 1].label) === "desc" && c.R > h.hR + hh))); if (i < 0 || (again && i !== junta)) return [c];
      if (r.cells.some((o) => o !== c && Math.min(o.R, H[i].hR) - Math.max(o.L, H[i].hL) > 0)) return [c];
      const at = c.b.text.indexOf(m[1].trim()) + m[1].trim().length, x = part(c, 0, at), y = part(c, at, 999); if (x && y) { junta = i; x.corte = true; } return x && y ? [x, y] : [c];
    });
    // 열의 좌우 범위를 데이터로 다듬으며 셀을 배정한다
    let asg; for (const b of despega(body, hh)) used.push(b);
    // 제목이 비어 있는 열("Color |  | XS | S"): 두 제목 사이의 빈 자리에 글이 줄마다 있고, 양옆 열도 함께 찬 줄이 있으면 이름 없는 열을 하나 둔다. 그냥 두면 그 글이 말없이 빠진다
    if (H.length > 2 && body.length > 2) for (let i = 0; i + 1 < H.length; i++) {
      const toca = (c, h) => Math.min(c.R, h.hR) - Math.max(c.L, h.hL) > 0, G = body.map((r) => ({ r, g: r.cells.filter((c) => c.L > H[i].hR && c.R < H[i + 1].hL - hh && !H.some((h) => toca(c, h)) && /\p{L}{3}/u.test(c.text)) })).filter((x) => x.g.length === 1); if (G.length < body.length * .8) continue;
      if (G.filter(({ r }) => r.cells.some((c) => toca(c, H[i])) && r.cells.some((c) => toca(c, H[i + 1]))).length < 2) continue; const c = G[0].g[0], L = Math.min(...G.map((x) => x.g[0].L)), R = Math.max(...G.map((x) => x.g[0].R)); H.splice(i + 1, 0, { L, R, hL: L, hR: R, label: "", cells: [c] }); i++;
    }
    // 제목은 왼쪽, 숫자는 오른쪽에 붙은 표: 자리만 보면 한 칸씩 밀린다. 칸 수가 제목 수와 같은 줄이 많으면 순서대로 넣는다
    const enOrden = (r) => r.cells.length === H.length && r.cells.every((c, i) => (!i || c.R > H[i - 1].hR) && (i + 1 === H.length || c.L < H[i + 1].hR)), llenos = body.filter(enOrden).length, orden = llenos >= 2 && llenos >= body.length * .5;
    // 빈칸이 많아 순서로 셀 수 없으면 본문이 차지한 자리의 수가 제목 수와 같은지 본다. 같으면 그 자리가 열이다
    const F = orden || H.length < 4 || body.length < 3 ? null : (() => { const f = franjas(body, hh); if (f.length >= H.length) return f; /* "SALDO ANTERIOR"처럼 두 칸에 걸친 한 줄 때문에 열이 붙어 보이면 그 줄은 빼고 본다 */ const n = median(body.map((r) => r.cells.length)), B2 = body.filter((r) => r.cells.length >= n), g = B2.length >= 3 && B2.length < body.length ? franjas(B2, hh) : f; return g.length === H.length ? g : f; })(), sitio = F && F.every((f) => f.n > 1) ? reparte(H.map((h) => ({ L: h.hL, R: h.hR })), F) : null, banda = sitio ? (r) => sitio.map((k) => { const f = F[k], g = f ? r.cells.filter((c) => (c.L + c.R) / 2 >= f.L && (c.L + c.R) / 2 <= f.R) : []; return g.length ? g : null; }) : null;
    for (let pass = 0; pass < 3; pass++) {
      asg = body.map((r) => (banda ? banda(r) : orden && enOrden(r) ? r.cells.map((c) => [c]) : assignRow(pass ? splitWide(r.cells, H) : r.cells, H, hh, pass)));
      H.forEach((h, i) => { const c = asg.map((a) => a[i]).filter(Boolean).flat(); if (c.length < 2) return; const L = c.map((x) => x.L), R = c.map((x) => x.R), sp = (a) => { const m = median(a); return median(a.map((v) => Math.abs(v - m))); }; h.al = sp(L) <= sp(R) ? "l" : "r"; h.L = h.al === "l" ? median(L) : Math.min(...R.map((x) => x)) - median(R.map((x, j) => x - L[j])); h.R = h.al === "r" ? median(R) : median(L) + median(R.map((x, j) => x - L[j])); h.wide = [Math.min(...L), Math.max(...R)]; h.ok = true; });
    }
    // 사이즈 칸 여러 개에 걸쳐 쓴 메모("PENDIENTE")는 글이 시작되는 칸에 둔다
    asg.forEach((a) => { for (let k = 1; k < a.length; k++) while (a[k]?.length === 1 && k > 0 && !a[k - 1] && TALLA.test(H[k].label) && TALLA.test(H[k - 1].label) && a[k][0].L < (H[k - 1].hR ?? H[k - 1].R)) { a[k - 1] = a[k]; a[k] = null; k--; } });
    // 제목 하나 아래에 값이 여러 칸인 경우("TURNO A CARGO" 아래 K1, K2, K3): 어느 열에도 못 들어간 칸이 여러 줄에 나란히 있으면 왼쪽 열에 함께 넣는다. 말없이 버리지 않는다
    const fuera = asg.flatMap((a, i) => { const d = new Set(a.flat().filter(Boolean).map((c) => c.b)); return (body[i].cells.some((c) => d.has(c.b)) ? body[i].cells : []).filter((c) => !d.has(c.b) && /[\p{L}\d]{2}/u.test(c.text) && c.b.conf > .8).map((c) => ({ c, i })); });
    for (const { c, i } of fuera) { if (new Set(fuera.filter((o) => Math.abs((o.c.L + o.c.R - c.L - c.R) / 2) < 1.5 * hh).map((o) => o.i)).size < 2) continue; let k = -1; H.forEach((h, j) => { if (h.L < c.L) k = j; }); if (k < 0 || /^(qty|price|amount|seq|debit|credit|disc|tax|final|in|out)$/.test(concept(H[k].label) || "")) continue; const g = asg[i][k]; if (g && g[g.length - 1].R > c.L) continue; asg[i][k] = (g || []).concat(c).sort((x, y) => x.L - y.L); }
    // 옆 열과 모양이 같은 기호("K7")가 앞 열에 붙었거나 남았으면 옆 열의 첫 값이다
    for (let k = 0; k + 1 < H.length; k++) {
      const v = asg.flatMap((a) => a[k + 1] || []); if (v.length < 3 || v.filter((c) => CODIGO.test(c.text.trim())).length < v.length * .8) continue;
      asg.forEach((a, i) => { const mio = a[k] || [], ult = mio[mio.length - 1], d = new Set(a.flat().filter(Boolean).map((c) => c.b)); let m = null;
        if (mio.length > 1 && CODIGO.test(ult.text.trim()) && ult.L - mio[mio.length - 2].R > hh) { m = ult; a[k] = mio.slice(0, -1); } else m = body[i].cells.find((c) => !d.has(c.b) && CODIGO.test(c.text.trim()) && (!ult || c.L > ult.R) && c.R < (a[k + 1]?.[0].L ?? H[k + 1].R));
        if (m) a[k + 1] = [m, ...(a[k + 1] || [])]; });
    }
    const out = [], sueltas = [];
    // 칸이 거의 다 찬 줄끼리의 간격. 접힌 줄은 이보다 훨씬 가깝다
    const llenas2 = body.filter((r, i) => asg[i].filter(Boolean).length >= H.length * .8), paso2 = llenas2.length >= 2 ? median(llenas2.slice(1).map((r, i) => r.Y - llenas2[i].Y)) : 0;
    asg.forEach((a, i) => {
      // 수량 칸이 비었는데 옆 칸이 "64 32"처럼 두 값이면 나눈다
      for (let k = 0; k + 1 < a.length; k++) if (!a[k] && a[k + 1]?.length === 1 && concept(H[k].label) === "qty") { const c = a[k + 1][0], m = (concept(H[k + 1].label) === "unit" ? /^(\d[\d.,]*)\s+(?=\p{L}[\p{L}. ]{0,15}$)/u : /^(\d[\d.,]*)\s+(?=\S{1,6}$)/).exec(c.text); if (m && c.b.text === c.text) { const x = part(c, 0, m[1].length), y = part(c, m[1].length, 999); if (x && y) { a[k] = [x]; a[k + 1] = [y]; } } }
      // "250 m | Hilo"에서 단위를 품명 칸에 적은 경우: 수량 칸에는 숫자만 둔다
      for (let k = 0; k + 1 < a.length; k++) if (a[k]?.length > 1 && concept(H[k].label) === "qty" && concept(H[k + 1].label) === "desc" && /^\d[\d.,]*$/.test(a[k][0].text)) { const u = a[k].slice(1); if (u.every((c) => c.L > H[k].hR && !/\d/.test(c.text))) { a[k + 1] = u.concat(a[k + 1] || []); a[k] = [a[k][0]]; } }
      { const f = H.findIndex((h) => concept(h.label) === "date"), d = H.findIndex((h) => concept(h.label) === "desc"); if (f >= 0 && d >= 0 && a[f] && !a[d] && a[f].every((c) => !/\d/.test(c.text)) && /\p{L}{4}/u.test(a[f][0].text)) { a[d] = a[f]; a[f] = null; } } // "SALDO ANTERIOR"는 날짜가 아니라 설명이다
      const n = a.filter(Boolean).length; if (!n) return;
      // 이름이 길어 여러 칸이 함께 다음 줄로 넘어간 줄: 숫자가 하나도 없고, 바로 윗줄에 바짝 붙어 있으며, 윗줄의 같은 칸이 차 있다
      if (n > 1 && n < H.length && out.length && paso2 && body[i].Y - body[i - 1].Y < .72 * paso2 && a.every((g, k) => !g || out[out.length - 1][k] && !g.some((c) => /^\W*\d[\d.,]*$/.test(c.text) && !(/^\p{L}{3,}\.?$/u.test(out[out.length - 1][k].text) && /^\d+$/.test(c.text)))) && out[out.length - 1].some((c, k) => c && !a[k] && /\d/.test(c.text))) { const p = out[out.length - 1]; body[i].src.forEach((b) => used.push(b)); a.forEach((g, k) => { if (g) p[k] = join([p[k], join(g)]); }); return; }
      body[i].src.forEach((b) => used.push(b));
      // 숫자 두 개가 한 칸에 모였으면 열을 잘못 나눈 것이다. 이어 붙인 숫자를 말없이 넘기지 않는다
      const cells = a.map((g, gi) => { if (!g) return g; if (g.length > 1) { const u = g.filter((x) => !a.some((o, oi) => o && oi !== gi && o.some((y) => y !== x && y.L >= x.L - 1 && y.R <= x.R + 1 && y.text.length < x.text.length && x.text.includes(y.text)))); if (u.length) g = u; } /* 나눈 글이 앞 칸에 통째로 한 번 더 들어가지 않게 */ const c = join(g); if (g.filter((x) => /^\d[\d.,]*$/.test(x.text)).length > 1) c.pegada = true; return c; });
      // 설명이 다음 줄로 넘어간 경우: 앞 행에 붙인다
      if (n === 1 && out.length && H.length > 2) { const k = a.findIndex(Boolean), p = out[out.length - 1]; if (p[k] && (!/^\d/.test(cells[k].text) || /\p{L}{3}/u.test(cells[k].text) && /\s(?:para|del?|la|el|los|las|con|y|por|en|a)$/i.test(p[k].text) || /\p{L}{3}/u.test(p[k].text) && /^\d[\d.,\/]*\s?(?:lbs?|kgs?|grs?|g|oz|ml|lts?|l|cm|mm|mts?|m|pcs|uds?|u)\.?$/i.test(cells[k].text) || /\p{L}{2}.*-$/u.test(p[k].text)) && p.filter(Boolean).length > 1 && body[i].Y - body[i - 1].Y < Math.min(1.35 * hh, paso2 && body.length > 4 ? .98 * paso2 : 1e9)) { const pega = /^\d/.test(cells[k].text) && /-$/.test(p[k].text), c = join([p[k], cells[k]]); if (pega) { c.text = p[k].text + cells[k].text; c.b.text = c.text; c.b.chars = [...p[k].b.chars, ...cells[k].b.chars]; } p[k] = c; return; } }
      if (n === 1 && H.length > 3 && !(i === body.length - 1 && /^\D{0,3}\d[\d.,]*$/.test(cells.find(Boolean).text))) { const k = a.findIndex(Boolean); sueltas.push({ k, cell: cells[k], Y: body[i].Y }); return; } // 표 아래의 서명, 인사말 등
      // 이름 없이 금액만 한 번 더 적힌 마지막 줄은 합계다
      if (n === 1 && i === body.length - 1 && out.length) { const k = a.findIndex(Boolean), v = readNumber(cells[k].text, null), L = out.map((f) => (f[k] ? readNumber(f[k].text, null)?.v : 0) || 0); if (v && !/\p{L}{2}/u.test(cells[k].text) && Math.abs(L.reduce((x, y) => x + y, 0) - v.v) < .011) { totals.push(body[i]); return; } }
      cells.full = body[i]; out.push(cells);
    });
    const tt = [], netos = []; for (const r of totals) { const iva = (c) => /^IVA\s*:?\s*\d/i.test(c.text); if (r.cells.some((c) => NETO.test(c.text) && !(iva(c) && r.cells.some((x) => /^totales\b/i.test(x.text))))) { r.cells.forEach((c) => { used.push(c.b); netos.push(c.text); }); continue; } const a = assignRow(r.cells.filter((c) => /\d/.test(c.text)), H, hh, 3); r.cells.forEach((c) => used.push(c.b)); a.forEach((g, i) => { if (g) { const cell = join(g), v = readNumber(cell.text.replace(/^IVA\s*:?\s*(?=\d)/i, ""), null); if (v) tt.push({ i, v: v.v, cell }); } }); }
    for (let i = 0; i + 1 < H.length; i++) if (H[i].entero) { const a = out.some((f) => f[i]), b = out.some((f) => f[i + 1]); if (a && b) continue; const k = a ? i + 1 : i; H[a ? i : i + 1].label = H[i].entero.label; H.splice(k, 1); for (const f of out) f.splice(k, 1); for (let z = tt.length - 1; z >= 0; z--) if (tt[z].i > i) tt[z].i--; }
    H.forEach((h, i) => { const c = out.map((r) => r[i]).filter(Boolean); h.n = c.length; h.fecha = c.length > 0 && c.filter((x) => x.text.trim().length < 12 && findDate(x.text, "dmy")).length >= c.length * .8; h.dig = c.length ? c.filter((x) => /\d/.test(x.text)).length / c.length : 1; h.num = c.length ? c.filter((x) => readNumber(x.text) && !/^\d{1,2}:\d\d/.test(x.text.trim()) && !CODIGO.test(x.text.trim()) && !/[a-z가-힣]{2}/i.test(x.text)).length / c.length : 0; h.sample = c.slice(0, 2).map((x) => x.text); h.rayas = soloRayas(c.map((x) => x.text)); });
    return { cols: H, rows: out, totals: tt, used, sueltas, netos };
  }
  // 한 장에 표가 둘인 서류("REPUESTOS" 아래 "MANO DE OBRA"): 뒤의 표를 뜻이 같은 열에 이어 붙인다. 소계는 표마다 다르므로 전체 합으로만 견준다
  function segunda(t, rows, hi, hh, cols, mem) {
    const clase = (l) => { const k = concept(l) || tight(l); return k === "hours" ? "qty" : k === "name" ? "desc" : k; }, mio = t.cols.map((c) => clase(c.label)); const misma = (r) => r.cells.length === t.cols.length && r.cells.every((c, i) => tight(c.text) === tight(t.cols[i].label)); if (!(mio.includes("desc") && mio.includes("amount")) && !rows.slice(hi + 2).some(misma)) return;
    const sub = t.totals.length > 0;
    for (let j = hi + 2; j < rows.length; j++) {
      const r = rows[j], K = r.cells.map((c) => clase(c.text)); if (r.cells.length < 3 || !misma(r) && (!K.includes("desc") || !K.includes("amount")) || r.cells.some((c) => /\d{2}|[:：]/.test(c.text)) || r.cells.some((c) => t.used.includes(c.b)) || !rows[j + 1]?.cells.some((c) => /\d/.test(c.text))) continue;
      const n = readTable(rows, j, hh, cols, mem), a = misma(r) && n.cols.length === t.cols.length ? n.cols.map((_, i) => i) : n.cols.map((c) => mio.indexOf(clase(c.label))); if (!n.rows.length || a.filter((k) => k >= 0).length < 3 || new Set(a.filter((k) => k >= 0)).size < a.filter((k) => k >= 0).length) continue;
      for (const f of n.rows) { const g = t.cols.map(() => null); a.forEach((k, i) => { if (k >= 0) g[k] = f[i]; }); g.full = f.full; g.otra = true; g.tabla = j; t.rows.push(g); }
      n.used.forEach((b, i) => { const k = n.cols.findIndex((c) => c.cells && c.cells[0].b === b); if (k < 0 || a[k] >= 0) t.used.push(b); }); t.cols.forEach((c, i) => { c.n = t.rows.filter((f) => f[i]).length; }); t.totals = []; j += n.rows.length;
    }
  }
  function splitWide(cells, H) {
    const out = [];
    for (const c0 of cells) {
      let c = c0, again = true;
      while (again && c) {
        again = false;
        for (let i = 0; i + 1 < H.length; i++) {
          const a = H[i], b = H[i + 1]; if (!a.ok || !b.ok) continue;
          const cruce = b.L < a.hR && b.hL > a.hR, bL = cruce ? b.hL : b.L, aEnd = cruce ? a.hR : a.al === "l" ? Math.min(a.R, b.L) : a.R, wb = b.R - bL, wa = cruce ? a.hR - a.hL : a.R - a.L; // 두 칸에 걸친 글 때문에 뒤 열이 앞 열까지 넓어졌으면 제목의 자리로 나눈다
          if (c.L < aEnd - Math.min(.5 * wa, .5 * (c.R - c.L)) && c.R > bL + (cruce ? .2 : .5) * wb && c.b.chars.length > 2) {
            const xs = c.b.chars, W = c.R - c.L, want = ((aEnd + bL) / 2 - c.L) / W; let bi = -1, bd = 1e9;
            for (let k = 1; k < xs.length; k++) { const g = xs[k].x - xs[k - 1].x, mid = (xs[k].x + xs[k - 1].x) / 2, sp = !xs[k].ch.trim() || !xs[k - 1].ch.trim(), d = Math.abs(mid - want) - (sp ? .12 : 0) - g * .8; if (d < bd) { bd = d; bi = k; } }
            if (bi > 0 && Math.abs((xs[bi].x + xs[bi - 1].x) / 2 - want) < .3) { const x = part(c, 0, bi), y = part(c, bi, 999); if (x && y) { out.push(x); c = y; again = true; break; } }
          }
        }
      }
      if (c) out.push(c);
    }
    return out;
  }
  function assignRow(cells, H, hh, pass) { // 순서를 지키며 비용이 가장 작은 배정
    const n = cells.length, m = H.length, SK = 7 * hh, cost = (c, h) => {
      const ov = Math.min(c.R, h.R) - Math.max(c.L, h.L); let d;
      if (h.ok) d = h.al === "l" ? Math.abs(c.L - h.L) : Math.abs(c.R - h.R); else d = Math.min(Math.abs(c.L - h.hL), Math.abs(c.R - h.hR), Math.abs((c.L + c.R - h.hL - h.hR) / 2));
      return ov > 0 ? d * .6 : d + -ov * .5;
    };
    const over = (c, j) => (j < m && H[j].hL !== undefined ? Math.max(0, c.R - (H[j].ok && H[j].al === "l" ? H[j].L : H[j].hL)) * .5 : 0);
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(1e12)), P = Array.from({ length: n + 1 }, () => new Int8Array(m + 1)); for (let j = 0; j <= m; j++) D[0][j] = 0;
    for (let i = 1; i <= n; i++) for (let j = 0; j <= m; j++) {
      let v = D[i - 1][j] + SK, p = 1;
      if (j) { const c = cost(cells[i - 1], H[j - 1]) + over(cells[i - 1], j) * (cells[i - 1].L < H[j - 1].hR ? 1 : 0); if (D[i][j - 1] < v) { v = D[i][j - 1]; p = 2; } if (D[i - 1][j - 1] + c < v) { v = D[i - 1][j - 1] + c; p = 3; }
        if (i > 1 && !cells[i - 2].corte) { const g = cells[i - 1].L - cells[i - 2].R; if (g < 1.6 * hh && !(RAYA.test(cells[i - 1].text) || RAYA.test(cells[i - 2].text))) { const w = D[i - 2][j - 1] + cost({ L: cells[i - 2].L, R: cells[i - 1].R }, H[j - 1]) + over(cells[i - 1], j) + (j > 1 ? Math.max(0, H[j - 2].hR - cells[i - 2].L) * .5 : 0) + .15 * hh; if (w < v) { v = w; p = 4; } } } }
      D[i][j] = v; P[i][j] = p;
    }
    const a = Array(m).fill(null); let i = n, j = m; while (i > 0) { const p = P[i][j]; if (p === 1) i--; else if (p === 2) j--; else if (p === 3) { a[j - 1] = [cells[i - 1]]; i--; j--; } else { a[j - 1] = [cells[i - 2], cells[i - 1]]; i -= 2; j--; } }
    return a;
  }
  function join(g) {
    if (g.length === 1) return { ...g[0], qs: g[0].qs || [g[0].b.q] };
    return { ...g[0], L: Math.min(...g.map((x) => x.L)), R: Math.max(...g.map((x) => x.R)), qs: g.flatMap((x) => x.qs || [x.b.q]), text: g.map((x) => x.text).join(" "), b: { ...g[0].b, text: g.map((x) => x.text).join(" "), conf: Math.min(...g.map((x) => x.b.conf)), chars: g.flatMap((x, i) => (i ? [{ ch: " ", p: 1, x: 0 }] : []).concat(x.b.chars)) } };
  }
  // 제목이 없으면 셈으로 뜻을 찾는다: 두 열의 곱이 다른 열이면 수량, 단가, 금액이다. 글자가 가장 긴 열은 품명이다
  function adivina(t) {
    const C = t.cols, V = C.map((c, i) => t.rows.map((r) => { const v = r[i] && !/\p{L}{2}/u.test(r[i].text) && readNumber(r[i].text, null); return v ? v.v : null; })), ko = t.rows.some((r) => r.some((c) => c && /[가-힣]{2}/.test(c.text))), num = C.map((c, i) => i).filter((i) => V[i].filter((v) => v !== null).length >= .6 * t.rows.length);
    let best = null;
    for (const a of num) for (const b of num) for (const c of num) if (a < b && c !== a && c !== b) { const n = t.rows.filter((_, k) => V[a][k] !== null && V[b][k] !== null && V[c][k] !== null && Math.abs(V[a][k] * V[b][k] - V[c][k]) <= .011 && V[a][k] !== 1 && V[b][k] !== 1).length; if (n >= 2 && n >= .5 * t.rows.length && (!best || n > best.n)) best = { n, a, b, c }; }
    const dec = (i) => t.rows.filter((r) => r[i] && /[.,]\d\d$/.test(r[i].text)).length, pon = (i, k) => (C[i].label = { qty: ko ? "수량" : "Cantidad", price: ko ? "단가" : "Precio unitario", amount: ko ? "금액" : "Total", desc: ko ? "품명" : "Descripción", date: ko ? "날짜" : "Fecha" }[k]);
    if (best) { const [q, p] = dec(best.a) > dec(best.b) ? [best.b, best.a] : [best.a, best.b]; pon(q, "qty"); pon(p, "price"); pon(best.c, "amount"); }
    const f = C.findIndex((c, i) => !c.label && t.rows.filter((r) => r[i] && findDate(r[i].text)).length >= .6 * t.rows.length); if (f >= 0) pon(f, "date");
    const largo = C.map((c, i) => (c.label ? 0 : median(t.rows.map((r) => (r[i] ? (r[i].text.match(/\p{L}/gu) || []).length : 0))))), d = largo.indexOf(Math.max(...largo)); if (largo[d] >= 3) pon(d, "desc");
    if (!best && C.some((c) => c.label)) { const m = num.filter((i) => !C[i].label && dec(i) >= .8 * t.rows.length).pop(); if (m !== undefined && m === C.length - 1) { pon(m, "amount"); const e = num.filter((i) => !C[i].label && !dec(i) && V[i].every((v) => v === null || (Number.isInteger(v) && v > 0 && v < 1000))); if (e.length === 1) pon(e[0], "qty"); } }
  }
  // "Fecha | 21/03/2026"처럼 왼쪽에 이름, 오른쪽에 값이 있는 양식(입금표, 신청서)
  function leerFicha(rows, hh) {
    let best = null, cur = null;
    const cierra = () => { if (cur && cur.pares.length >= (cur.pares.some((x) => /[:：]\s*$/.test(x.nombre.text)) ? 5 : 3) && cur.sabe >= 2 && (!best || cur.pares.length > best.pares.length)) best = cur; cur = null; };
    rows.forEach((r, i) => {
      const [a, b] = r.cells, cuatro = r.cells.length === 4 && [0, 2].every((k) => /\p{L}{2}/u.test(r.cells[k].text) && !/\d{3}|[:：]\s*\S/.test(r.cells[k].text) && r.cells[k].text.length < 24) && (concept(r.cells[0].text) || concept(r.cells[2].text)) && [1, 3].filter((k) => concept(r.cells[k].text)).length === 0, ok = cuatro || r.cells.length === 2 && !/\d{3}/.test(a.text) && a.text.length < 30 && /\p{L}{2}/u.test(a.text) && !TOTAL.test(a.text) && (!concept(b.text) || (/[:：]\s*$/.test(a.text) && !/[:：]\s*$/.test(b.text))) && !/[:：]\s*\S/.test(a.text.replace(/[:：.\s]+$/, "") + " " + b.text.slice(0, 12)) && (!cur || Math.abs(cur.L - a.L) < 1.2 * hh && Math.abs(cur.R - b.L) < 1.5 * hh);
      if (!ok) return cierra(); if (!cur) cur = { a: i, pares: [], sabe: 0, L: a.L, R: b.L }; cur.b = i; cur.pares.push({ nombre: a, valor: b }); if (concept(a.text)) cur.sabe++; if (cuatro) { cur.pares.push({ nombre: r.cells[2], valor: r.cells[3] }); if (concept(r.cells[2].text)) cur.sabe++; }
    }); cierra(); return best && best.pares.filter((x) => /^[Q$₩]?\s*[\d.,]+$/.test(x.valor.text)).length < best.pares.length ? best : null;
  }
  // 칸마다 작은 이름이 위에, 값이 아래에 적힌 양식(은행 입금표). 이름 줄과 값 줄이 세 번 넘게 번갈아 나온다
  function leerCasillas(rows, hh) {
    const f = []; let pares = 0; for (let i = 0; i + 1 < rows.length; i++) {
      const a = rows[i], b = rows[i + 1], g = b.Y - a.Y, sig = rows[i + 2] ? rows[i + 2].Y - b.Y : 9 * hh, N = a.cells.filter((c) => /\p{L}{3}/u.test(c.text) && !/\d|[:：]\s*\S/.test(c.text) && c.text.length < 32);
      if (!N.length || N.length !== a.cells.length || g > 2.2 * hh || sig < 1.15 * g || b.cells.length > a.cells.length) continue; const V = N.map((n) => b.cells.find((c) => Math.abs(c.L - n.L) < 1.1 * hh)); if (!V.some(Boolean) || V.filter(Boolean).length !== b.cells.length) continue;
      if (!V.every((v, k) => !v || v.h >= N[k].h * 1.12)) continue; N.forEach((n, k) => { if (V[k]) f.push({ nombre: n, valor: V[k], i }); }); pares++; i++;
    }
    return pares >= 3 && f.length >= 4 && f.filter((x) => concept(x.nombre.text)).length >= 2 ? f : null;
  }
  // 마트 영수증: 품명 한 줄, "2 x 15.50   31.00" 한 줄
  function leerDobles(rows, hi) {
    const C = /^(?!\S+\s*0*\d{6,}(?:\s|$))(\d[\d.,]*)\s*(?:[xX*@×]|(?:UN|UND|U|LB|KG)\.?\s*[xX*@×]?)\s*((?:Q|\$)?\s*\d[\d.,]*)(?:\s+((?:Q|\$)?\s*\d[\d.,]*))?$/, es = rows.map((r) => C.exec(r.cells[0].text)), n = es.filter(Boolean).length; if (n < 2 && !(n === 1 && hi < 0)) return null;
    const nombre = (r) => r && r.cells.length <= 2 && /\p{L}{2}/u.test(r.cells[0].text) && !TOTAL.test(r.cells[0].text) && !/[:：]\s*\S/.test(r.cells[0].text) ? r.cells[0] : null, i0 = es.findIndex(Boolean), i1 = es.length - 1 - es.slice().reverse().findIndex(Boolean);
    let arriba = 0, abajo = 0; es.forEach((m, i) => { if (m) { if (nombre(rows[i - 1]) && !es[i - 1]) arriba++; if (nombre(rows[i + 1]) && rows[i + 1].cells.length === 2) abajo++; } });
    const d = abajo > arriba || (abajo === arriba && rows[i0].cells.length === 1 && abajo) ? 1 : -1, out = [], used = [], usa = (c) => { used.push(c.b); return c; };
    const usadas = new Set();
    for (let i = Math.max(0, i0 - 1); i <= Math.min(rows.length - 1, i1 + 1); i++) {
      const m = es[i], r = rows[i];
      if (m) { const c = r.cells[0], t = c.b.text, a1 = t.indexOf(m[2], m[1].length), nr = rows[i + d], nm = nombre(nr); if (nm) usadas.add(i + d);
        const am = m[3] ? part(c, t.lastIndexOf(m[3]), 999) : r.cells[1] || (nm && nr.cells[1]) || null; usa(c); if (nm) usa(nm); if (am && am !== c && !m[3]) usa(am);
        out.push({ i, f: [nm && join([nm]), part(c, 0, m[1].length), part(c, a1, a1 + m[2].length), am && join([am])] }); }
    }
    // 수량 줄이 없는 품목: "품명   금액"
    for (let i = Math.max(0, i0 - 1); i <= Math.min(rows.length - 1, i1 + 1); i++) { const r = rows[i], c = nombre(r); if (c && !es[i] && !usadas.has(i) && r.cells.length === 2 && /^\D{0,3}\d[\d.,]*[.,]\d\d$/.test(r.cells[1].text)) { r.cells.forEach(usa); out.push({ i, f: [join([c]), null, null, join([r.cells[1]])] }); } }
    out.sort((a, b) => a.i - b.i); const filas = out.map((x) => { const f = x.f; f.full = rows[x.i]; f.forEach((c, j) => { if (c) f[j] = c.qs ? c : join([c]); }); return f; });
    const ko = filas.some((f) => f[0] && /[가-힣]/.test(f[0].text)), H = (ko ? ["품명", "수량", "단가", "금액"] : ["Producto", "Cantidad", "Precio unitario", "Total"]).map((label, j) => { const c = filas.map((f) => f[j]).filter(Boolean); return { label, n: c.length, num: j ? 1 : 0, sample: c.slice(0, 2).map((x) => x.text), L: Math.min(...c.map((x) => x.L)), R: Math.max(...c.map((x) => x.R)) }; });
    const tot = rows.slice(i1 + 1).find((r) => /^\s*total\b|합\s*계/i.test(r.cells[0].text) && r.cells.length > 1), v = tot && readNumber(tot.cells[tot.cells.length - 1].text, null); if (tot) tot.cells.forEach((c) => used.push(c.b));
    return { cols: H, rows: filas, totals: v ? [{ i: 3, v: v.v, cell: join([tot.cells[tot.cells.length - 1]]) }] : [], used };
  }
  // 진짜 영수증: 품명이 한 줄, 아래(위) 줄에 수량·단가·금액이 순서 없이 섞여 있다. 수량×단가=금액이 맞는 세 숫자를 찾아 읽는다
  const FIN = /^\W*(?:(?:sub|gran|grand|nett?|rounded|round)?[\s._-]*total\b|total|item\s*\(?s?\)?\s*[:\d]|i\s?tems?\s*count|n[o°º]\.?\s*(?:of\s*)?(?:qty|items?|art)|qty\s*(?:\(s\))?\s*[:\d]|gst\s*(?:ta\b|pay|\)|\(?\d+\s*%)|(?:gross|nett?)\s*am(?:oun)?t|received|cash\b|change\b|disc(?:ount)?\b\W*(?!.*@)|round|efectivo|cambio|vuelto|tarjeta|합\s*계|총\s*액|받[을은])/i, UNIDAD = /^(?:pcs?|pza?s?|und?s?|unid(?:ad(?:es)?)?|uds?|walk|pkt|pack|box|caja|btl|kgs?|lbs?|gr?|ea|set|doc|unit|units|ctns?|sr|zrl|zre|rm|usd|gtq|q|x|s|u|t|e|z|\*)$/i;
  // 뒤돌아보는 정규식((?<=, (?<!)은 iOS 16.4보다 옛 아이폰에서 앱 전체를 멈추게 하므로 쓰지 않는다. 앞 글자는 따로 본다
  const NUM = /(-*)\s?((?:RM|RN|RH|Q|US|\$|₩|L)\.?\s?-?)?(?:(\d(?:[\d,]*\d)?(?:\.\d+)?|\.\d+)(?=$|[\s@)*]|[xX](?:\s|\d|$))|((?:\d[\d,]*)?\.\d\d|\d[\d,]*,\d\d)(?=\s?(?:[A-Z]{1,3}0?|[szt])(?:$|\s)|-))/uy, ANTES = /(?:[\p{L}\d.,/-]|\d\s?[xX*]\s?\d{0,3})$/u;
  const sigNum = (t, i) => { for (; i < t.length; i++) { if (ANTES.test(t.slice(0, i))) continue; NUM.lastIndex = i; const m = NUM.exec(t); if (m) { m[3] = m[3] || m[4]; return m; } } return null; };
  const n = (t) => +(/,\d{2}$/.test(t) && !/\./.test(t) ? t.replace(/,(?=\d{2}$)/, ".") : t).replace(/,/g, "");
  const lee = (r) => {
    const N = []; let resto = "";
    for (const c of r.cells) {
      const t = c.b.text.replace(/(^|RM|Q|\$|\s)[OD](?=[.,]\d\d)/g, (m, a) => a + "0").replace(/([.,]\d\d)7R$/, "$1ZR"), usados = [], X = /(\d{1,4}(?:\.\d+)?)\s*[xX×@*]\s*((?:RM|Q|\$)?\s*\d[\d,]*(?:\.\d+)?)(?![\d\p{L}])/gu; let m;
      while ((m = X.exec(t))) { if (m.index && /[\p{L}\d.,]/u.test(t[m.index - 1])) { X.lastIndex = m.index + 1; continue; } const j = m.index + m[0].length - m[2].length; N.push({ c, a: m.index, z: m.index + m[1].length, v: n(m[1]), por: true }, { c, a: j, z: j + m[2].length, v: n(m[2].replace(/[^\d.,]/g, "")), tras: true }); usados.push([m.index, m.index + m[0].length]); }
      for (let i = 0; (m = sigNum(t, i)); ) { const a = m.index, z = a + m[0].length; i = z; if (usados.some(([p, q]) => a < q && z > p)) continue; if (m[3].replace(/\D/g, "").length > 7 && !/\./.test(m[3])) { usados.push([a, z]); continue; } if (/^0\d/.test(m[3])) continue; N.push({ c, a, z, v: n(m[3]) * (m[1] || t[z] === "-" || /-$/.test(m[2] || "") ? -1 : 1), dec: /\.\d{2,3}$|,\d\d$/.test(m[3]) }); usados.push([a, z]); }
      resto += " " + [...t].map((ch, i) => (usados.some(([p, q]) => i >= p && i < q) ? " " : ch)).join("");
    }
    N.sort((p, q) => p.c.L - q.c.L || p.a - q.a); const pal = resto.replace(/[()[\]]/g, " ").split(/\s+/).filter((w) => /\p{L}/u.test(w) && !UNIDAD.test(w)); return { N, pal, propio: pal.join("").replace(/[^\p{L}]/gu, "").length >= 4 || /[가-힣]{2}/.test(pal.join("")) };
  };
  const terna = (N, frac) => { let mejor = null; N.forEach((q, i) => { if (!(q.v > 0 && q.v < 1e5) || (q.dec || (!q.por && !Number.isInteger(q.v))) && !frac) return; N.forEach((p, j) => N.forEach((a, k) => { if (i === j || j === k || i === k || p.v <= 0 || q.dec && frac && !(i < j && j < k) || q.por !== p.tras && (q.por || p.tras) || !(a.dec || p.dec || a.v >= 100) || Math.abs(q.v * p.v - a.v) > .0051) return; const s = (q.por ? 4 : 0) - (q.v >= 1000 && i > j ? 2 : 0) + (k > j ? 1 : 0) + (i < j ? 1 : 0) + k * .1; if (!mejor || s > mejor.s) mejor = { s, q, p, a }; })); }); return mejor; };
  // 품명 줄에 딸린 세금 기호(*S, SR)나 얼룩은 빼고 본다
  const nada = (c) => UNIDAD.test(c.text.trim()) || (!LETRAS.test(c.text) && !/\d{2}/.test(c.text));
  const nombre = (r) => { const cs = r.cells.filter((c) => !nada(c)); if (cs.length && cs.length < r.cells.length && cs.length < 4) r = { ...r, cells: cs }; if (r.cells.length === 3 && /^[\d.-]{4,}$/.test(r.cells[0].text)) r = { ...r, cells: r.cells.slice(1) }; if (r.cells.length === 2 && r.cells.every((c) => /\p{L}{2}/u.test(c.text) && c.b.conf > .45 && !/[:：]/.test(c.text) && !FIN.test(c.text) && !TOTAL.test(c.text)) && r.cells[1].L - r.cells[0].R < 6 * r.cells[0].h && !r.cells.some((c) => concept(c.text))) return join(r.cells); if (r.cells.length > 2 || r.cells.some((c) => /^\s*[:：]/.test(c.text)) || SOCIEDAD.test(r.cells[0].text)) return null; const c = r.cells.length === 2 && /^[\d.\s-]{2,}[A-Z]?$/.test(r.cells[0].text) ? r.cells[1] : r.cells[0], t = c.text; return c.b.conf > .45 && LETRAS.test(t) && !FIN.test(t) && !TOTAL.test(t) && !/^[^\d]{3,18}[:：]/.test(t) && !(r.cells[1] && c !== r.cells[1] && /\p{L}{3}|\d/u.test(r.cells[1].text) && r.cells[1].text.length > 8) && !/^\W*(?:tax\s*)?(?:invoice|cash\s*bill|receipt|recibo|factura)\W*$/i.test(t) ? c : null; };
  const SOCIEDAD = /\b(?:sdn\.?\s*bhd|s\.\s?a\.|ltda|cashier|cajer[oa]|counter|terminal)\b/i, LETRAS = /\p{L}{3}|[가-힣]{2}/u;
  const ETQ = [["품명", "수량", "단가", "금액"], ["Item", "Qty", "Price", "Amount"], ["Producto", "Cantidad", "Precio unitario", "Total"]];
  const arma4 = (out, rows) => { const todo = rows.map((r) => r.cells.map((c) => c.text).join(" ")).join(" "), lg = out.some((f) => f[0] && /[가-힣]/.test(f[0].text)) ? 0 : /\b(?:cash|change|thank|invoice|qty|amount)\b/i.test(todo) && !/\b(?:gracias|cantidad|factura|efectivo|nit)\b/i.test(todo) ? 1 : 2; return ETQ[lg].map((label, j) => { const c = out.map((f) => f[j]).filter(Boolean); return { label, n: c.length, num: j ? 1 : 0, sample: c.slice(0, 2).map((x) => x.text), L: Math.min(...c.map((x) => x.L)), R: Math.max(...c.map((x) => x.R)) }; }); };
  // 합계로 증명되는 영수증: 금액으로 끝나는 줄들을 더해 아래쪽 합계와 같으면, 그 줄들이 품목이다. 품명은 같은 줄이나 위아래 줄에서 찾는다
  function leerPrueba(rows, hi, floja) {
    const tres = (N) => terna(N) || (frac ? terna(N, true) : null), frac = rows.some((r) => r.cells.length < 6 && r.cells.some((c) => concept(c.text) === "qty") && r.cells.some((c) => /^(?:price|amount)$/.test(concept(c.text) || ""))), L = rows.map(lee), dinero = (r, i) => { const cs = r.cells.filter((c) => /\d/.test(c.text) && !/^[SZE]R[0O]$/.test(c.text.trim())), y = L[i].N.filter((y) => y.dec).pop(); if (/^\W*\d{1,3}\s*[xX×]\s*@?\s*(?:RM|Q|\$)?\s*\d*\.\d\d\W*$/.test(r.cells.map((c) => c.text).join(" "))) return null; return y && (!/^\W*@/.test(r.cells[0].text) || (y.v < 0 && /disc|desc/i.test(r.cells[0].text))) && (/^\W*(?:disc|desc)/i.test(r.cells[0].text) && y.v < 0 || !FIN.test(r.cells[0].text) && !TOTAL.test(r.cells[0].text)) && !/[:：]\s*$/.test(r.cells[0].text) && (y.c === cs[cs.length - 1] || (y.c === cs[cs.length - 2] && cs[cs.length - 1].text.trim().length === 1)) ? y : null; }, M = rows.map(dinero), i0 = M.findIndex((m, i) => m && i > hi); if (i0 < 0) return null;
    const fines = rows.map((r, i) => (i > i0 && !(/^\W*(?:disc|desc)/i.test(r.cells[0].text) && L[i].N.some((y) => y.dec && y.v)) && (FIN.test(r.cells[0].text) || TOTAL.test(r.cells[0].text)) ? i : -1)).filter((i) => i >= 0).slice(0, 4); let is = [], tot = null, fin = 0;
    for (fin of fines) {
      const T = rows.slice(fin, fin + 9).flatMap((r, k) => L[fin + k].N.filter((y) => y.dec && y.v > 0).map((y) => ({ r, y })));
      const cand = M.map((m, i) => (m && i < fin && i > hi ? i : -1)).filter((i) => i >= 0), sueltos = cand.filter((i) => !(rows[i].cells.length === 1 && /^[\d.,]+$/.test(rows[i].cells[0].text.trim())));
      const pares = cand.filter((i) => rows[i].cells.length > 1);
      for (const lista of [cand, sueltos, pares].filter((l, i, a) => !i || (l.length && l.length < a[i - 1].length))) if (!tot) for (is = lista; is.length && is[0] < fines[0]; is = is.slice(1)) { const suma = is.reduce((a, i) => a + M[i].v, 0); tot = T.find((o) => Math.abs(o.y.v - suma) < .0051); if (tot && suma > 0) break; tot = null; }
      if (tot) break;
    }
    if (!tot) { // 합계를 못 읽었어도 줄마다 수량×단가=금액이 맞으면 품목이다
      if (!floja || !fines.length) return null; fin = fines[0]; is = M.map((m, i) => (m && i < fin && i > hi ? i : -1)).filter((i) => i >= 0); const bien = is.filter((i) => tres(L[i].N)); if (bien.length < 2 || bien.length < is.length * .6 || is.some((i) => L[i].propio)) return null;
    }
    const used = [], enItem = new Set(is), ult = is[is.length - 1], limpia = (c) => { const m = /^(?:\d+[.)]\s?)?[\dA-Z]*\d[\d-]{3,}\s+(?=\p{L}{2}|\()/u.exec(c.text); return m ? part(c, m[0].length, 999) || c : c; };
    const libre = (i) => !enItem.has(i) && i > hi && i < fin && !/^\W*(?:art[ií]culos?|items?|piezas|unidades|productos|total de art[ií]culos)\W*\d*\W*$/i.test(rows[i].cells[0].text) && !(rows[i].cells.length > 1 && i === hi + 1 && !rows[i].cells.some((c) => /\d/.test(c.text)) && !(enItem.has(i + 1) && !L[i + 1].propio)) && !tres(L[i].N) ? nombre(rows[i]) : null, solos = is.filter((i) => !L[i].propio), us = solos[solos.length - 1], abajo = solos.length > 0 && (us === ult ? Array.from({ length: fin - ult - 1 }, (_, k) => ult + 1 + k).some(libre) : !!libre(us + 1) && !(libre(us - 1) && solos.length < 2));
    const paso = (() => { const g = rows.slice(is[0], fin).map((r, k, a) => (k ? r.Y - a[k - 1].Y : 0)).filter(Boolean).sort((a, b) => a - b); return g[g.length >> 1] || 1e9; })(); let sinNombre = 0;
    const out = is.map((i, k) => {
      const r = rows[i], m = M[i]; let ps = [];
      if (L[i].propio) { const t3 = tres(L[i].N); ps = r.cells.filter((c) => c !== m.c && /\p{L}{2}/u.test(c.text) && !UNIDAD.test(c.text.trim()) && !(t3 && (t3.q.c === c || t3.p.c === c))); if (!ps.length) { const y = L[i].N[0]; let a = part(m.c, 0, y.c === m.c ? y.a : m.a); if (!(a && /\p{L}{2}/u.test(a.text)) && y.c === m.c) a = part(m.c, 0, m.a); if (a) ps = [a]; } }
      else if (abajo) for (let j = i + 1; j < (is[k + 1] ?? fin); j++) { const c = libre(j); if (c) ps.push(c); }
      else for (let j = i - 1, y = r.Y; j > (k ? is[k - 1] : Math.max(hi, i - 4)); j--) { if (!k && y - rows[j].Y > 1.6 * paso) break; const c = libre(j); if (c) { ps.unshift(c); y = rows[j].Y; } else if (!k && (rows[j].cells.length > 2 || /[:：]/.test(rows[j].cells[0].text))) break; else y = rows[j].Y; }
      let t3 = m.v > 0 ? tres(L[i].N.filter((y) => y === m || y !== m)) : null; if (t3 && t3.a !== m && Math.abs(t3.a.v - m.v) > .0051) t3 = null;
      if (!t3 && m.v > 0) for (const j of [i + 1, i - 1]) if (!enItem.has(j) && j > hi && j < fin && rows[j]) { const q = L[j].N.find((y) => y.por), p = L[j].N.find((y) => y.tras); if (q && p && Math.abs(q.v * p.v - m.v) < .0051) { t3 = { q, p }; rows[j].cells.forEach((c) => used.push(c.b)); break; } }
      if (ps.length > 1) { const q = ps.filter((c) => !UNIDAD.test(c.text.trim())); if (q.length) ps = q; } // 품명 끝에 붙은 세금 기호(SR, ZRL)는 뺀다
      const uno = !t3 && /^(\d{1,3})\s?[xX]\s?\d{6,}/.exec(r.cells[0].text); if (!ps.length && !k && !L[i].propio) ps = r.cells.filter((c) => c !== m.c && LETRAS.test(c.text)); if (!ps.length && !L[i].propio) { const j = abajo ? i + 1 : i - 1, q = rows[j]; if (q && j > hi && j < fin && !enItem.has(j) && q.cells.length === 1 && /\d\s?['"xX]\s?\d/.test(q.cells[0].text) && !tres(L[j].N)) ps = [q.cells[0]]; } if (!ps.length && m.v < 0) { const a = part(r.cells[0], 0, r.cells[0] === m.c ? m.a : 999); if (a && /\p{L}{2}/u.test(a.text)) ps = [a]; } if (!ps.length) sinNombre++; r.cells.forEach((c) => used.push(c.b)); ps.forEach((c) => used.push(c.b));
      const x = (y) => { const c = y && part(y.c, y.a, y.z); return c ? join([c]) : null; }, qty = t3 ? x(t3.q) : uno ? join([part(r.cells[0], 0, uno[1].length)]) : null, f = [ps.length ? join(ps.map(limpia)) : null, qty, t3 ? x(t3.p) : null, x(m)]; if (f[3] && m.v < 0) f[3].text = "-" + f[3].text.replace(/-/g, ""); f.full = r; return f;
    });
    if (sinNombre > out.length * .34) return null; if (tot) tot.r.cells.forEach((c) => used.push(c.b));
    const ct = tot && part(tot.y.c, tot.y.a, tot.y.z), usa = [0, 1, 2, 3].filter((j) => out.some((f) => f[j])), cols = arma4(out, rows).filter((_, j) => usa.includes(j)), filas = out.map((f) => { const g = usa.map((j) => f[j]); g.full = f.full; return g; }); return { cols, rows: filas, totals: ct ? [{ i: usa.indexOf(3), v: tot.y.v, cell: join([ct]) }] : [], used, n: out.length, prueba: true };
  }
  function leerTicket(rows, hi, hh) {
    const L = rows.map(lee), V = rows.map((r, i) => (i > hi && !FIN.test(r.cells[0].text) ? terna(L[i].N) : null)), iv = V.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!iv.length) return null; if (hi >= 0 && iv[0] < hi) return null;
    const primero = hi >= 0 ? hi + 1 : iv[0]; let fin = rows.findIndex((r, i) => i > iv[0] && (FIN.test(r.cells[0].text) || TOTAL.test(r.cells[0].text))); if (fin < 0) fin = rows.length;
    const filas = [], used = [], pasos = rows.slice(1).map((r, i) => r.Y - rows[i].Y).sort((a, b) => a - b), paso = pasos[pasos.length >> 1] || hh; let previa = hi >= 0 ? hi : -1, fuera = 0, dentro = 0, nm = [];
    if (hi >= 0 && rows[hi + 1] && rows[hi + 1].cells.length > 1 && !rows[hi + 1].cells.some((c) => /\d/.test(c.text))) previa = hi + 1; // 제목이 두 줄인 표
    for (let i = previa + 1; i < fin; i++) {
      const r = rows[i], x = V[i], N = L[i].N;
      if (x && i >= primero) {
        const inl = L[i].propio; if (nm.length && !inl) fuera++; else dentro++;
        const cod = r.cells[0], corto = !nm.length && !inl && /\p{L}|\d{5}/u.test(cod.text) && cod !== x.q.c && cod !== x.a.c ? cod : null, propias = inl ? r.cells.filter((c) => ![x.q, x.p, x.a].some((y) => y.c === c) && /\p{L}/u.test(c.text)) : [], ps = nm.concat(propias, corto ? [corto] : []);
        filas.push({ r, f: [ps.length ? join(ps) : null, ...[x.q, x.p, x.a].map((y) => { const c = part(y.c, y.a, y.z); return c && join([c]); })] }); ps.concat(r.cells).forEach((c) => used.push(c.b)); nm = []; continue;
      }
      if (nm.length && !L[i].propio && N.length >= 1 && N.length <= 2 && N.every((y) => y.dec && y.v === N[0].v)) { const y = N.map((y) => part(y.c, y.a, y.z)); filas.push({ r, uno: true, f: [join(nm), null, y[0] && y.length > 1 ? join([y[0]]) : null, join([y[y.length - 1]])] }); nm.concat(r.cells).forEach((c) => used.push(c.b)); nm = []; continue; }
      if (filas.length && r.cells.length === 2 && N.length && N[N.length - 1].v < 0) { const y = N[N.length - 1], a = part(y.c, y.a, y.z); filas.push({ r, f: [join([r.cells[0]]), null, null, a && join([a])] }); r.cells.forEach((c) => used.push(c.b)); continue; }
      const c = nombre(r); if (!c) { if (!filas.length) nm = []; continue; }
      if (nm.length && r.Y - nm[nm.length - 1].Y > 1.5 * paso) nm = []; nm.push(c);
    }
    if (!filas.length || fuera < dentro || !fuera) return null;
    // 제목이 없으면 첫 품명 위의 주소나 안내문이 딸려 오지 않게, 마지막 두 줄까지만 품명으로 본다
    const out = filas.map(({ r, f }) => { f.full = r; return f; }), cols = arma4(out, rows);
    const suma = out.reduce((a, f) => a + (f[3] ? +f[3].text.replace(/[^\d.-]/g, "") || 0 : 0), 0), T = rows.slice(fin).filter((r) => /total|합\s*계/i.test(r.cells[0].text) && !/qty|sales\s*\(?excl/i.test(r.cells[0].text)).map((r) => ({ r, x: lee(r).N.pop() })).filter((o) => o.x && o.x.dec), tot = T.find((o) => Math.abs(o.x.v - suma) < .011) || T[0]; if (tot) tot.r.cells.forEach((c) => used.push(c.b));
    const ct = tot && part(tot.x.c, tot.x.a, tot.x.z); return { cols, rows: out, totals: ct ? [{ i: 3, v: tot.x.v, cell: join([ct]) }] : [], used, ticket: true };
  }
  // 작은 가게 영수증: "품명   금액"만 있는 줄
  // "60 Pan francés   45.00": 품명 앞의 숫자는 수량이다
  function conCantidad(t) {
    const CU = /^(\d{1,4})\s+(?=\p{L}{2})/u, N = t.rows.map((f) => f[0]).filter(Boolean);
    if (t.cols.length !== 2 || !t.cols[1].num || !/^(?:Producto|품명)$/.test(t.cols[0].label) || N.length < 2 || N.filter((c) => CU.test(c.text)).length < N.length * .8) return t;
    const filas = t.rows.map((f) => { const c = f[0], m = c && CU.exec(c.text), x = m && c.b.text === c.text && part(c, 0, m[1].length), y = x && part(c, m[0].length, 999), g = x && y ? [join([x]), join([y]), f[1]] : [null, c, f[1]]; g.full = f.full; return g; });
    const cols = [t.cols[0].label === "품명" ? "수량" : "Cantidad", t.cols[0].label, t.cols[1].label].map((label, j) => { const F = filas.map((f) => f[j]).filter(Boolean); return { label, n: F.length, num: j === 1 ? 0 : 1, sample: F.slice(0, 2).map((c) => c.text), L: Math.min(...F.map((c) => c.L)), R: Math.max(...F.map((c) => c.R)) }; });
    return cols[0].n ? { ...t, cols, rows: filas, totals: (t.totals || []).map((x) => ({ ...x, i: x.i + 1 })), used: (t.used || []).concat(filas.flatMap((f) => f.filter(Boolean).map((c) => c.b))) } : t;
  }
  // "Part number / description" 한 칸에 "8W0-615301-FK Brake rotor"처럼 코드와 품명이 함께 있으면 둘로 나눈다. 서명 칸은 옮길 값이 아니다
  function conCodigo(t) {
    const fi = t.cols.findIndex((c) => /^(?:firma|signature|서명)(?![\p{Ll}])/iu.test(c.label || "")); if (fi >= 0 && t.cols.length > 2) { const u = t.rows.flatMap((f) => (f[fi] ? [f[fi].b] : [])), q = (f) => { const g = f.filter((_, i) => i !== fi); g.full = f.full; return Object.assign(g, { otra: f.otra, completa: f.completa }); }; t = { ...t, cols: t.cols.filter((_, i) => i !== fi), rows: t.rows.map(q), totals: (t.totals || []).filter((x) => x.i !== fi).map((x) => ({ ...x, i: x.i > fi ? x.i - 1 : x.i })), used: (t.used || []).concat(u) }; }
    const k = t.cols.findIndex((c) => /(?:part (?:number|no)|n[uú]mero de parte|c[oó]digo)\W*(?:\/|y|and|&)\s*(?:descrip)/i.test(c.label || "")), C = /^(?=\S*\d)(?=\S*[-\p{L}])\S{4,}(?=\s+\p{L}{2})/u; if (k < 0) return t; const L = t.rows.map((f) => f[k] && C.exec(f[k].text)); if (L.filter(Boolean).length < t.rows.length * .8) return t;
    const filas = t.rows.map((f, i) => { const c = f[k], n = L[i] && L[i][0].length; let x = null, y = c; if (n) { x = { ...c, text: c.text.slice(0, n) }; y = { ...c, text: c.text.slice(n).trim() }; } const g = [...f.slice(0, k), x, y, ...f.slice(k + 1)]; g.full = f.full; return Object.assign(g, { otra: f.otra, completa: f.completa }); }), h = t.cols[k], [a, b] = h.label.split(/\s*(?:\/|&|\sy\s|\sand\s)\s*/i);
    const col = (label, j) => { const F = filas.map((f) => f[j]).filter(Boolean); return { ...h, label: label[0].toUpperCase() + label.slice(1), n: F.length, num: 0, sample: F.slice(0, 2).map((c) => c.text) }; };
    return { ...t, cols: [...t.cols.slice(0, k), col(a, k), col(b || "Description", k + 1), ...t.cols.slice(k + 1)], rows: filas, totals: (t.totals || []).map((x) => ({ ...x, i: x.i > k ? x.i + 1 : x.i })) };
  }
  function leerPares(rows) {
    // 이름이 길어 금액까지 한 상자로 붙은 줄("2 Pastel tres leches 1/4 178.00")은 나눈다
    if (rows.filter((r) => r.cells.length === 2 && /^\D{0,3}\d[\d,]*\.\d\d$/.test(r.cells[1].text)).length > 1) rows = rows.map((r) => { const c = r.cells[0], m = r.cells.length === 1 && !TOTAL.test(c.text) && !FIN.test(c.text) && c.b.text === c.text && /^(.*\p{L}{3}.*\s)(\d[\d,]*\.\d\d)$/u.exec(c.text), x = m && part(c, 0, m[1].length), y = m && part(c, m[1].length, 999); return x && y ? { ...r, cells: [x, y] } : r; });
    const k = rows.findIndex((r) => FIN.test(r.cells[0].text) || TOTAL.test(r.cells[0].text)), L = rows.slice(0, k < 0 ? rows.length : k).filter((r) => r.cells.length === 2 && /\p{L}{2}/u.test(r.cells[0].text) && !/[:：]\s*$/.test(r.cells[0].text) && /^\p{L}{0,3}[$₩]?\s?\d[\d,]*[.,]\d\d\s?\p{L}?$/u.test(r.cells[1].text)); if (!L.length || (k < 0 && L.length < 2)) return null;
    // 주유 영수증의 "PRECIO X GAL 34.79"는 품목이 아니다. 그 아래에 합계가 따로 있다
    if (L.length === 1 && /^(?:price|qty|weight|date|docno)$/.test(concept(L[0].cells[0].text) || "")) return null;
    const filas = L.map((r) => { const t = r.cells[1].b.text, a = t.search(/\d/), z = /[.,]\d\d(?!\d)/.exec(t).index + 3, f = [join([r.cells[0]]), join([part(r.cells[1], a, z) || r.cells[1]])]; f.full = r; return f; }), ko = filas.some((f) => /[가-힣]/.test(f[0].text));
    const cols = (ko ? ["품명", "금액"] : ["Producto", "Total"]).map((label, j) => ({ label, n: filas.length, num: j, sample: filas.slice(0, 2).map((f) => f[j].text), L: Math.min(...filas.map((f) => f[j].L)), R: Math.max(...filas.map((f) => f[j].R)) }));
    const used = L.flatMap((r) => r.cells.map((c) => c.b)), suma = filas.reduce((a, f) => a + (readNumber(f[1].text, null)?.v || 0), 0), T = rows.slice(k < 0 ? rows.length : k).flatMap((r) => r.cells).filter((c) => { const v = readNumber(c.text.replace(/^\p{L}{1,3}\s/u, ""), null); return v && Math.abs(v.v - suma) < .011; })[0]; return { cols, rows: filas, totals: T ? [{ i: 1, v: suma, cell: join([T]) }] : [], used };
  }
  // 제목 줄이 없는 표: 칸이 3개 이상인 줄이 이어지면 표로 본다
  function readLoose(rows, hh) {
    let best = null, cur = [];
    const flush = () => { if (cur.length >= 2 && (!best || cur.length > best.length)) best = cur; cur = []; };
    for (const r of rows) { if (r.cells.length >= 3 && !r.cells.some((c) => TOTAL.test(c.text)) && !FIN.test(r.cells[0].text) && !IMPUESTO.test(r.cells.map((c) => c.text).join(" ")) && (!cur.length || r.Y - cur[cur.length - 1].Y < 4 * hh)) cur.push(r); else flush(); } flush();
    if (!best) return null;
    if (best.length > 2 && !best[0].cells.some((c) => /\d/.test(c.text)) && best.slice(1).every((r) => r.cells.some((c) => /\d/.test(c.text))) && best[0].cells.length >= Math.max(...best.slice(1).map((r) => r.cells.length)) - 1) return readTable(rows, rows.indexOf(best[0]), hh, [], {}); // 모르는 낱말로 된 제목 줄
    // "540 Hilo spun"처럼 붙은 칸은 다른 줄이 더 잘게 나뉘어 있으면 나눈다
    const mx = Math.max(...best.map((r) => r.cells.length)), pega = /^(\d[\d.,]*)\s+(?=\p{L})/u, sueltos = best.filter((r) => r.cells.some((c, i) => i + 1 < r.cells.length && /^\d[\d.,]*$/.test(c.text) && /^\p{L}/u.test(r.cells[i + 1].text))).length;
    if (sueltos >= 1 && best.some((r) => r.cells.length < mx && r.cells.some((c) => pega.test(c.text)))) for (const r of best) if (r.cells.length < mx) { const i = r.cells.findIndex((c) => pega.test(c.text)); if (i < 0) continue; const c = r.cells[i], k = pega.exec(c.text)[1].length, x = part(c, 0, k), y = part(c, k, 999); if (x && y) { x.corte = true; r.cells = [...r.cells.slice(0, i), x, y, ...r.cells.slice(i + 1)]; } }
    const w = best.reduce((a, r) => (r.cells.length > a.cells.length ? r : a)), at = rows.indexOf(best[0]) - 1, fake = { Y: best[0].Y - 1.5 * hh, h: hh, cells: w.cells.map((c, i) => ({ ...c, text: "", b: { ...c.b, text: "", chars: [] } })) };
    const t = readTable([fake, ...rows.slice(at + 1)], 0, hh, [], {}); t.cols.forEach((c, i) => (c.label = "")); adivina(t); return t;
  }

  // 표 밖에서 값 찾기: "Fecha: 15/09/2026", "FACTURA No. A-1" 등
  const EMPRESA = /\b(?:s\.?\s?a\.?|ltda?\.?|cia\.?|inc\.?|llc|corp\.?|co\.?(?:,?\s*ltd\.?)?|sdn\.?\s*bhd\.?|gmbh|trading|enterprise|restaurante?|supermercado|tienda|farmacia|ferreter[ií]a|librer[ií]a|importadora|distribuidora|industrias?|textiles?)(?=\W|$)|주식회사|㈜|\(주\)|상사|상회|마트|식당/iu, DIRECCION = /\b(?:zona|calle|avenida|av\.|calz|km\.?|lote|local|colonia|jalan|jln|street|st\.|road|rd\.|taman|lot)\b|^\W*(?:no\.?|#)?\s*\d+[-\s,]|\d{5}|^\(.*\)$|\b(?:tel|fax|reg)\b/i;
  // 양식 자체의 날짜("Versión 3 / Actualizado: 15-08-2025")는 서류 날짜가 아니다
  const FORMATO = /\b(?:actualizad[oa]|versi[oó]n|vigencia|revisi[oó]n|rev\.|updated|printed form)\b/i;
  // 과테말라 전자 계산서(FEL): 발행인의 NIT과 Serie는 자리가 정해져 있다
  const FEL = { nit: /\bnit\s*(?:del?\s*)?emisor\s*[:.]?\s*([\dkK-]{5,})/i, serie: /\bserie\s*[:.]?\s*([A-Z0-9]*\d[A-Z0-9]*)/i };
  // 제목 줄에서 사이즈가 적힌 칸의 자리. 글자 사이즈 셋 이상, 또는 차례로 커지는 숫자 사이즈 넷 이상일 때만
  function tallas(T) {
    const L = T.map((x, i) => (/^(?:\d?X{0,4}[SL]|M|[2-6]XL|XXS)$/i.test(x.trim()) ? i : -1)).filter((i) => i >= 0); if (L.length >= 3) return L;
    const N = T.map((x, i) => (/^\d{1,2}[TWYX]?$/i.test(x.trim()) ? i : -1)).filter((i) => i >= 0); return N.length >= 4 && N.every((i, k) => !k || (i === N[k - 1] + 1 && parseInt(T[i], 10) > parseInt(T[N[k - 1]], 10))) ? N : [];
  }
  // 사이즈 표: 사이즈 칸의 합이 되는 열을 수량으로 알아보고, 쓰던 엑셀이 사이즈를 세로로 적으면 한 사이즈를 한 줄로 푼다
  function curvaDe(t, cols, mem) {
    const V = tallas(t.cols.map((h) => h.label)), n = (f, i) => (f[i] ? readNumber(f[i].text, null)?.v ?? null : null), suma = (f) => V.reduce((a, i) => a + (n(f, i) || 0), 0), ult = V[V.length - 1];
    const tot = t.cols.findIndex((h, i) => !V.includes(i) && /^(?:amount|qty|pack)$|^$/.test(concept(h.label) || "") && t.rows.filter((f) => suma(f) > 0 && n(f, i) === suma(f)).length >= Math.max(1, t.rows.length * .5));
    if (tot >= 0 && !/^(?:qty|pack)$/.test(concept(t.cols[tot].label))) { const todo = t.cols.map((h) => h.label).join(" "); t.cols[tot] = { ...t.cols[tot], label: /[가-힣]/.test(todo) ? "총수량" : /\b(?:style|colour|amount|price|size|qty)\b/i.test(todo) && !/\b(?:estilo|precio|monto)\b/i.test(todo) ? "Total pcs" : "Total piezas" }; }
    t.curva = V; t.totalCurva = tot; if (tot >= 0) for (const f of t.rows) f.completa = suma(f) > 0 && suma(f) === n(f, tot); for (const f of t.rows) for (const i of V) if (f[i] && /^[-–—.·]+$/.test(f[i].text.trim())) f[i] = null;
    const kt = cols.find((c) => concept(c.name) === "size"), kq = cols.find((c) => concept(c.name) === "qty"); if (!kt || !kq || cols.some((c) => tallas([c.name, "S", "M"]).length === 3 && V.some((i) => labelScore(t.cols[i].label, c, mem) >= .9))) return t;
    const quita = t.cols.map((h, i) => (V.includes(i) || i === tot ? -1 : i)).filter((i) => i >= 0), p = t.cols.findIndex((h) => concept(h.label) === "price"), a = t.cols.findIndex((h, i) => i !== tot && concept(h.label) === "amount");
    // 상자 한 개의 사이즈 구성과 전체 수량이 함께 적힌 패킹리스트: 어느 쪽을 적을지는 사람이 정한다
    const kc = tot < 0 ? -1 : t.cols.findIndex((h, i) => i !== tot && !V.includes(i) && /^(?:qty|amount)$/.test(concept(h.label) || "") && t.rows.every((f) => suma(f) > 0 && Number.isInteger(n(f, i) / suma(f)) && n(f, i) > 0) && t.rows.some((f) => n(f, i) > suma(f))), por = (f) => (kc >= 0 && mem.porCaja === false ? n(f, kc) / suma(f) : 1);
    const rows = t.rows.flatMap((f) => { const bien = p >= 0 && a >= 0 && Math.abs(suma(f) * n(f, p) - n(f, a)) < .0151; return V.filter((i) => f[i] && n(f, i) !== 0).map((i) => { const g = quita.map((j) => (j === a ? (bien ? { ...f[j], text: (n(f, i) * n(f, p)).toFixed(2), calc: true } : null) : f[j])); g.push(t.cols[i].cells[0], por(f) > 1 ? { ...f[i], text: String(n(f, i) * por(f)), calc: true } : f[i]); g.full = f.full; return g; }); });
    const H = quita.map((i) => ({ ...t.cols[i] })).concat({ ...t.cols[V[0]], label: kt.name, num: 0, n: rows.length }, { ...t.cols[V[0]], label: kq.name, num: 1, n: rows.length });
    return { ...t, cols: H, rows, totals: [], vertical: true, porCaja: kc >= 0 };
  }
  // "Quincena del 01/12/2026 al 15/12/2026", "Semana 50", "Línea 6"처럼 쌍점 없이 적힌 기간과 라인
  const PERIODO = /^(?:quincena|semana|per[ií]odo|week|period)$/i, RANGO = /(?:^|\s)(quincena|semana|per[ií]odo|week|period)\s*[:：]?\s*(?:del?\s+|from\s+|no\.?\s*)?(\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?\s*(?:al?|-|to|–)\s*\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|\d{1,2}(?![\d/.-]))/i, LINEA = /(?:^|\s)l[ií]nea\s+(?:no\.?\s*)?(\d{1,2}[A-Z]?)(?=\s|$)/i;
  const PIE = /^\W*(?:me (?:adelant|deb|dieron)\p{L}*|recogido|se gast[oó]|hay en caja|llevamos|l[ií]quido|garant[ií]a \(|anticipo|pagar al|labor\b|sub\s?-?total|i\.?v\.?a\.?\b|descuento|flete|freight|discount|tax\b|vat\b|sales tax|shipping|total\b|부가세|할인|소계)/i, Y1 = (t) => Math.max(0, ...t.rows.slice(0, 1).flatMap((f) => f.filter(Boolean).map((c) => c.Y)));
  const PERIODO_FAC = /^per[ií]odo\b/i;
  const ENTREGA = /\bv[aá]lid[oa] hasta|\bvigen|\bantes del?\b|\bfecha l[ií]mite|\bcaduc|\bexpir|\bship|\bembarque|\bentrega|\bdelivery|\bdue\b|\bvenc|\bcancel|\bex.?factory|납기|선적|출고일|만기/i;
  const CUENTA = /\bcuenta\b|\baccount\b/i, NUMERADO = /^(\p{L}[\p{L} ]{3,22}?)\s+(?:n[oº°]\.?\s*)?(\d[\d-]{2,})$/iu;
  // 표도 "Total"도 없는 표(주차, 택시, 하루 사용료)의 돈: "Pagó Q 32.00"이거나, 돈 표시를 달고 홀로 적힌 가장 큰 금액
  const MONTO = /^\W*(pag(?:[oóué]|ado|ue)\W*|cobr(?:[oó]|ado)\W*)?(?:Q|GTQ|US\$|USD|\$|₩|€)\.?\s?(\d[\d,]*(?:\.\d\d)?)\W*$/iu;
  function soloMonto(free) {
    const L = free.map((x) => ({ x, m: MONTO.exec(x.text) })).filter((y) => y.m).sort((a, b) => !!b.m[1] - !!a.m[1] || b.x.h - a.x.h), a = L[0]; if (!a) return null;
    if (!a.m[1] && L.length > 1 && L[1].m[2] !== a.m[2] && a.x.h < 1.3 * L[1].x.h) return null; const v = cut(a.x, a.x.text.lastIndexOf(a.m[2])); if (v) v.guess = true; return v;
  }
  function findField(col, free, rows, hh, mem, techo = Infinity) { const v = buscaCampo(col, free, rows, hh, mem, techo); return v && (col.type !== "number" || /\d/.test(v.text)) ? v : ((concept(col.name) === "amount" || /^(?:salio|gastos?|egresos?)$/.test(norm(col.name))) && col.type === "number" && techo === Infinity ? soloMonto(free) : null); }
  function buscaCampo(col, free, rows, hh, mem, techo) {
    const k = concept(col.name), order = mem.dateOrder, fel = FEL[norm(col.name)];
    if (fel) for (const x of free) { const m = fel.exec(x.text); if (m) return cut(x, m.index + m[0].lastIndexOf(m[1]), /^[\w-]+/); }
    if (fel && norm(col.name) === "serie") return null;
    if (k === "nit") {
      const deCliente = /client|comprador|receptor|customer/i.test(col.name);
      const suyo = free.filter((x) => /^(?:clientes?|se[nñ]or(?:es)?|facturar a|(?:nombre\s*(?:del?\s*)?)?receptor|comprador|bill to|sold to)\b/i.test(x.text)), L = free.map((x) => ({ x, m: /\b(?:nit|rfc|tax id)\s*[:.]?\s*(?:no\.?\s*)?([\dkK][\dkK-]{4,})/i.exec(x.text) })).filter((y) => y.m && suyo.some((q) => x0(q, y.x)) === deCliente);
      if (L.length) { const { x, m } = L.sort((a, b) => a.x.Y - b.x.Y)[0]; return cut(x, m.index + m[0].lastIndexOf(m[1]), /^[\w-]+/); } if ((suyo.length || deCliente) && free.some((x) => /\bnit\b/i.test(x.text))) return null;
      function x0(q, y) { return q === y || (y.Y > q.Y - .3 * hh && y.Y < q.Y + 4 * hh && (Math.abs(y.L - q.L) < 3 * hh || Math.abs(y.Y - q.Y) < .5 * hh)); }
    }
    if (PERIODO.test(col.name) && /^\p{L}+$/u.test(col.name.trim())) { const n = tight(col.name); for (const x of free) { const m = RANGO.exec(x.text); if (m && tight(m[1]) === n) { const at = m.index + m[0].length - m[2].length, c = part(x, at, at + m[2].length); if (c) return join([c]); } } }
    if (k === "line") for (const x of free) { const m = LINEA.exec(x.text); if (m) { const at = m.index + m[0].length - m[1].length, c = part(x, at, at + m[1].length); if (c) return join([c]); } }
    const abajo = (mem.pie || []).find((x) => tight(x.nombre) === tight(col.name)); if (abajo) return { ...join([abajo.valor]), unaVez: true };
    if (col.type === "date" || k === "date") {
      let c = free.filter((x) => !FORMATO.test(x.text)).map((x) => (CORTADA.test(x.text) ? below(x, free, hh, col) : x)).map((x) => ({ x, d: findDate(x.text, order) })).filter((x) => x.d); if (!c.length) return free.find((x) => x.text.length < 40 && !/\ba(?:l| la)\b/i.test(x.text) && SIN_ANIO.test(x.text.trim()) && sinAnio(x.text)) || null;
      c = c.map((y) => { const m = /\d{2,4}\s*(?:al?|hasta)\s+(?=\d{1,2}\s*[/.-]\s*\d)/i.exec(y.x.text), z = m && PERIODO_FAC.test(y.x.text) && part(y.x, m.index + m[0].length, 999); return z ? { x: { ...z, row: y.x.row }, d: findDate(z.text, order) || y.d } : y; });
      const sale = ENTREGA.test(col.name), otras = c.filter(({ x }) => ENTREGA.test(x.text) === sale); if (sale && !otras.length) return null; if (otras.length) c = otras;
      const lab = c.find(({ x }) => labelScore(x.text.replace(/[\d/.:-]+.*/, ""), col, mem) > .7) || c.find(({ x }) => /fecha|date|일자|날짜/i.test(x.text)) || c[0];
      return cut(lab.x, lab.x.text.search(/\d|\b(?:jan|ene|feb|mar|apr|abr|may|jun|jul|aug|ago|sep|set|oct|nov|dec|dic)[a-z]*\.?\s+(?:\d|[lI|]{1,2},)/i));
    }
    let best = null;
    // 쌍점 없이 손으로 쓴 이름표: "Aldea Setul Rax", "Productor Anselmo Choc Tiul"
    if (col.type !== "number" && (!k || /^productor/.test(norm(col.name))) && /^\p{L}{5,}$/u.test(col.name.trim())) for (const x of free) { const m = /^(\p{L}{5,})\s+(\p{Lu}[\p{L}.'’ ]{2,40})$/u.exec(x.text.trim()); if (m && tight(m[1]) === tight(col.name)) return cut(x, x.text.indexOf(m[2])); }
    if (k === "docno") for (const x of free) { const m = /^cuenta\s*n[oº°]\s*[.:]?\s*(\d[\w-]*)$/i.exec(x.text.trim()); if (m) return cut(x, x.text.lastIndexOf(m[1])); } // 가게에서 손님에게 적어 주는 계산서("CUENTA Nº 2067")
    for (const x of free) {
      let sinDos = null; const m = /^(n[oº°]\.?|n[uú]m\.?)\s*[:：]\s*(\d.*)$/i.exec(x.text) || /^(n[oº°]\.?|n[uú]m\.?)\s*(\d[\d-]{2,})$/i.exec(x.text) || /^(.{2,28}?)\s*(?:[:：#]|\bn[oº°]?\s*[.:]|\bn[oº°](?=\s|\d)|\bnum(?:ero)?\b)[\s.:#]*([^\s.:].*)$/i.exec(x.text) || /^(\p{Lu}[\p{Lu}0]{3,12})N[oº°]\s*[.:]\s*(\S.*)$/u.exec(x.text) || (k === "docno" || k === "nit" || CUENTA.test(col.name) ? /^(\p{L}[\p{L}. ]{1,18}?)\s+([A-Z]{0,4}-?\d[\w-]*)$/u.exec(x.text) : null) || (sinDos = /^(placas?|d[o0]c(?:umento)?|vale|ticket|factura|recibo|pedido|env[ií]o|gu[ií]a)\.?\s+(?:n[oº°]\.?\s*)?((?=\S*\d)[A-Z0-9][\w\/-]{2,}|[A-Z]\d{0,2} \d{4,})(?=\s|$)/i.exec(x.text));
      if (m) {
        if (sinDos) m[1] = m[1].replace(/0/g, "o"); let s = labelScore(m[1], col, mem); if (sinDos && k === "docno" && /^(?:doc|vale|ticket|factura|recibo|env|gu)/i.test(m[1])) s = .86; if (k === "docno" && (/factura|invoice|ticket|recibo|serie|documento|cotizaci|presupuesto|proforma|remisi|nota de|requisici|cheque|packing list|\bvale\b|quotation|quote|estimate|delivery|receipt|번호|견적/i.test(m[1]) || /^n(?:[oº°]|[uú]m(?:ero)?)\.?$/i.test(m[1].trim())) && /\d/.test(m[2])) s = /^serie/i.test(m[1]) ? .7 : Math.max(s, /^n/i.test(m[1]) && m[1].trim().length < 7 ? .82 : .9); if (k === "docno" && /\bdte\b/i.test(m[1])) s = 1.2; if (k === "docno" && /autoriza/i.test(m[1])) s = 0; if (k === "nit" && /^nit/i.test(m[1])) s = 1;
        if ((k === "party" || k === "customer") && !/\p{L}{3}/u.test(m[2])) s = 0; /* "Company No. 734055-M"은 이름이 아니다 */ if (s >= .7 && (!best || s > best.s)) { const v = m[2]; const at = sinDos ? x.text.indexOf(v) : x.text.lastIndexOf(v); best = { s, v: cut(x, at, k === "docno" || k === "nit" ? /^[A-Z]\d{0,2} \d{4,}(?!\S)|^(?:[A-Z]{1,5}\s?-?\s?)?\d[\w\/-]*(?:\s?-\s?\d+)*|^\S+/i : sinDos ? /^\S+/ : /^.*\S(?=\s+\p{L}{3,14}\s*[:：]\s*$)/u) }; }
      } else {
        const t = x.text.replace(/[:：.\s]+$/, ""), s = labelScore(t, col, mem) - .05;
        if (s >= .72 && t.length < 24 && (!best || s > best.s)) { // 값이 오른쪽 상자에 있는 경우
          const right = x.row.cells.filter((c) => c.L >= x.R - hh * .3 && (c.L - x.R < 14 * hh || c.b.par === x.b)).sort((a, b) => a.L - b.L)[0]; const under = free.filter((c) => c.Y > x.Y + .5 * hh && c.Y < x.Y + 2.4 * hh && Math.min(Math.abs(c.L - x.L), Math.abs(c.R - x.R)) < 2.5 * hh).sort((a, b) => a.Y - b.Y)[0], pick = right && (!concept(right.text) || right.b.par === x.b || (/[:：]\s*$/.test(x.text) && !/[:：]\s*$/.test(right.text))) ? right : under && !concept(under.text) && !/[:：]\s*$/.test(under.text) && (!/^(docno|po|nit)$/.test(k || "") || /\d/.test(under.text)) ? under : null; if (pick && !(k === "docno" && (!/\d/.test(pick.text) || (/^\S+$/.test(pick.text) || /^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b/.test(pick.text)) && findDate(pick.text, order)))) best = { s, v: join([pick]) };
        }
      }
    }
    if (best) return below(best.v, free, hh, col);
    if (col.lex && col.lex.length && (!k || k === "party" || k === "customer")) { // 엑셀에 이미 있는 값이 서류에 보이면 그것이다
      let b = null; const G = k ? free.filter((x) => x.Y < techo).map((x) => contigua(x.row.cells, x)).filter((g) => g.length > 1 && g.length < 6).map((g) => join(g)) : []; for (const x of free.concat(G)) { if (x.text.length < 3) continue; for (const o of col.lex) if (String(o).length >= 3) { const s = sim(tight(x.text), tight(o)); if (s > (k ? .82 : .92) && (!b || s > b.s)) b = { s, x }; } }
      if (b) return join([b.x]);
    }
    // 쓰던 엑셀에 "NV 00887"처럼 적어 온 번호가 있으면, 서류에서 같은 머리글자로 시작하는 번호를 찾는다
    if (k === "docno" && col.lex) { const pre = [...new Set(col.lex.map((x) => /^([A-Z]{1,4})[ -]?\d{2,}$/.exec(String(x).trim())?.[1]).filter(Boolean))]; for (const x of free) for (const p of pre) { const m = new RegExp(`(?:^|\\s)(${p}[ -]?\\d{2,9})\\s*$`).exec(x.text); if (m) { const v = cut(x, m.index + m[0].indexOf(m[1])); if (v) { v.guess = true; return v; } } } }
    // 이름 없이 위쪽에 홀로 적힌 "G-90312" 같은 번호는 하나뿐일 때만, 짐작이라고 알리며 쓴다
    if (k === "docno") { const L = free.filter((x, i) => x.Y < techo && !free.slice(0, i).some((y) => y.text.trim() === x.text.trim()) && (/^[A-Z]{1,3}-?\d{4,8}(?:[\/-]\d{1,6})?$/.test(x.text.trim()) || /^#\s?(?=[\w-]*\d{3})[\w-]{4,}$/.test(x.text.trim()))); if (L.length === 1 && !free.some((x) => x.Y < techo && /\b(?:cuenta|placa|cliente)\b/i.test(x.text) && Math.abs(x.Y - L[0].Y) < hh && x.R < L[0].L + hh && !L.includes(x))) { const v = /^#/.test(L[0].text.trim()) ? cut(L[0], L[0].text.search(/[\w-]/)) : join([L[0]]); v.guess = true; return v; } }
    if (k === "party") { const destino = free.filter((x) => /^(?:bill(?:ed)?|sold|ship(?:ped)?|deliver)\s?to\b\W*$|^(?:cliente|facturar a|enviar a|se[nñ]or(?:es)?)\W*$/i.test(x.text.trim())), ajeno = (x) => destino.some((d) => x.Y > d.Y && x.Y < d.Y + 2.2 * hh && Math.abs(x.L - d.L) < 2 * hh), tH = free.filter((x) => x.Y < techo && !ajeno(x) && !destino.includes(x)).map((x) => (/^\p{L}.{4,}\s\([\w-]*\d[\w-]*\)$/u.test(x.text) ? { ...part(x, 0, x.text.lastIndexOf("(")), row: x.row } : x)).map((x) => { const m = TITLE.test(norm(x.text)) || /^planilla|^listado|^control|^estado de/i.test(x.text) ? /\s[-–|]\s+(?=\p{L}{3}[^-–|]{3,}$)/u.exec(x.text) : null; return m ? { ...part(x, m.index + m[0].length, 999), row: x.row } : x; }).map((x) => { const m = /\s[-–—|]\s+\p{L}{3,10}\.?\s+(?:de\s+)?20\d\d\s*$/u.exec(x.text); return m && m.index > 5 ? { ...part(x, 0, m.index), row: x.row } : x; }).filter((x) => x.text && x.text.length > 3 && !MONTO.test(x.text) && !RESUMEN.test(x.text) && !/^\W*(?:(?:forma|medio|condici[oó]n(?:es)?) de )?pago\b/i.test(x.text) && !FIN.test(x.text) && !TOTAL.test(x.text) && /\p{L}{3}/u.test(x.text) && (/[aeiouáéíóúy\d\s가-힣]/i.test(x.text)) && !/[:：]|\d{4}|^(?:p[áa]g(?:ina)?|page|hoja)\b\W*\d/i.test(x.text) && !TITLE.test(norm(x.text)) && !(PAPEL.test(norm(x.text)) && !EMPRESA.test(x.text)) && !concept(x.text)).sort((a, b) => a.Y - b.Y).slice(0, 5).map((x, i) => ({ ...x, pt: x.h / hh - i * .12 + (EMPRESA.test(x.text) ? .5 : 0) - (DIRECCION.test(x.text) ? 1.5 : 0) })).sort((a, b) => b.pt - a.pt)[0]; if (tH) { const solo = (x) => /^(?:sdn\.?\s*bhd|s\.?a|ltda|enterprise|trading|co|inc)\.?$/i.test(x.text.trim()), junto = contigua(tH.row.cells, tH), fila = junto.length > 1 && junto.length < 5 && junto.every((c) => /^\p{L}[\p{L}\s.,&'-]*$/u.test(c.text) && !concept(c.text)) ? junto : [tH], ant = fila.length === 1 && solo(tH) && rows[rows.indexOf(tH.row) - 1], abajo = rows[rows.indexOf(tH.row) + 1], corto = abajo && abajo.cells.filter((c) => c.L < tH.R + 5 * hh && c.R > tH.row.cells[0].L - hh)[0], sigue = corto && !/\d|[:：]/.test(corto.text) && abajo.Y - tH.row.Y < 1.9 * Math.max(hh, tH.h) && !concept(corto.text) && !TITLE.test(norm(corto.text)) && (/,\s*$/.test(fila[fila.length - 1].text) && /^\p{L}[\p{L}., &]{1,30}$/u.test(corto.text) || /^\p{Lu}{3,}(?:\s\p{Lu}{2,})?$/u.test(corto.text) && /^[\p{Lu}\s.&]+$/u.test(tH.text) && corto.h > .85 * tH.h && corto.h > 1.05 * hh && Math.abs((corto.L + corto.R) / 2 - (fila[0].L + fila[fila.length - 1].R) / 2) < 2 * hh), sig = fila.length === 1 && /\s(?:la|el|los|las|de|del|y|e|&)$/i.test(tH.text) && abajo, v = join(sigue ? [...fila, corto] : ant && ant.cells.length === 1 ? [ant.cells[0], tH] : sig && sig.cells.length === 1 && sig.Y - tH.row.Y < 2 * hh && !/\d|[:：]/.test(sig.cells[0].text) ? [tH, sig.cells[0]] : fila); v.guess = true; return v; } }
    return null;
  }
  // "B-" 다음 줄의 "71631"처럼 줄이 바뀐 값을 잇는다
  function below(v, free, hh, col) {
    const esFecha = col.type === "date" || concept(col.name) === "date";
    if (!(esFecha ? CORTADA : /[-/]$/).test(v.text) || !/^(docno|po|nit|date)$/.test(concept(col.name) || (col.type === "date" ? "date" : ""))) return v;
    const d = free.filter((c) => c.Y > v.Y + .5 * hh && c.Y < v.Y + 1.9 * hh && c.L < v.R && c.L > v.L - 14 * hh && (esFecha ? /^(?:del?\s+)?(?:\d|[a-z]{3,10}[\s.\/-]+(?:del?\s+)?20\d\d)/i : /^\d/).test(c.text)).sort((a, b) => Math.abs(a.L - v.L) - Math.abs(b.L - v.L))[0]; if (!d) return v;
    const j = join([v, d]); j.text = v.text + (/[-/.]$/.test(v.text) ? "" : " ") + d.text; j.again = true; j.b = { ...j.b, again: true }; return j;
  }
  function cut(x, at, re) { let c = part(x, Math.max(0, at), 999) || x; if (re) { const m = re.exec(c.text); if (m && m[0].length < c.text.length) c = part(c, 0, m[0].length) || c; } return join([c]); }

  // 읽은 칸 하나를 엑셀 열의 형식에 맞는 값으로
  const T = { num: .93, txt: .8 }, minP = (ch) => Math.min(1, ...ch.filter((c) => /[가-힣]/.test(c.ch)).map((c) => c.p));
  // 공책의 "5/12"에는 해가 없다. 오늘에서 가장 가까운 지난 날짜로 보고 짐작이라고 알린다. "1/12"의 빗금이 1로 읽히면("112") 확인하게 한다
  const SEMANA = "(?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom)\\p{L}*\\.?", SIN_ANIO = new RegExp(`^(?:.*[:\\s])?(?:${SEMANA},?\\s*)?(\\d{1,2})\\s*(?:de\\s+)?(\\p{L}{3,10})\\.?$`, "iu"), DIA_NUM = new RegExp(`^${SEMANA}\\s*\\d{1,2}$`, "iu");
  function sinAnio(s) {
    { const n = SIN_ANIO.exec(s.trim()), mo = n && /^(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)/i.test(n[2]) && MES[norm(n[2]).slice(0, 3)]; if (mo) { const hoy = new Date(); let y = hoy.getFullYear(); if (new Date(y, mo - 1, +n[1]) - hoy > 45 * 864e5) y--; const iso = `${y}-${String(mo).padStart(2, "0")}-${n[1].padStart(2, "0")}`; return XL.isoToSerial(iso) === null ? null : { iso, claro: true }; } }
    const m = /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(s.trim()) || /^(\d{1,2}?)1?(1[0-2])$/.exec(s.trim()); if (!m) return null; const hoy = new Date(); let y = hoy.getFullYear(); if (new Date(y, m[2] - 1, +m[1]) - hoy > 45 * 864e5) y--; const iso = `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; return XL.isoToSerial(iso) === null ? null : { iso, claro: s.includes("/") };
  }
  function value(col, cell, mem) {
    const raw = clean(cell.text, col), ch = cell.b.chars.filter((c) => c.ch.trim()), minD = Math.min(1, ...ch.filter((c) => /\d/.test(c.ch) || /\d/.test(c.alt || "")).map((c) => c.p)), o = { raw, text: raw, flags: [], qs: cell.qs, conf: cell.b.conf, chars: ch };
    if (cell.guess) o.flags.push("guess"); if ((cell.cortada || cell.pegada && col.type === "number") && !o.flags.includes("low")) o.flags.push("low");
    if (cell.b.gap || (cell.parts || []).some((x) => x.gap)) o.flags.push("gap");
    if (cell.b.again) o.flags.push("low");
    // 손으로 쓴 1은 7로 자신 있게 읽힌다. 인쇄된 7에서는 1일 가능성이 0.1%를 넘지 않는다
    { const k = ch.findIndex((c) => c.ch === "7" && c.alt === "1" && c.ap >= .002); if (k >= 0 && /^[\d.,\s]*$/.test(ch.map((c) => c.ch).join(""))) { o.flags.push("low"); o.hint = raw.replace(/\s/g, "").split("").map((x, i) => (i === k ? "1" : x)).join(""); } }
    if (col.type === "number" && (RAYA.test(raw) || GUION.test(raw))) { o.text = ""; o.raya = true; return o; } // 숫자 칸에 그은 줄은 "없음"이다
    if (col.type === "date") { const d = findDate(raw, mem.dateOrder); if (!d) { if (col.ti !== undefined && DIA_NUM.test(raw)) return o; const c = sinAnio(raw); if (c) { o.text = c.iso; o.flags.push(c.claro && minD >= T.num ? "guess" : "low"); return o; } o.flags.push("not_date"); return o; } o.text = d.iso; if (d.amb) o.flags.push("date_order"); if (minD < T.num) o.flags.push("low"); return o; }
    if (col.type === "number" || (col.type === "auto" && /^[^\p{L}]*\d[^\p{L}]*$/u.test(raw) && !/^0\d/.test(raw) && !/\d-\d/.test(raw))) {
      const uno = /^[一二三丨]$/.exec(raw), dos = col.type === "number" && /^(\d[\d.,]*)\s+(\d{1,4}\s*(?!x\b)\p{L}{4,}.*)$/u.exec(raw), n = uno ? { v: "一二三".indexOf(uno[0]) + 1 || 1, fixed: true } : readNumber(dos ? dos[1] : raw, col); if (dos && n) { o.flags.push("texto"); o.junto = dos[2].trim(); } if (!n) { o.flags.push(col.type === "number" ? "not_number" : "low"); return o; }
      { const w = !dos && /\d[\d.,]*\s+((?:\p{L}{2,}\s+)*\p{L}{3,}.*)$/u.exec(raw); if (w && col.type === "number" && !/^(?:kgs?|lbs?|libras?|kilos?|metros?|mts|yds?|yardas?|pares?|piezas?|pza?s?|pcs|unid\p{L}*|und?s?|uds?|rollos?|cajas?|conos?|horas?|hrs?|d[ií]as?|quetzales|gtq|usd|gal\p{L}*|lts|litros?|docenas?|doc|sacos?|bultos?|qq|quintal\p{L}*|c\/u|exactos)\b/iu.test(w[1])) { o.flags.push("texto"); o.junto = w[1].trim(); } }
      o.num = n.v; o.text = fmt(n.v) + (n.pct ? "" : ""); if (n.pct && col.pct) { o.text = fmt(+(n.v * 100).toPrecision(12)) + "%"; } if (n.odd) o.flags.push("sep"); if (n.fixed) o.flags.push("low"); else if (minD < (/^[17]$/.test(raw) ? .95 : T.num)) o.flags.push("low");
      return o;
    }
    if (concept(col.name) === "size" && /^\d?x{0,4}[sml]$/i.test(raw)) { o.text = raw.toUpperCase(); o.letra = cell.b.conf >= .5; if (cell.b.conf < T.txt || minD < T.num) o.flags.push("low"); return o; }
    const fix = mem.fixes?.[col.name]?.[tight(raw)]; if (fix !== undefined) { o.text = fix; o.learned = true; return o; }
    if (col.lex && col.lex.length) {
      const twin = /^[0158SOILB]{1,2}$/i.test(raw) && !col.lex.some((l) => String(l) === raw) && col.lex.find((l) => /^\p{Lu}{1,2}$/u.test(l) && String(l).replace(/[S]/g, "5").replace(/O/g, "0").replace(/[IL]/g, "1").replace(/B/g, "8") === raw);
      if (twin) { o.text = String(twin); o.flags.push("low"); return o; }
      const t = tight(raw), dg = (s) => String(s).replace(/\D/g, ""); let b = null;
      for (const l of col.lex) { const s = sim(t, tight(l)); if (!b || s > b.s) b = { s, l }; }
      // 쓰던 이름과 띄어쓰기나 악센트만 다르면 쓰던 대로 적는다. 대소문자만 다르면 종이에 적힌 대로 둔다. 글자가 다르면 흐리게 읽힌 때만 고치고 알린다. 또렷한 글자를 옛 이름으로 바꾸면 안 된다
      if (t && t === tight(b.l)) { o.text = raw.toLowerCase() === String(b.l).toLowerCase() ? raw : String(b.l); o.known = true; if (cell.b.conf < .6) o.flags.push("low"); return o; }
      if (b.s >= .75 && dg(b.l) === dg(raw)) { const claro = cell.b.conf >= .9 && Math.min(1, ...ch.map((c) => c.p ?? 1)) >= .85; if (!claro) { o.flags.push("low"); if (cell.b.conf < T.txt) { o.text = String(b.l); o.known = true; o.hint = raw; } else o.hint = String(b.l); return o; } }
      if (/(?:\p{L}\p{L}[015]|[015]\p{L}\p{L})/u.test(raw) && col.lex.length > 3 && !col.lex.some((l) => /\d/.test(l))) { o.flags.push("low"); o.hint = raw.replace(/0/g, "o").replace(/1/g, "l").replace(/5/g, "s"); }
      if (b.s >= .7 && b.s < 1 && dg(b.l) !== dg(raw) && dg(b.l).length === dg(raw).length - 1) { o.flags.push("low"); o.hint = String(b.l); }
    }
    if (/[a-záéíóúñ][A-ZÁÉÍÓÚÑ]/.test(raw.replace(/\bMa?c(?=[A-Z])/g, "")) && !/\d/.test(raw)) o.flags.push("low"); // "MariaLopez": 띄어쓰기가 사라진 자리
    // 한글은 모양이 비슷한 글자(닐/널, 줄/출)를 자신 있게 틀리기도 해서 더 엄하게 본다
    if (cell.b.conf < T.txt || minD < T.num || (/[가-힣]/.test(raw) && (cell.b.conf < .9 || minP(ch) < .8 || /[~^_|]$/.test(raw)))) o.flags.push("low");
    return o;
  }
  const clean = (t, col) => { t = t.replace(/[²³]/g, (x) => (x === "²" ? "\u0001" : "\u0002")).normalize("NFKC").replace(/\u0001/g, "²").replace(/\u0002/g, "³").replace(/[×✕]/g, "x").replace(/[“”″]/g, '"').replace(/[‘’`´]/g, "'").replace(/[–—]/g, "-").trim(); if (/^(?:desc|qty|unit)$/.test(concept(col.name) || "")) t = t.replace(/(^|[\s(])(\d+(?:[.,]\d+)?)??(\s?)[1I|]b(?=$|[\s),.;])/g, (m, a, n, e) => a + (n ? n + " " : e) + "lb"); const kk = concept(col.name) || ""; if (kk === "docno") t = t.replace(/^n[oº°]\.?\s*:?\s*(?=\S*\d)/i, ""); return /^(docno|po|code|nit)$/.test(kk) ? t.replace(/\s*-\s*/g, "-") : t; };
  // 손글씨로 보이는 서류(글자 자신감의 가운데 값이 낮음)는 완벽하게 자신 있는 칸이 아니면 모두 확인하게 한다
  const aMano = (t) => { const v = t.rows.flatMap((r) => r.filter((c) => c && !c.guess && /\p{L}{2}/u.test(c.text)).map((c) => c.b.conf)); return v.length >= 3 && median(v) < .975; };
  const TALLA = /^(?:\d{0,2}X{0,4}[SL]|M|\d{1,3}(?:[.,\/]\d{1,2})?|[XSML]{1,4}[-\/][XSML]{1,4}|\d{1,2}T|OS|UN(?:ICA)?|[ÚU]NICA)$/i;
  const fmt = (v) => String(+(+v).toPrecision(14));

  // ---------- 검산 ----------
  function check(out, desc, cols) {
    const N = (r, c) => { const x = r[c]; if (!x || x.text === "") return null; const p = XL.parseNumber(x.text); return p ? p.v : null; };
    const near = (a, b) => Math.abs(a - b) <= Math.max(.0151, Math.abs(b) * 1e-6);
    for (const r of out.rows) for (const x of Object.values(r)) if (x.flags) { x.flags = x.flags.filter((f) => !["math", "sum", "unusual"].includes(f)); if (x.mhint) { delete x.hint; delete x.mhint; } delete x.ok; }
    let rels = (desc.relations || []).filter((q) => [q.a, q.b, q.c].every((c) => cols.some((k) => k.c === c)));
    if (!rels.length) { const by = (k) => cols.find((c) => concept(c.name) === k)?.c, a = by("qty"), b = by("price"), c = by("amount"); if (a && b && c) { const t = out.rows.map((r) => [N(r, a), N(r, b), N(r, c)]).filter((x) => x.every((v) => v !== null)); if (t.length && t.filter(([x, y, z]) => near(x * y, z)).length >= Math.max(1, t.length * .5)) rels = [{ a, b, c, op: "*" }]; } }
    // "9.400"은 9400일 수도 9.4일 수도 있다. 수량과 곱해 금액과 맞는 쪽이 답이고, 어느 쪽도 아니면 확인하게 한다
    { const by = (k) => cols.find((c) => concept(c.name) === k)?.c, q = by("qty"), p = by("price"), a = by("amount"); if (q && p && a) for (const r of out.rows) for (const [k, o] of [[p, q], [q, p]]) { const x = r[k]; if (!x?.flags || !/^\D*\d{1,3}\.\d{3}\D*$/.test(x.raw || "") || N(r, o) === null || N(r, a) === null) continue; const v = parseFloat(x.raw.replace(/[^\d.]/g, "")); if (Math.abs(v * N(r, o) - N(r, a)) < .0151) { x.num = v; x.text = fmt(v); x.flags = x.flags.filter((f) => f !== "sep"); } else if (k === p && !near(N(r, p) * N(r, q), N(r, a)) && !x.flags.includes("sep")) x.flags.push("sep"); } }
    // 엑셀에 없는 관계도 서류 안에서 배운다(재고: 기초+입고-출고 = 기말)
    const g = (k) => cols.find((c) => concept(c.name) === k)?.c, inv = [g("initial"), g("in"), g("out"), g("final")];
    const tests = rels.map((q) => ({ op: q.op, cs: [q.a, q.b, q.c], ok: ([x, y, z]) => (q.op === "*" ? Math.abs(x * y - z) <= Math.max(.0151, .006 * Math.max(1, Math.abs(x) > 1e4 ? 1 : 1)) : near(x + y, z)) })); if (inv.every(Boolean)) tests.push({ cs: inv, ok: ([a, b, c, d]) => near(a + b - c, d), soft: true });
    // 할인율 열이 있으면 수량 × 단가 × (1 - 할인율) = 금액
    // 할인은 퍼센트일 수도, 줄 전체의 금액일 수도, 한 개당 금액일 수도 있다. 서류에서 맞는 쪽을 쓴다
    const ds = g("disc") || cols.find((c) => c.type === "number" && /^desc(?:to)?\.?$/i.test(c.name.trim()))?.c; if (ds && g("qty") && g("price") && g("amount")) {
      const cs = [g("qty"), g("price"), ds, g("amount")], L = out.rows.map((r) => [N(r, cs[0]), N(r, cs[1]), N(r, ds) ?? 0, N(r, cs[3])]).filter((v) => v.every((x) => x !== null)), con = L.filter((v) => v[2] > 0);
      const modos = [([q, p, d, a]) => near(+(q * p * (1 - d / 100)).toFixed(2), a), ([q, p, d, a]) => near(+(q * p - d).toFixed(2), a), ([q, p, d, a]) => near(+(q * (p - d)).toFixed(2), a)].map((f) => [con.filter(f).length, f]).sort((a, b) => b[0] - a[0])[0];
      if (con.length && modos[0] >= con.length * .5) { for (let i = tests.length - 1; i >= 0; i--) if (tests[i].cs.length === 3 && tests[i].cs[2] === cs[3] && tests[i].cs.includes(cs[1])) tests.splice(i, 1); tests.push({ cs, ok: modos[1], cero: [ds] }); }
    }
    if (out.table && out.table.curva && !out.table.vertical && out.table.totalCurva >= 0 && out.asg) { const cs = out.table.curva.map((i) => out.asg.get(i)).filter(Boolean), q = out.asg.get(out.table.totalCurva); if (q && cs.length === out.table.curva.length) tests.push({ cs: [...cs, q], ok: (v) => v.slice(0, -1).reduce((a, b) => a + b, 0) === v[v.length - 1], soft: true, cero: cs }); }
    // 어느 셈이 안 맞는지 열 이름으로 말해 준다
    const cuenta = (t) => { const n = t.cs.map((c) => cols.find((k) => k.c === c)?.name || ""), z = n.pop(); return !t.op && t.cs.length === 4 && t.cs === inv ? `${n[0]} + ${n[1]} - ${n[2]} = ${z}` : t.op ? n.join(t.op === "*" ? " × " : " + ") + " = " + z : t.soft ? (n.length > 3 ? `${n[0]} + … + ${n[n.length - 1]}` : n.join(" + ")) + " = " + z : ""; };
    out.checked = 0; out.failed = 0;
    // 한 칸만 못 읽었으면 나머지 두 칸으로 셈한 값을 제안한다. 넣을지는 사람이 정한다
    for (const q of rels) if (q.op === "*") for (const r of out.rows) {
      const cs = [q.a, q.b, q.c], v = cs.map((c) => N(r, c)), k = v.indexOf(null); if (k < 0 || v.lastIndexOf(null) !== k || !r[cs[k]]?.flags) continue;
      const x = k === 2 ? v[0] * v[1] : v[2] / v[1 - k], w = +x.toFixed(2); if (!isFinite(w) || (k < 2 && !near(w * v[1 - k], v[2])) || r[cs[k]].none) continue;
      r[cs[k]].hint = fmt(w); r[cs[k]].mhint = true;
    }
    for (const t of tests) {
      const L = out.rows.map((r) => ({ r, v: t.cs.map((c) => N(r, c) ?? (t.cero && t.cero.includes(c) ? 0 : null)) })).filter((x) => x.v.every((v) => v !== null)); if (t.soft && L.filter((x) => t.ok(x.v)).length < L.length * .5) continue;
      for (const { r, v } of L) {
        if (t.ok(v)) { out.checked++; t.cs.forEach((c) => { r[c].ok = true; if (t.cero && t.cero.includes(c) && !r[c].text) r[c].flags = r[c].flags.filter((f) => f !== "empty"); }); continue; }
        out.failed++; let found = null;
        t.cs.forEach((c, i) => { for (const alt of alts(r[c], cols.find((k) => k.c === c))) { const w = v.slice(); w[i] = alt; if (t.ok(w)) { found = found ? "many" : { c, alt }; } } });
        t.cs.forEach((c) => { r[c].flags.push("math"); r[c].cuenta = cuenta(t); }); if (found && found !== "many") { r[found.c].hint = fmt(found.alt); r[found.c].mhint = true; }
      }
    }
    // 합계 줄과 비교
    // 은행 내역: 앞줄 잔액 + 입금 - 출금 = 이 줄 잔액
    const D = g("debit"), K = g("credit"), F = g("final"); if (F && (D || K) && out.rows.length > 2) {
      const dif = out.rows.map((r, i) => { if (!i) return null; const a = N(out.rows[i - 1], F), b = N(r, F), d = (D && N(r, D)) || 0, k = (K && N(r, K)) || 0; return a === null || b === null || !(d || k) ? null : near(a + k - d, b); });
      if (dif.filter((x) => x === true).length >= (out.rows.length - 1) * .5) dif.forEach((x, i) => { if (x === null) return; const r = out.rows[i], cs = [D, K, F].filter((c) => c && r[c].text); if (x) { out.checked++; cs.forEach((c) => (r[c].ok = true)); out.rows[i - 1][F].ok = true; } else { out.failed++; cs.forEach((c) => r[c].flags && !r[c].flags.includes("math") && r[c].flags.push("math")); } });
    }
    out.sums = []; const impreso = (s) => (out.free || []).some((x) => /\d[.,]\d\d(?!\d)/.test(x) && (x.match(/\d[\d.,]*/g) || []).some((y) => Math.abs((readNumber(y, null)?.v ?? NaN) - s) < .0051));
    for (const t of out.totals) { if (t.c === null || out.rows.some((r) => /%\s*$/.test(r[t.c]?.text || "") || /%\s*$/.test(r[t.c]?.raw || ""))) continue; const v = out.rows.map((r) => N(r, t.c)); if (v.some((x) => x === null)) { out.sums.push({ c: t.c, doc: t.v, sum: null, ok: false }); continue; } const s = v.reduce((a, b) => a + b, 0), cabe = .011 + out.rows.length * .005, viene = !(Math.abs(s - t.v) <= cabe) && (out.viene || []).some((x) => Math.abs(s + x - t.v) <= cabe), ok0 = Math.abs(s - t.v) <= cabe || viene, /* 앞 장에서 넘어온 합계까지 더해 맞으면 이 장의 합도 맞다 */ ok = ok0 || impreso(s); /* 세금이나 할인 전의 소계와 같으면 맞은 것이다 */ out.sums.push({ c: t.c, sub: ok && !viene && out.gran && Math.abs(s - out.gran) > .051 && !out.totals.some((x) => x.c !== t.c && Math.abs(x.v - out.gran) < .051) && concept(cols.find((k) => k.c === t.c)?.name) === "amount" ? out.gran : undefined, doc: ok0 && !viene ? t.v : ok ? +s.toFixed(2) : t.v, sum: +s.toFixed(4), ok }); if (ok) out.rows.forEach((r) => (r[t.c].ok = true)); }
    if (out.viene) out.gran = undefined;
    // "Total cheques"와 맞으면, 현금까지 더한 "Total depósito"와 다르다고 다시 겁주지 않는다
    out.sums = out.sums.filter((x) => x.ok || !out.sums.some((y) => y.c === x.c && y.ok));
    // 합계가 적힌 서류인데 금액의 합이 어디에도 없으면, 빠진 줄이 있을 수 있다고 알린다
    const amt = cols.find((c) => concept(c.name) === "amount"); if (amt && !out.sums.length && out.table && (out.free || []).some((x) => TOTAL.test(x) || FIN.test(x))) {
      const v = out.rows.map((r) => N(r, amt.c)).filter((x) => x !== null), s = +v.reduce((a, b) => a + b, 0).toFixed(2), hay = (out.free || []).some((x) => (x.match(/\d[\d.,]*/g) || []).some((y) => Math.abs((readNumber(y, null)?.v ?? NaN) - s) < .051));
      if (v.length > 1 && v.length === out.rows.length && hay) out.sums.push({ c: amt.c, doc: s, sum: s, ok: true, sub: out.gran && Math.abs(s - out.gran) > .051 ? out.gran : undefined }); else if (v.length && !hay && !(out.table.totals || []).some((t) => Math.abs(t.v - s) < .051)) out.sums.push({ c: amt.c, doc: null, sum: s, ok: false });
    }
    // 검산이 맞은 칸은 글자가 흐려도 믿을 수 있다
    for (const r of out.rows) for (const c of cols) { const x = r[c.c]; if (!x.flags) continue; if (x.ok && !x.flags.includes("math")) x.flags = x.flags.filter((f) => f !== "low" && f !== "sep"); if (c.type === "number" && c.max !== undefined && x.num !== undefined && !x.ok) { const n = N(r, c.c); if (n !== null && (n > c.max * 20 || (n > 0 && c.min > 0 && n < c.min / 20))) x.flags.push("unusual"); } }
    // 하루에 24시간이 넘는 근무나 잔업은 잘못 적힌 것이다("2.5"를 25로)
    for (const c of cols) if (/^(hours|extra)$/.test(concept(c.name) || "")) { const v = out.rows.map((r) => N(r, c.c)); if (v.filter((x) => x !== null && x <= 24).length >= v.length * .6) out.rows.forEach((r, i) => { if (v[i] > 24 && r[c.c].flags && !r[c.c].flags.includes("unusual")) r[c.c].flags.push("unusual"); }); }
    return out;
  }
  function alts(x, col) { // 두 번째로 가능성 있던 글자로 바꿔 본 숫자들
    const out = new Set(), s = (x.chars || []).map((c) => c.ch); if (!s.length) return [];
    x.chars.forEach((c, i) => { if (c.alt && c.ap > .001 && /[\d.,]/.test(c.alt)) { const t = s.slice(); t[i] = c.alt; const n = readNumber(t.join(""), col); if (n) out.add(n.v); } if (/[.,]/.test(c.ch)) { const t = s.slice(); t.splice(i, 1); const n = readNumber(t.join(""), col); if (n) out.add(n.v); } });
    const n = readNumber(s.join(""), col); if (n) { const d = s.join("").replace(/[^\d]/g, ""); if (!/[.,]\d{1,2}$/.test(s.join("")) && d.length > 2) out.add(+d / 100); if (/^\d+0$/.test(s.join("")) && d.length < 4) out.add(+d / 10); out.delete(n.v); }
    return [...out];
  }

  // 사용자가 고친 것을 배운다(글자 열과 제목 연결만. 숫자는 절대 외우지 않는다)
  function learn(mem, desc, before, after, links, dateOrder) {
    const m = JSON.parse(JSON.stringify(mem || {})); m.aliases = m.aliases || {}; m.fixes = m.fixes || {}; delete m.quietos;
    for (const { label, col } of links || []) if (tight(label) && links.filter((x) => tight(x.label) === tight(label)).length === 1) m.aliases[tight(label)] = col ? desc.columns.find((c) => c.c === col).name : null;
    before.forEach((r, i) => { for (const c of desc.columns) { const a = r[c.c], b = after[i]?.[c.c]; if (!a || b === undefined || c.type === "number" || c.type === "date" || c.uniq || !a.raw || b === a.text || !String(b).trim()) continue; const key = tight(a.raw); if (key.length < 3 || /^\d+$/.test(key)) continue; const f = (m.fixes[c.name] = m.fixes[c.name] || {}); f[key] = String(b); const ks = Object.keys(f); if (ks.length > 300) delete f[ks[0]]; } });
    if (dateOrder) m.dateOrder = dateOrder;
    return m;
  }
  const rows0 = (cajas) => { cajas = cajas.flatMap((b) => b.text.replace(/(\d)\s(?=\p{Lu}\p{L}+(?:\s(?:\p{Ll}{2,}|Date|Name|Number|No|To)){0,2}\s?[:：])/gu, "$1\n").split("\n").map((text) => ({ text }))); return cajas.some((b) => ENTREGA.test(b.text) && /(?:date|fecha|일|\bship|embarque|entrega)\D{0,12}\d/i.test(b.text) && findDate(b.text)) && cajas.some((b) => !ENTREGA.test(b.text) && /date|fecha|일자|날짜/i.test(b.text) && findDate(b.text)); };
  // 새 엑셀: 서류의 제목으로 열을 만든다
  // 값이 없는 줄에 "-"만 그은 숫자 열도 숫자 열이다. 글자 열로 두면 엑셀에서 더해지지 않는다
  const GUION = /^\s*[-–—、_.,·]\s*$/, soloRayas = (T) => { const L = T.filter((x) => String(x).trim()), v = L.filter((x) => !GUION.test(x)); return v.length > 1 && v.length < L.length && v.every((x) => /\d[.,]\d\d\b/.test(x) && readNumber(x, null)); };
  function nuevo(cajas, sinNombre, mem0) {
    const cuadro = mem0 && mem0.cuadro ? { cuadro: true } : {}, m = map(cajas, { columns: [], relations: [] }, cuadro), tab = m.table || (m.ficha && { cols: m.ficha.map((x) => ({ label: x.nombre.text, num: /^\s*(?:Q|\$|₩)\s*\d|^\d[\d,]*\.\d\d$/.test(x.valor.text) ? 1 : 0, dig: /^\D{0,4}\d[\d.,]*\D{0,3}$/.test(x.valor.text) ? 1 : 0 })) }); if (!tab) return { columns: [], relations: [], keys: [] };
    const txt = cajas.map((b) => b.text).join(" "), L = /[가-힣]{2}/.test(txt) ? "ko" : /\b(invoice|date|quantity|description)\b/i.test(txt) && !/\b(fecha|cantidad|factura)\b/i.test(txt) ? "en" : "es";
    // 재고, 출석, 급여, 신청서처럼 우리 쪽에서 만든 명단의 머리글은 거래처가 아니라 회사 이름이다
    const propia = !tab.cols.some((c) => concept(c.label) === "price" && !/costo|cost/i.test(c.label)) && cajas.some((b) => b.text.length < 60 && /^\W*(?:inventario|(?:reporte|listado|control) de (?:existencias?|inventario|asistencia|personal|horas|bultos|producci[oó]n|empaque|insumos)|producci[oó]n diaria|avance |relaci[oó]n de cajas|planilla|n[oó]mina|lista(?:do)? de|asistencia|(?:formulario de )?solicitud|requisici[oó]n|k[aá]rdex|tarjeta k[aá]rdex|corte de caja|caja del d[ií]a|inventory|payroll|attendance|재고|급여|출석)/i.test(b.text));
    const extra = { es: ["Fecha", "No. documento", propia ? "Empresa" : "Proveedor", "Orden", "Línea"], en: ["Date", "Document No.", propia ? "Company" : "Supplier", "PO No.", "Line"], ko: ["날짜", "번호", propia ? "회사" : "거래처", "오더번호", "라인"] }[L];
    const heads = tab.cols.map((c, i) => ({ name: c.iva ? "IVA" : (arregla(c.label).replace(/\s+/g, " ").replace(/[\s:：]+$/, "").trim() + (m.grupos && m.grupos[i] ? " " + m.grupos[i] : "")).trim() || sinNombre + " " + (i + 1), type: (concept(c.label) === "date" && !((c.sample || []).length > 1 && c.sample.every((x) => /^\s*(?:\d{1,2}|(?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom|mon|tue|wed|thu|fri|sat|sun)\p{L}*\.?|[월화수목금토일]요일)\s*$/iu.test(x))) && !((c.sample || []).length > 1 && c.sample.every((x) => /^\s*\d[\d,]*(?:\.\d+)?\s*$/.test(x)) && c.sample.some((x) => readNumber(x, null)?.v > 31)) && !((c.sample || []).length > 1 && c.sample.every((x) => /^\p{L}{3,}\s+\d{1,2}(?:\s|$)/u.test(x.trim()) && !findDate(x, "dmy") && !MES[norm(x).slice(0, 3)]))) || c.fecha ? "date" : /\b(?:dpi|cui|tel(?:efono)?s?|cel(?:ular)?|cuenta|placa)\b/.test(norm(c.label)) || (c.sample || []).some((x) => /^\d[\d\s-]{10,}$/.test(x.trim())) ? "text" : c.iva || (c.num >= .7 || c.rayas || ((c.dig ?? 1) >= .3 && /^(debit|credit|amount|price|tax)$/.test(concept(c.label) || ""))) && !/^(code|po|docno|size|nit|style)$/.test(concept(c.label) || "") ? "number" : c.n === 0 && !concept(c.label) ? "auto" : "text", pct: (c.sample || []).length > 0 && c.sample.every((x) => /\d\s*%\s*$/.test(x)), ti: i, lab: c.label })), usados = new Set(heads.map((h) => concept(h.name)));
    if (!heads.some((h) => h.type === "number" && /^(?:amount|price|debit|credit)$/.test(concept(h.name) || ""))) { const v = map(cajas, { columns: [{ c: 1, name: "Total", type: "number" }], relations: [] }, cuadro).rows[0]?.[1]; if (v && v.text && v.flags.includes("guess")) heads.push({ name: { es: "Total", en: "Total", ko: "금액" }[L], type: "number", k: "amount" }); }
    const fijos = [["date", "date"], ["docno", "text"], ["party", "text"], ["po", "text"], ["line", "text"]].map(([k, type], i) => ({ name: extra[i], type, k })).filter((x) => !usados.has(x.k) && (x.k !== "line" || /(?:l[ií]nea|\bline|라인)\s*(?:no\.?)?\s*[:：]/i.test(txt)));
    if (/\bnit\s*(?:del?\s*)?emisor/i.test(txt)) for (const n of ["NIT", "Serie"]) fijos.splice(3 + (n === "Serie"), 0, { name: n, type: "text", k: n });
    const sale = rows0(cajas); if (sale) fijos.splice(1, 0, { name: (/\bdue date\b|\bvencimiento\b|만기/i.test(txt) && !/\bship ?(?:date|ped)|\bembarque|\bentrega|\bdelivery|납기|선적/i.test(txt) ? { es: "Vencimiento", en: "Due date", ko: "만기일" } : { es: "Fecha de entrega", en: "Ship date", ko: "납기일" })[L], type: "date", k: "ship" });
    const nombres = new Set(), todo = fijos.concat(heads).map((x) => { let n = x.name, i = 2; while (nombres.has(n.toLowerCase())) n = x.name + " " + i++; nombres.add(n.toLowerCase()); return { ...x, name: n }; });
    const arma = (a) => ({ sheet: "Datos", headerRow: 1, columns: a.map((x, i) => ({ c: i + 1, name: x.name, type: x.type, ...(x.pct ? { pct: true } : {}), ti: x.ti, lab: x.lab })), relations: [], keys: [], count: 0, nuevo: true });
    const p = map(cajas, arma(todo), cuadro); const quedan = todo.filter((x, i) => !x.k || p.rows.some((r) => r[i + 1] && !r[i + 1].none && !(x.k === "party" && m.ficha && m.ficha.some((f) => tight(f.valor.text) === tight(r[i + 1].text)))));
    // 날짜 없이 "Semana: 09/11/2026 - 14/11/2026"만 적힌 급여표: 주를 넣지 않으면 두 주가 한 엑셀에서 섞인다
    const pe = quedan.some((x) => x.type === "date") ? null : periodo(cajas); if (pe && !quedan.some((x) => tight(x.name) === tight(pe.nombre))) quedan.unshift({ name: pe.nombre, type: "text" });
    return arma(quedan);
  }

  const periodo = (cajas) => { for (const b of cajas) { const m = RANGO.exec(b.text); if (m && /\d[/.-]\d/.test(m[2])) return { nombre: m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), texto: m[2], inicio: /^\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?/.exec(m[2])[0] }; } return null; };
  // 표 위에 "이름: 값"으로 적혀 있지만 아직 열이 없는 것. 새 엑셀에 넣을지 사람이 고른다
  function rotulos(cajas, desc) {
    const m = map(cajas, desc, {}), L = [];
    // 줄의 합과 같은 금액은 이미 엑셀에 있는 셈이다. 다른 소계, 세금, 할인만 알려 준다
    if (m.pie) { const am = desc.columns.find((c) => concept(c.name) === "amount"), s = am ? m.rows.reduce((a, r) => a + (XL.parseNumber(r[am.c]?.text || "")?.v || 0), 0) : null, P = m.pie.filter((x) => x.v > 0 && (s === null || Math.abs(x.v - s) > .051) && !(/^\W*total/i.test(x.nombre) && !m.sums.some((y) => y.sub)) && !desc.columns.some((c) => tight(c.name) === tight(x.nombre))); if (am && P.length < 5) for (const x of P) L.push(x.nombre); }
    const dn = desc.columns.find((c) => concept(c.name) === "docno"); for (const x of m.free || []) { const se = /^serie\s*[:：]?\s*([\w-]{1,12})$/i.exec(x); if (se && !desc.columns.some((c) => tight(c.name) === "serie") && !(dn && tight(m.rows[0]?.[dn.c]?.text || "").includes(tight(se[1])))) { L.push("Serie"); continue; } const g = /^(\p{L}[^\d:：]{2,25}?)\s*[:：]\s*(\S.*)$/u.exec(x) || (/\b(?:cliente|cuenta|account|customer)\b/i.test(x) && NUMERADO.exec(x)); if (!g || g[2].length > 60 || TOTAL.test(x) || FIN.test(x) || /^(?:tels?\b|tel[eé]f|cel\b|celular|dir\b|direc|address|phone|fax|e-?mail|correo|web|www|http|hora|time)/i.test(g[1]) || /^(?:amount|tax|qty|price)$/.test(concept(g[1]) || "")) continue; if (desc.columns.some((c) => (labelScore(g[1], c, {}) >= .7 && m.rows.some((r) => r[c.c]?.shared)) || m.rows.some((r) => r[c.c]?.shared && tight(r[c.c].text || "") === tight(g[2])))) continue; if (!L.some((y) => tight(y) === tight(g[1]))) L.push(g[1].trim()); }
    for (const x of m.free || []) { const g = RANGO.exec(x), li = LINEA.exec(x); if (g && !L.some((y) => tight(y) === tight(g[1])) && !desc.columns.some((c) => tight(c.name) === tight(g[1]))) L.push(g[1][0].toUpperCase() + g[1].slice(1).toLowerCase()); if (li && !desc.columns.some((c) => concept(c.name) === "line") && !L.some((y) => concept(y) === "line")) L.push("Línea"); }
    for (const x of m.pares || []) if (!/^(?:tel|direc|hora|address|phone)/i.test(x.nombre) && !desc.columns.some((c) => labelScore(x.nombre, c, {}) >= .7 || m.rows.some((r) => r[c.c]?.shared && tight(r[c.c].text || "") === tight(x.valor))) && !L.some((y) => tight(y) === tight(x.nombre))) L.push(x.nombre.trim());
    // 상호의 NIT와 손님의 NIT가 함께 있으면 어느 쪽인지 이름에 적는다
    const nit = L.findIndex((x) => concept(x) === "nit"); if (nit >= 0) { const N = ["NIT", "NIT del cliente"].filter((name) => map(cajas, { columns: [{ c: 1, name, type: "text" }], relations: [] }, {}).rows[0]?.[1]?.text); if (N.length) L.splice(nit, 1, ...N); }
    return L.slice(0, 8);
  }

  // 종이가 끝에 청구하는 금액과, 표 밖에 따로 적힌 할인, 보증금, 운임. 엑셀에 들어갈 줄의 합과 견주는 데 쓴다
  const PAGA = /\btotal\b|\btotale\b|\b(?:amount|balance) due\b|\bplease pay\b|\bpagar al\b|\ba\s?(?:pagar|cobrar|depositar)\b|\bse\s?paga\b|\bsale en\b|합\s*계|총\s*액|청구|l[ií]quido|\ba recibir\b/i, NO_PAGA = /sub\s?-?total|descuent|\biva\b|impuesto|l[ií]neas|unidades|piezas|pcs|bultos|yardas|cajas|horas|libras|kilos|ahorr|puntos|visitas|recibos|소\s*계/i;
  const CARGO = /garant[ií]a \(|sales tax|\blabor\b|mano de obra|descuento|rebaja|dep[oó]sito|envase|env[ií]o\b|flete|trasporto|descarga|acarreo|transporte|propina|recargo|bonificaci|\biva\b|anticipo|adelanto|retenci|redondeo|discount|shipping|freight|handling|delivery|deposit|\btip\b|surcharge|할인|배송|운임|보증금/i, RESTA = /descuento|rebaja|bonificaci|anticipo|adelanto|retenci|discount|할인/i;
  function cobro(cajas) {
    if (!cajas.length) return null; const { B, hh } = straighten(cajas.map(unstick)), R = toRows(B, hh), L = [];
    for (const r of R) r.cells.forEach((c, i) => { const m = /^(.*?)\s*[:：]?\s*((?:Q|GTQ|US\$|USD|\$|₩|W|€|EUR)?\s*-?\(?-?\d[\d.,]*\)?)\s*(?:GTQ|USD|원)?$/i.exec(c.text.trim().replace(/(^|[\sQ])[Ss](?=,\d{3}[.,]\d\d$)/, "$15")); if (!m || !/[.,]\d\d\)?$|\d,\d{3}\)?$/.test(m[2]) || /%$/.test(m[1]) && !CARGO.test(m[1])) return; let n = m[1].trim(); if (!/\p{L}{2}/u.test(n)) { if (/\d/.test(n)) return; const arr = R[R.indexOf(r) - 1]?.cells.find((o) => Math.min(o.R, c.R) - Math.max(o.L, c.L) > 0 && PAGA.test(o.text) && !NO_PAGA.test(o.text) && !/\d/.test(o.text)), a = arr || r.cells[i - 1]; if (!a || /^\W*[\d.,]+\W*$/.test(a.text) || !arr && i > 2) return; n = a.text.trim(); } const s = m[2].replace(/\s/g, ""), v = readNumber(s.replace(/^[A-Z$₩]+/i, "").replace(/[()]/g, ""), null)?.v; if (v === undefined || v === null) return; L.push({ n: n.replace(/[\s:：]+$/, ""), v: /^\D*\(|-/.test(s) ? -Math.abs(v) : v, y: r.Y, q: c.b.q, p: c.b.conf }); });
    const T = L.filter((x) => PAGA.test(x.n) && !NO_PAGA.test(x.n) && x.v > 0), fin = T.filter((x) => /pagar|cobrar|recibir|l[ií]quido|paga\b|\bdue\b|gran|total(?:\s+(?:due|general|gtq))|총\s*합/i.test(x.n)).pop() || T.pop(); if (!fin) return null;
    return { t: fin.v, n: fin.n, q: fin.q, p: fin.p, cargos: L.filter((x) => x !== fin && x.v && CARGO.test(x.n) && !/\btotal\b/i.test(x.n) && (x.y <= fin.y + 1.8 * hh || fin.y < (R[0].Y + R[R.length - 1].Y) / 2) && !/inclu/i.test(x.n)).map((x) => ({ n: x.n, v: RESTA.test(x.n) ? -Math.abs(x.v) : x.v })) };
  }

  const api = { plantilla, continua, cobro, periodo, map, nuevo, rotulos, check, learn, findDate, readNumber, concept, labelScore, sim, tight, norm, straighten, toRows };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.TABLA = api;
})(typeof self !== "undefined" ? self : globalThis);
