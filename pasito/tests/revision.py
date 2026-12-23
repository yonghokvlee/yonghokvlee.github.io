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
R = {"small": "No sale si es menor de 3 años o se mete cosas a la boca", "water": "No sale si ha tenido convulsiones", "walk": "No sale si no camina solo", "jump": "No sale si no camina solo", "crawl": "No sale si no camina solo", "hear": "No sale si no oye bien", "see": "No sale si no ve bien", "hands": "No sale si le cuesta mucho usar las manos", "face": "No sale antes de 18 meses"}
def filtro(t): return "; ".join(dict.fromkeys(R[x] for x in t if x in R)) or "Ninguna"
A = [[a["area"], a["es"][0], a["step"], a["min"], a["mats"], a["es"][1], f"1. {a['es'][2]}\n2. {a['es'][3]}\n3. {a['es'][4]}", a["es"][5], a["es"][6], a["es"][7], a["es"][8], a["es"][9] if len(a["es"]) > 9 else "Sin aviso", filtro(a["tags"])] for a in d["a"]]
wa = hoja("Actividades", [("Área", 15), ("Actividad", 21), ("Paso (1 fácil, 3 difícil)", 9), ("Minutos", 9), ("Cosas de la casa", 18), ("Por qué (texto de la app)", 28), ("Cómo se hace", 46), ("Qué decir", 22), ("Más fácil", 24), ("Más difícil", 24), ("Versión de 2 minutos", 24), ("Aviso de cuidado que ya muestra", 26), ("Cuándo la app no la ofrece", 28), ("¿Es segura?", 13), ("¿Es adecuada para el paso?", 14), ("Edad mínima que recomienda", 14), ("Qué cambiaría", 40)], A, 4, "C2", 92)
n = len(A) + 1; lista(wa, "Sí,Con cambios,No", f"N2:O{n}")
for v, col in (("No", "F6CFD6"), ("Con cambios", "FBE7B2"), ("Sí", "D8EBDD")): wa.conditional_formatting.add(f"N2:O{n}", FormulaRule(formula=[f'N2="{v}"'], fill=PatternFill("solid", bgColor=col)))
C = [["Por qué ayuda: " + p[0], p[1], p[2] or "Sin fuente"] for p in d["proof"]] + [["Señales para ir pronto al médico", x, ""] for x in d["red"]] + [["Lo que la app dice de sí misma", x, ""] for x in d["ev"]] + [["Consejo para la familia", x[1], ""] for x in d["tips"]] + [["Cuento para el niño: " + x[0], x[1], ""] for x in d["viaje"]]
wc = hoja("Frases", [("Dónde aparece", 30), ("Texto", 80), ("Fuente que muestra", 20), ("¿Es correcta?", 14), ("Qué cambiaría", 45)], C, 2, "B2"); lista(wc, "Sí,Con cambios,No", f"D2:D{len(C) + 1}")
VV = [["Al nacer" if m == 0 else f"{m} meses" if m < 24 else f"{m // 12} años", "\n".join(v)] for m, v in d["vac"]]
wv = hoja("Vacunas", [("Edad", 14), ("Vacunas que muestra", 60), ("¿Es correcta?", 14), ("Qué cambiaría", 45)], VV, 2, "B2"); lista(wv, "Sí,Con cambios,No", f"C2:C{len(VV) + 1}")
c = wv.cell(len(VV) + 3, 1, f"Fuente: esquema del MSPAS publicado el {d['src']['pub']}, revisado el {d['src']['check']}. {d['src']['url']}"); c.font = F(color="565E7A")
w = wb.active; w.title = "Léame"; w.sheet_view.showGridLines = False; w.column_dimensions["A"].width = 34; w.column_dimensions["B"].width = 80
f = [("Pasito: revisión profesional", None), ("Qué es", "Una app gratuita para familias en Guatemala. Propone cada día hasta tres juegos de 5 minutos con cosas de la casa para niños con retraso del desarrollo, de 1 año y medio a 9 años o más. No diagnostica ni trata."), ("Qué le pedimos", "Revise si cada actividad es segura y adecuada. La app no se publica antes de esta revisión."), ("Qué llenar", "Solo las columnas amarillas de las hojas Actividades, Frases y Vacunas. En las listas elija Sí, Con cambios o No."), ("Por dónde empezar", "Puede filtrar por su especialidad en la columna Área: lenguaje, terapia ocupacional o física, conducta. Las hojas Frases y Vacunas son para pediatría."), ("Cómo elige la app", "Con la edad, una meta y los cuidados que marca la familia. Empieza en un paso prudente y sube o baja según cómo le sale al niño."), ("Ejemplo de respuesta", "¿Es segura?: Con cambios.  ¿Es adecuada?: Sí.  Edad mínima: 3 años.  Qué cambiaría: «Decir que un adulto sostenga la botella»."), (None, None), ("Quién revisa", None)]
for r, (a, b) in enumerate(f, 1):
    w.cell(r, 1, a).font = F(bold=True, size=16 if r == 1 else 10, color="17244F"); x = w.cell(r, 2, b); x.font = F(); x.alignment = Alignment(wrap_text=True, vertical="top"); w.cell(r, 1).alignment = Alignment(vertical="top")
    if b: w.row_dimensions[r].height = 15 * (1 + len(b) // 85) + 4
r = len(f) + 1
for q in ("Nombre", "Profesión y colegiado", "Fecha"): w.cell(r, 1, q).font = F(); w.cell(r, 2).fill = Y; w.cell(r, 2).border = B; r += 1
r += 1; w.cell(r, 1, "Avance (se calcula solo)").font = F(bold=True, color="17244F"); r += 1
for q, fx in (("Actividades revisadas", f"=COUNTA(Actividades!N2:N{n})"), ("Actividades en total", f"=COUNTA(Actividades!B2:B{n})"), ("Seguras", f'=COUNTIF(Actividades!N2:N{n},"Sí")'), ("Seguras con cambios", f'=COUNTIF(Actividades!N2:N{n},"Con cambios")'), ("No seguras", f'=COUNTIF(Actividades!N2:N{n},"No")')):
    w.cell(r, 1, q).font = F(); x = w.cell(r, 2, fx); x.font = F(); x.alignment = Alignment(horizontal="left"); r += 1
w.page_setup.fitToWidth = 1; w.page_setup.fitToHeight = 0; w.sheet_properties.pageSetUpPr.fitToPage = True
wb.save(sys.argv[2])
