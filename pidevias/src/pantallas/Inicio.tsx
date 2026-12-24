import { Pressable, ScrollView, View } from 'react-native';
import type { Bloque } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { bloquesDe, cuantasSabe, itemsDe, LARGO, nivel, porRepasar, rachaViva, REPARTO, REPASOS } from '../motor.ts';
import { diasPara, vueltasPorDia } from '../plan.ts';
import { C } from '../tema.ts';
import { nomLic, nomTema, tx } from '../textos.ts';
import { Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Celdas, Marcador, TINTE } from '../ui/Marcador.tsx';
export type Ir = 'examen' | 'lista' | 'senales' | 'guantera' | 'ajustes' | 'dia';
/** Todo lo que hay que memorizar, en una sola pantalla: cuántas van, cuántas faltan y de qué tema. */
export function Inicio({ e, w, arriba, prende, hoy, memorizar, verTema, ir }: { e: Estado; w: number; arriba: number; prende: boolean; hoy: number; memorizar: () => void; verTema: (t: Bloque) => void; ir: (a: Ir) => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), d = diasPara(e.examen, hoy), v = vueltasPorDia(e, hoy), racha = rachaViva(e.racha, hoy);
  const empezo = Object.keys(e.mem).length > 0, repaso = Math.min(REPASOS, porRepasar(e.mem, e.lic, hoy)), nuevas = Math.min(LARGO - repaso, itemsDe(e.lic).filter((x) => !e.mem[x.id]).length), quedan = itemsDe(e.lic).filter((x) => nivel(e.mem, x.id, hoy) !== 'sabida').length;
  return (
    <View style={{ flex: 1, backgroundColor: C.verde }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, backgroundColor: '#fff' }} bounces={false}>
        <View style={{ backgroundColor: C.verde, paddingTop: arriba, paddingBottom: 18 }}>
          <Marcador m={e.mem} lic={e.lic} hoy={hoy} idioma={i} w={w} prende={prende} cabeza={<View style={{ flexDirection: 'row', alignItems: 'center' }}><Tx t={16} p="m" c="#fff" style={{ flex: 1, paddingRight: 8 }} numberOfLines={1}>{nomLic(i, e.lic)}</Tx><Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={() => ir('ajustes')} style={{ width: 44, height: 44, marginRight: -9, marginTop: -5, alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={25} c="#fff" /></Pressable></View>} />
          <View style={{ paddingHorizontal: 8, marginTop: 4 }}><Boton grande tono="claro" id="arrancar" t={quedan ? t(empezo ? 'memorizarMas' : 'empezarPrimeras', { n: LARGO }) : t('repasarHoy', { n: LARGO })} sub={empezo && repaso && nuevas ? t('conRepaso', { r: repaso, n: nuevas }) : t('tresMin')} icono="arrow-right" alTocar={memorizar} /></View>
        </View>
        <View style={{ paddingHorizontal: 20, paddingBottom: 26 }}>
          <Pressable testID="ir-dia" accessibilityRole="button" onPress={() => ir('dia')} style={{ minHeight: 52, justifyContent: 'center', paddingTop: 12, paddingBottom: 6 }}><Tx t={15} p="m" c={C.verde} centro>{d === null || d < 0 ? `${racha > 1 ? `${t('diasSeg', { n: racha })}. ` : ''}${t('fecha')}` : d === 0 ? t('examenHoy') : `${t('examenEn', { n: d })}. ${v > 1 ? t('plan', { n: t('vueltas', { n: v }) }) : t('planSolo')}`}</Tx></Pressable>
          <Tx t={21} p="g" style={{ marginTop: 10 }}>{t('temasT')}</Tx>
          <Tx t={15} c={C.gris} style={{ marginTop: 2 }}>{t('temasSub')}</Tx>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 9, marginBottom: 4 }}>{(['sabida', 'casi', 'nueva'] as const).map((x) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 13, height: 11, borderRadius: 2.5, backgroundColor: TINTE[x] }} /><Tx t={14} c={C.gris}>{t(`ley_${x}`)}</Tx></View>)}</View>
          {bloquesDe(e.lic).map((b) => (
            <Pressable key={b} testID={`tema-${b}`} accessibilityRole="button" onPress={() => verTema(b)} style={({ pressed }) => ({ paddingTop: 13, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: C.linea, opacity: pressed ? 0.55 : 1 })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9 }}><Tx t={17} p="m" style={{ flexShrink: 1 }}>{nomTema(i, b)}</Tx><Tx t={14.5} c={C.gris} style={{ flex: 1 }}>{`${cuantasSabe(e.mem, e.lic, hoy, b)}/${itemsDe(e.lic, b).length}`}</Tx><Tx t={15} p="g" c={C.verde}>{t('salen', { n: REPARTO[e.lic][b]! })}</Tx><Icono n="chevron-right" s={18} c="#94A09A" /></View>
              <Celdas m={e.mem} lic={e.lic} hoy={hoy} t={b} w={w - 40} />
            </Pressable>
          ))}
          <View style={{ marginTop: 14 }}>
            <Fila id="ir-examen" icono="clipboard-check" t={t('examen')} sub={e.notas.length ? `${t('tuNota')}: ${e.notas.at(-1)!.n}` : t('examenSub')} alTocar={() => ir('examen')} />
            <Fila id="ir-lista" icono="list-check" t={t('listaT')} sub={t('listaSub')} alTocar={() => ir('lista')} />
            <Fila id="ir-guantera" icono="receipt" t={t('guantera')} sub={`${t('multas').replace(/[¿?]/g, '')}, ${t('miLic').toLowerCase()}, ${t('choque').split(',')[0].replace('¿', '').toLowerCase()}`} alTocar={() => ir('guantera')} ultima />
          </View>
          <Tx t={16} p="m" style={{ marginTop: 20 }}>{t('comoSale')}</Tx><Tx t={14.5} c={C.gris} style={{ marginTop: 4 }}>{`${t('comoSaleR')} ${t('noOficial')}`}</Tx>
        </View>
      </ScrollView>
    </View>
  );
}
