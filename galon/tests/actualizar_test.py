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
        return 'MÁXIMOS Y MÍNIMOS\n' + '\n'.join(f'  {d}\n   Precio Promedio   Q28.49   Q25.97   Q34.43   Q29.53   N/D   Q35.45\n   Precio Máximo   Q40.00   Q40.00   Q40.00   Q40.00   Q40.00   Q40.00' for d in a.DEPTOS[:n])

    def test_departamentos(self):
        r = a.leer_departamentos(self.departamentos())
        self.assertEqual(r['Petén'], {'a': [28.49, 25.97, 34.43], 'c': [29.53, None, 35.45]})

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
        self.assertEqual(r['a'][5], ['Uno', 'Estacion de Servicio Vistas de Santa Elisa', '23 Avenida 31-01 Zona 12, Colonia Santa Elisa', 'Guatemala', 28.47, 25.97, 32.97])
        self.assertEqual(r['a'][14][1:3], ['Estacion de Servicio Nueva Mariscal', 'Calzada Raul Aguilar Batres 21-50 Zona 11'])
        with self.assertRaises(AssertionError):
            a.leer_baratas(t.replace('SERVICIO', 'OTRO').replace('MODALIDAD:', 'OTRA', 1))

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
