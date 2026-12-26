import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent / 'scripts'))
import actualizar as a


class Lectura(unittest.TestCase):
    def test_ejecutivo(self):
        t = '''2. COMPARACIÓN PRECIOS PROMEDIO DE ÚLTIMAS SEMANAS
            Producto          14/12/2026   21/12/2026
  Gasolina Superior     Q28.49   Q28.49
  Gasolina Regular      Q25.97   Q25.98
  Combustible Diesel    Q34.43   Q33.00'''
        self.assertEqual(a.leer_ejecutivo(t), {'2026-12-14': [28.49, 25.97, 34.43], '2026-12-21': [28.49, 25.98, 33.0]})

    def test_ejecutivo_incompleto_falla(self):
        with self.assertRaises(AssertionError):
            a.leer_ejecutivo('2. COMPARACIÓN\nProducto 14/12/2026 21/12/2026\nGasolina Superior Q28.49\nGasolina Regular Q25.97 Q25.98\nCombustible Diesel Q34.43 Q33.00')

    def departamentos(self, n=22):
        return 'MÁXIMOS Y MÍNIMOS\n' + '\n'.join(f'  {d}\n   Precio Promedio   Q28.49   Q25.97   Q34.43   Q29.53   N/D   Q35.45\n   Precio Máximo   Q30.00   Q27.00   Q30.00   Q40.00   Q40.00   Q40.00\n   Precio Mínimo   Q28.00   Q25.00   Q29.00   Q28.00   Q26.00   N/D' for d in a.DEPTOS[:n])

    def test_departamentos(self):
        r = a.leer_departamentos(self.departamentos())
        self.assertEqual(r['Petén'], {'a': [28.49, 25.97, 34.43], 'c': [29.53, None, 35.45], 'ra': [[28.0, 30.0], [25.0, 27.0], None], 'rc': [[28.0, 40.0], None, None]})

    def test_faltan_departamentos(self):
        with self.assertRaises(AssertionError):
            a.leer_departamentos(self.departamentos(21))

    def test_referencia(self):
        t = '\n'.join(f'{d}     MUNICIPIO {i} DE LA CRUZ      Q28.86      Q26.35     Q34.31' for d in a.DEPTOS for i in range(16))
        r = a.leer_referencia(t)
        self.assertEqual(r['Quiché'][0], ['Municipio 0 de la Cruz', 28.86, 26.35, 34.31])
        with self.assertRaises(AssertionError):
            a.leer_referencia(t.replace('Q34.31', 'Q3.43', 1))

    def test_baratas(self):
        # Informe del 21 de diciembre de 2026 con la posición de cada palabra; trae nombres partidos en dos renglones y columnas pegadas
        t = (Path(__file__).parent / 'baratas.html').read_text()
        r = a.leer_baratas(t)
        self.assertEqual((len(r['a']), len(r['c'])), (15, 15))
        self.assertEqual(r['a'][5], ['Uno', 'Estación de Servicio Vistas de Santa Elisa', '23 Avenida 31-01 Zona 12, Colonia Santa Elisa', 'Guatemala', 28.47, 25.97, 32.97, r['a'][5][7]])
        self.assertEqual(r['a'][14][1:3], ['Estación de Servicio Nueva Mariscal', 'Calzada Raúl Aguilar Batres 21-50 Zona 11'])
        with self.assertRaises(AssertionError):
            a.leer_baratas(t.replace('SERVICIO', 'OTRO').replace('MODALIDAD:', 'OTRA', 1))

    def test_limpiar(self):
        self.assertEqual(a.limpiar('6a. Av. 11-47 Apartamento a Zaona 8 San Cristobal'), '6 Avenida 11-47 Apartamento A Zona 8 San Cristóbal')
        self.assertEqual(a.limpiar('Lote 124 Colonia Mariscal Numero 1, Em Carretera Que Conduce a Amatitlan,'), 'Lote 124 Colonia Mariscal Número 1, Carretera que conduce a Amatitlán')
        self.assertEqual(a.limpiar('15 Avenida "b" 20-14, Avenida Petapa'), '15 Avenida B 20-14, Avenida Petapa')

    def test_ubicar(self):
        r = lambda lic, dir_, mun: a.ubicar(['Uno', 'X', dir_, mun, 28.0, 26.0, 33.0, lic], {'ES-1': ['centro', -90.5, 14.6], 'ES-4': ['petapa']})
        self.assertEqual([r('ES-1', '', 'Mixco'), r('ES-4', '', 'Mixco')], [['centro', -90.5, 14.6], ['petapa', None, None]])
        self.assertEqual([r('ES-2', 'Zona 18', 'Guatemala')[0], r('ES-3', 'Calzada Aguilar Batres, Zona 11', 'Guatemala')[0], r('ES-3', 'Zona 1', 'Chuarrancho')[0]], ['atlantico', 'batres', ''])

    def test_no_se_pierde_ni_se_repite_un_municipio(self):
        d = {'referencia': {'municipios': {'Petén': [['Flores', 28, 26, 34], ['Dolores', 28, 26, 34]]}}, 'capital': {}}
        with self.assertRaises(AssertionError):
            a.revisar('referencia', {'Petén': [['Flores', 28, 26, 34]]}, d)
        with self.assertRaises(AssertionError):
            a.revisar('referencia', {'Petén': [['Flores', 28, 26, 34], ['Dolores', 28, 26, 34], ['Dolores', 28, 26, 34]]}, d)

    def test_salto_imposible(self):
        d = {'capital': {'2026-12-14': [28.49, 25.97, 34.43]}}
        a.revisar('ejecutivo', {'2026-12-21': [36.9, 33.9, 43.0]}, d)  # volvieron los impuestos: puede pasar
        with self.assertRaises(AssertionError):
            a.revisar('ejecutivo', {'2026-12-21': [28.49, 52.97, 33.0]}, d)


if __name__ == '__main__':
    unittest.main()
