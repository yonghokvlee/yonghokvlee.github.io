// Pasa los textos de "vos" a "tú" para los países donde no se vosea.
const D = {};
const par = s => s.trim().split(/\s+/).forEach(x => { const [a, b] = x.split('='); D[a] = b.replace(/_/g, ' '); });
// Verbos que solo pierden la tilde o cambian la terminación: -ás > -as, -és > -es, -ís > -es
const regular = 'adornás ahorrás andás anotás arreglás avisás ayudás bailás brillás buscás celebrás coleccionás comparás confiás consultás convocás cuidás descansás disfrutás echás empujás enamorás enfriás enojás equivocás escuchás explicás faltás ganás guardás guiás gustás invitás jalás juntás juzgás lavás levantás llegás llevás marcás mirás necesitás observás olvidás opinás ordenás peleás planeás planificás platicás pulís quedás reservás respetás respirás saludás señalás soltás soportás tomás usás regalás desatorás hablés sentés creés aprendés escogés leés corrés cosés vivís subís decidís escribís abrís cumplís repartís existís preocupés escuchés llegués aparecés desaparecés perdonás viajás terminás entrás desayunás lanzás encargás coqueteás silbás hablás escapás golpeás botás bajás sacás caminás cenás debés podás premiás prestás suspirás cantás quejás barrés adelantás sobrevivís discutís trabajás botés descansés reclamés reaccionás cambiás tratás gastás odiás fijás jugás tecleás borrás volteás comprás recomendás apagás cargás quitás prendés aventás explotás aguantás quedés acercás tapás lográs apurás enseñás asustés enterás interrogués durás preparás agarrás mezclás cocinás calmás calculás revisás preocupás parás caés detengás cabés ofrecés sigás busqués asomás recibís compartís armás escondás amarrás animás pensés llamás mandés regresás tengás tratés preguntés tardás enderezás recogés enfermás amanecés llevés metés aclarás pasás ocupás notás notés mejorés mencionás interesás aceptás ilusionás decepcionás acompañás alejás fingís cedés callás bañás lastimás prometés';
for (const v of regular.split(' ')) D[v] = v.replace(/ás$/, 'as').replace(/és$/, 'es').replace(/ís$/, 'es');
par(`reís=ríes respirá=respira esperás=esperas contestás=contestas preguntás=preguntas demostrás=demuestras querás=quieras avisá=avisa comés=comes arrepentís=arrepientes pagás=pagas metás=metas perseguís=persigues llorás=lloras negás=niegas seás=seas digás=digas sonreís=sonríes firmá=firma practicá=practica guardá=guarda venís=vienes contestá=contesta mandás=mandas acertás=aciertas envolvés=envuelves
 usala=úsala dejame=déjame contestame=contéstame apuntás=apuntas sos=eres tenés=tienes querés=quieres podés=puedes decís=dices hacés=haces sabés=sabes volvés=vuelves dormís=duermes sentís=sientes preferís=prefieres elegís=eliges seguís=sigues pedís=pides
 consentís=consientes convertís=conviertes mentís=mientes repetís=repites traés=traes traducís=traduces dirigís=diriges conocés=conoces contás=cuentas contés=cuentes acordás=acuerdas acostás=acuestas despertás=despiertas
 encontrás=encuentras encendés=enciendes defendés=defiendes movés=mueves recordás=recuerdas resolvés=resuelves perdés=pierdes regás=riegas salís=sales soñás=sueñas temblás=tiemblas arrepintás=arrepientas ponés=pones dejás=dejas pensás=piensas mostrás=muestras
 mirá=mira marcá=marca poné=pon dejá=deja decí=di hacé=haz contá=cuenta tomá=toma soltá=suelta apartá=aparta amarrá=amarra buscá=busca descansá=descansa preguntá=pregunta seguí=sigue escogé=escoge probá=prueba mandá=manda tocá=toca elegí=elige volvé=vuelve
 abrigate=abrígate asomate=asómate avisame=avísame avisale=avísale avisanos=avísanos buscala=búscala calmate=cálmate contale=cuéntale contame=cuéntame contanos=cuéntanos cuidala=cuídala decime=dime disfrutalo=disfrútalo fijate=fíjate levantate=levántate llamala=llámala llevate=llévate mandáselo=mándaselo
 ponete=ponte preguntate=pregúntate preguntáselas=pregúntaselas prestale=préstale quedate=quédate resumímelo=resúmemelo servite=sírvete venite=vente juntalas=júntalas adiviná=adivina sepás=sepas oís=oyes apagá=apaga pasés=pases abrí=abre preguntales=pregúntales sentés=sientes borrala=bórrala mandalo=mándalo cambiala=cámbiala cachame=cáchame entendés=entiendes abrás=abras rezás=rezas superás=superas roncás=roncas empezás=empiezas hacete=hazte atendés=atiendes cerrás=cierras preguntame=pregúntame despedís=despides pasame=pásame salite=salte probás=pruebas comprobalo=compruébalo esperame=espérame
 sentás=sientas olés=hueles devolvés=devuelves huís=huyes detenés=detienes sentate=siéntate preguntale=pregúntale agarrá=agarra esperá=espera empujala=empújala pasá=pasa lavá=lava dejale=déjale ponele=ponle tocale=tócale acordate=acuérdate vení=ven llevale=llévale esperate=espérate quitale=quítale contaselo=cuéntaselo corré=corre hacela=hazla decile=dile seguime=sígueme enseñame=enséñame escribile=escríbele corregís=corriges decidí=decide pensá=piensa confundís=confundes sintás=sientas contentás=contentas desvelás=desvelas tocás=tocas`);
export const formas = new Set(Object.keys(D));
const L = 'a-záéíóúñü', re = new RegExp(`(^|[^${L}])(${Object.keys(D).sort((a, b) => b.length - a.length).join('|')})(?![${L}])`, 'giu');
const may = (o, n) => o[0] === o[0].toUpperCase() ? n[0].toUpperCase() + n.slice(1) : n;
export function aTu(s) {
  // Lo que está entre ⟨ ⟩ se queda igual en los dos tratos.
  const guard = []; s = s.replace(/⟨([^⟩]*)⟩/g, (_, x) => `\u0001${guard.push(x) - 1}\u0002`);
  s = s.replace(re, (_, a, b) => a + may(b, D[b.toLowerCase()]));
  const V = (r, f) => { s = s.replace(new RegExp(`(^|[^${L}])${r}(?![${L}])`, 'giu'), f); };
  V('(con) vos', (_, a, c) => a + may(c, 'contigo')); V('(a|de|para|en|por|sobre|sin) vos', (_, a, c) => `${a}${c} ti`); V('vos', (m, a) => a + may(m.slice(a.length), 'tú'));
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => guard[i]);
}
export const sinGuardas = s => s.replace(/[⟨⟩]/g, '');
// Países donde lo común es el voseo
export const VOSEO = ['GT', 'SV', 'HN', 'NI', 'CR', 'AR', 'UY', 'PY'];
// Fuera de Guatemala, las palabras que solo se entienden aquí cambian por otras que se entienden en toda la región.
const AFUERA = [['el pisto', 'el dinero'], ['Con un quetzal', 'Con una moneda'], ['cuatro quetzales', 'cuatro monedas']];
export const deAfuera = s => AFUERA.reduce((a, [x, y]) => a.replaceAll(x, y), s);
