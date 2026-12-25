"""Hace el Excel para la revisión profesional: python3 tests/revision.py datos.json salida.xlsx"""
import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.utils import get_column_letter as L
d = json.load(open(sys.argv[1])); wb = Workbook()
F = lambda **k: Font(name="Arial", size=k.pop("size", 10), **k); HB = PatternFill("solid", fgColor="17244F"); Y = PatternFill("solid", fgColor="FFFBE0"); ln = Side(style="thin", color="D9DBE3"); B = Border(bottom=ln)
def hoja(n, cab, filas, ed, fija="C2", alto=None):
    w = wb.create_sheet(n)
    for i, (t, a) in enumerate(cab, 1):
        c = w.cell(1, i, t); c.font = F(bold=True, color="FFFFFF"); c.fill = HB; c.alignment = Alignment(wrap_text=True, vertical="center"); w.column_dimensions[L(i)].width = a
    for r, f in enumerate(filas, 2):
        for i in range(1, len(cab) + 1):
            c = w.cell(r, i, f[i - 1] if i <= len(f) else None); c.font = F(); c.alignment = Alignment(wrap_text=True, vertical="top"); c.border = B
            if i > len(cab) - ed: c.fill = Y
        if alto: w.row_dimensions[r].height = alto
    w.row_dimensions[1].height = 48; w.freeze_panes = fija; w.auto_filter.ref = f"A1:{L(len(cab))}{len(filas) + 1}"; w.sheet_view.showGridLines = False
    w.page_setup.orientation = "landscape"; w.page_setup.fitToWidth = 1; w.page_setup.fitToHeight = 0; w.sheet_properties.pageSetUpPr.fitToPage = True; w.print_title_rows = "1:1"
    return w
def lista(w, op, rango):
    v = DataValidation(type="list", formula1=f'"{op}"', allow_blank=True); w.add_data_validation(v); v.add(rango)
