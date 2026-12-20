"""Lee un PDF del pesaje y devuelve (en JSON) las filas del detalle: N.º, la etiqueta escrita al lado del número, los números
de la fila y los cuadritos de color. Uso: python3 -I pruebas/ver-pdf.py archivo.pdf  (necesita pdfplumber)"""
import json, sys
import pdfplumber

ruta = sys.argv[1]
salida = {'paginas': 0, 'texto': '', 'cabecera': [], 'filas': [], 'cuadritos': []}
with pdfplumber.open(ruta) as pdf:
    salida['paginas'] = len(pdf.pages)
    for np, pg in enumerate(pdf.pages):
        salida['texto'] += (pg.extract_text() or '') + '\n'
        palabras = pg.extract_words(use_text_flow=True)
        cab = [w for w in palabras if w['text'] == 'N.º']
        bru = [w for w in palabras if w['text'] == 'Bruto' and cab and abs(w['top'] - cab[-1]['top']) < 3]
        if not cab or not bru:
            continue
        y_cab, x_bru = cab[-1]['bottom'], bru[0]['x0']
        if not salida['cabecera']:
            salida['cabecera'] = [w['text'] for w in sorted([w for w in palabras if abs(w['top'] - cab[-1]['top']) < 3], key=lambda w: w['x0'])]
        izq = 25 * 2.835
        inicios = sorted([w for w in palabras if w['top'] > y_cab and w['x0'] < izq and w['text'].isdigit() and len(w['text']) == 2], key=lambda w: w['top'])
        cortes = [w['top'] for w in palabras if w['top'] > y_cab and w['x0'] < izq and w['text'] in ('Estos', 'Subtotal', 'Total')]
        for i, w in enumerate(inicios):
            fin = min([t for t in [x['top'] for x in inicios[i + 1:]] + cortes if t > w['top'] + 1] + [pg.height])
            en = sorted([p for p in palabras if w['top'] - 1 <= p['top'] < fin - 1 and p is not w], key=lambda p: (round(p['top']), p['x0']))
            salida['filas'].append({'pag': np + 1, 'n': w['text'], 'etiqueta': ' '.join(p['text'] for p in en if p['x0'] < x_bru),
                                    'numeros': ' '.join(p['text'] for p in en if p['x0'] >= x_bru), 'top': w['top'], 'fin': fin, 'x_num': w['x1']})
        for r in pg.rects:
            if 6 < r['width'] < 14 and 6 < r['height'] < 14 and r['x0'] < x_bru:
                c = r.get('non_stroking_color')
                salida['cuadritos'].append({'pag': np + 1, 'top': r['top'], 'x0': r['x0'], 'color': [round(v * 255) for v in c] if isinstance(c, (list, tuple)) else [round(c * 255)] * 3})
print(json.dumps(salida, ensure_ascii=False))
