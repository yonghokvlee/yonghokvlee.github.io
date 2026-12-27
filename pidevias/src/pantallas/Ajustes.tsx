import { useState } from 'react';
import { Linking, ScrollView, Switch, View } from 'react-native';
import { HAY_AVISOS, pedirAvisos } from '../avisos';
import type { Idioma, Licencia } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { C } from '../tema.ts';
import { FUENTES, LEY_WEB, tx } from '../textos.ts';
import { Barra, Boton, Elige, Fila, Tx } from '../ui/Base.tsx';
import { EligeHora, Muestra } from './Invita.tsx';
export function Ajustes({ e, hoy, cambiar, alSalir, verPrivacidad, verLicencias, verPortada, verFuentes }: { e: Estado; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; verPrivacidad: () => void; verLicencias: () => void; verPortada: () => void; verFuentes: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1]) => tx(i, k), [negado, setNegado] = useState(false);
  const Llave = ({ v, alCambiar, id }: { v: boolean; alCambiar: (v: boolean) => void; id: string }) => <Switch testID={id} value={v} onValueChange={alCambiar} trackColor={{ true: C.verde, false: '#C2CBC5' }} thumbColor="#fff" {...({ activeThumbColor: '#fff' } as object)} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('ajustes')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Tx t={17} p="m" style={{ marginTop: 4, marginBottom: 9 }}>{t('idioma')}</Tx><Elige<Idioma> id="idioma" v={i} ops={[['es', 'Español'], ['en', 'English'], ['ko', '한국어']]} alElegir={(idioma) => cambiar((x) => ({ ...x, idioma, /* cada idioma reparte la lectura en otras tarjetas */ lee: x.idioma === idioma ? x.lee : {} }))} />
        <Tx t={14.5} c={C.gris} style={{ marginTop: 7 }}>{t('traduc')}</Tx>
        <Tx t={17} p="m" style={{ marginTop: 22, marginBottom: 9 }}>{t('licencia')}</Tx><Elige<Licencia> id="lic" v={e.lic} ops={[['C', t('licC')], ['M', t('licM')], ['B', t('licB')], ['A', t('licA')]]} alElegir={(lic) => cambiar((x) => ({ ...x, lic, eligioLic: true }))} />{Object.keys(e.mem).length > 0 && <Tx t={14.5} c={C.gris} style={{ marginTop: 8 }}>{t('cadaLic')}</Tx>}
        <View style={{ marginTop: 14 }}><Fila t={t('sonido')} der={<Llave id="sonido" v={e.sonido} alCambiar={(sonido) => cambiar((x) => ({ ...x, sonido }))} />} />
          {/* En la vista web no hay avisos: la fila no sale, para que nadie la toque sin que pase nada. */}
          {HAY_AVISOS && <Fila t={t('avisos')} sub={t(negado ? 'avisosNo' : 'avisosSub')} ultima={e.avisos} der={<Llave id="avisos" v={e.avisos} alCambiar={async (v) => { const si = v && (await pedirAvisos()); setNegado(v && !si); cambiar((x) => ({ ...x, avisos: si, pidio: true })); }} />} />}
          {HAY_AVISOS && e.avisos && <View style={{ borderBottomWidth: 1, borderBottomColor: C.linea, paddingBottom: 16, gap: 10 }}><EligeHora e={e} cambiar={cambiar} /><Tx t={14.5} c={C.gris}>{t('avisoAsi')}</Tx><Muestra e={e} hoy={hoy} /></View>}
          <Fila id="ver-portada" t={t('verPortada')} alTocar={verPortada} />
          <Fila id="ir-privacidad" t={t('privacidad')} sub={t('privacidadSub')} alTocar={verPrivacidad} />
          <Fila id="ver-fuentes" t={t('fuentes')} alTocar={verFuentes} />
          <Fila id="ir-licencias" t={t('licencias')} alTocar={verLicencias} ultima /></View>
      </ScrollView></View>
  );
}
/** De dónde salen las preguntas y qué no es esta app. */
export const Fuentes = ({ i, alSalir }: { i: Idioma; alSalir: () => void }) => (
  <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={tx(i, 'fuentes')} alSalir={alSalir} />
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
      <Tx t={18} p="g" style={{ marginBottom: 5 }}>{tx(i, 'comoSale')}</Tx><Tx t={15.5} style={{ marginBottom: 18 }}>{tx(i, 'comoSaleR')}</Tx>
      {FUENTES[i].map((p) => <Tx key={p} t={15} c={C.gris} style={{ marginBottom: 11 }}>{p}</Tx>)}
      <Boton id="ver-ley" t={tx(i, 'verLey')} icono="arrow-right" alTocar={() => { Linking.openURL(LEY_WEB).catch(() => {}); }} />
    </ScrollView></View>
);