R = {"walk": "No sale si no camina sin ayuda", "jump": "No sale si no camina sin ayuda", "hear": "No sale si oye poco", "see": "No sale si ve poco", "hands": "No sale si le cuesta agarrar cosas", "food": "No sale si se atraganta al comer", "breath": "No sale si ha tenido convulsiones"}
H = {1: "casi sin palabras", 2: "palabras sueltas", 3: "habla con frases"}
def filtro(t): return "; ".join(dict.fromkeys(R[x] for x in t if x in R)) or "Sale siempre"
A = [[a["area"], a["es"][0], a["paso"], a["min"], a["mats"], a["es"][1], f"1. {a['es'][2]}\n2. {a['es'][3]}\n3. {a['es'][4]}", a["es"][5], f"En vez del paso {a['cambia'][0]}: {a['es'][6]}", f"En vez del paso {a['cambia'][1]}: {a['es'][7]}", a["es"][10], a["es"][8], a["es"][9] or "Sin aviso", filtro(a["tags"]) + ". Para: " + ", ".join(H[i] for i in range(a["habla"][0], a["habla"][1] + 1))] for a in d["a"]]
wa = hoja("Juegos", [("Meta", 18), ("Juego", 21), ("Paso (1 fácil, 3 difícil)", 9), ("Minutos", 9), ("Cosas de la casa", 16), ("Por qué (texto de la app)", 28), ("Cómo se hace", 46), ("Qué decir", 22), ("Si no le sale", 28), ("Si ya le sale", 28), ("Pregunta al final", 20), ("Otro momento del día", 22), ("Aviso de cuidado que ya muestra", 26), ("Cuándo la app no lo ofrece y para quién", 32), ("¿Es seguro?", 13), ("¿Es adecuado?", 14), ("Edad que recomienda", 14), ("Qué cambiaría", 40)], A, 4, "C2", 108)
n = len(A) + 1; lista(wa, "Sí,Con cambios,No", f"O2:P{n}")
for v, col in (("No", "F6CFD6"), ("Con cambios", "FBE7B2"), ("Sí", "D8EBDD")): wa.conditional_formatting.add(f"O2:P{n}", FormulaRule(formula=[f'O2="{v}"'], fill=PatternFill("solid", bgColor=col)))
C = d["frases"]
wc = hoja("Frases", [("Dónde aparece", 30), ("Texto", 90), ("¿Es correcta?", 14), ("Qué cambiaría", 45)], C, 2, "B2"); lista(wc, "Sí,Con cambios,No", f"C2:C{len(C) + 1}")
VV = [["Al nacer" if m == 0 else f"{m} meses" if m < 24 else f"{m // 12} años", "\n".join(v)] for m, v in d["vac"]]
wv = hoja("Vacunas", [("Edad", 14), ("Vacunas que muestra", 60), ("¿Es correcta?", 14), ("Qué cambiaría", 45)], VV, 2, "B2"); lista(wv, "Sí,Con cambios,No", f"C2:C{len(VV) + 1}")
c = wv.cell(len(VV) + 3, 1, f"Fuente: esquema del MSPAS publicado el {d['src']['pub']}, revisado el {d['src']['check']}. {d['src']['url']}"); c.font = F(color="565E7A")
w = wb.active; w.title = "Léame"; w.sheet_view.showGridLines = False; w.column_dimensions["A"].width = 34; w.column_dimensions["B"].width = 80
f = [("Pasito: revisión profesional", None), ("Qué es", "Una app gratuita para familias en Guatemala. Propone cada día un juego de 3 a 7 minutos con cosas de la casa, para niños con autismo, TDAH o retraso del desarrollo, con o sin diagnóstico. Muestra cada paso con un dibujo que se mueve y una voz. No diagnostica ni trata."), ("Qué le pedimos", "Revise si cada juego es seguro y adecuado. La app no se publica antes de esta revisión."), ("Qué llenar", "Solo las columnas amarillas de las hojas Juegos, Frases y Vacunas. En las listas elija Sí, Con cambios o No."), ("Por dónde empezar", "Puede filtrar por su especialidad en la columna Meta. Las hojas Frases y Vacunas son para pediatría. Lo más urgente es la fila de Emergencias en Frases."), ("Cómo elige la app", "Pregunta cómo se comunica el niño, una meta y qué hay que evitar. No pregunta la edad. Si un juego no le sale, cambia un paso por otro más fácil; si le sale, por uno más difícil."), ("Ejemplo de respuesta", "¿Es seguro?: Con cambios.  ¿Es adecuado?: Sí.  Edad: 3 a 6 años.  Qué cambiaría: «Decir que un adulto sostenga el banco»."), (None, None), ("Quién revisa", None)]
for r, (a, b) in enumerate(f, 1):
    w.cell(r, 1, a).font = F(bold=True, size=16 if r == 1 else 10, color="17244F"); x = w.cell(r, 2, b); x.font = F(); x.alignment = Alignment(wrap_text=True, vertical="top"); w.cell(r, 1).alignment = Alignment(vertical="top")
    if b: w.row_dimensions[r].height = 15 * (1 + len(b) // 85) + 4
r = len(f) + 1
for q in ("Nombre", "Profesión y colegiado", "Fecha"): w.cell(r, 1, q).font = F(); w.cell(r, 2).fill = Y; w.cell(r, 2).border = B; r += 1
r += 1; w.cell(r, 1, "Avance (se calcula solo)").font = F(bold=True, color="17244F"); r += 1
for q, fx in (("Juegos revisados", f"=COUNTA(Juegos!O2:O{n})"), ("Juegos en total", f"=COUNTA(Juegos!B2:B{n})"), ("Seguros", f'=COUNTIF(Juegos!O2:O{n},"Sí")'), ("Seguros con cambios", f'=COUNTIF(Juegos!O2:O{n},"Con cambios")'), ("No seguros", f'=COUNTIF(Juegos!O2:O{n},"No")')):
    w.cell(r, 1, q).font = F(); x = w.cell(r, 2, fx); x.font = F(); x.alignment = Alignment(horizontal="left"); r += 1
w.page_setup.fitToWidth = 1; w.page_setup.fitToHeight = 0; w.sheet_properties.pageSetUpPr.fitToPage = True
wb.save(sys.argv[2])
