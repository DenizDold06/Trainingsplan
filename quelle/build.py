import base64, json, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).parent; src, out = R/'src', R/'site'
F = R/'node_modules/@fontsource'
faces = [('Barlow',400,'barlow/files/barlow-latin-400-normal.woff2'),('Barlow',600,'barlow/files/barlow-latin-600-normal.woff2'),
         ('Barlow Condensed',600,'barlow-condensed/files/barlow-condensed-latin-600-normal.woff2'),('Barlow Condensed',700,'barlow-condensed/files/barlow-condensed-latin-700-normal.woff2')]
css = '\n'.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode((F/p).read_bytes()).decode()}) format("woff2")}}' for n,w,p in faces)
h = (src/'index.html').read_text()
for k,v in (('/*FONTS*/',css),('/*PLAN*/',(src/'plan.js').read_text()),('/*FOODDATA*/',(src/'fooddata.js').read_text()),('/*FOOD*/',(src/'food.js').read_text()),('/*HOW*/',(src/'how.js').read_text()),('/*APP*/',(src/'app.js').read_text())): h = h.replace(k,v,1)
(out/'index.html').write_text(h)
# Vorschau: alles in einer Datei, Bilder eingebettet
B = {p.stem:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (out/'bilder').glob('*.webp')}
v = R.parent/'vorschau'; v.mkdir(exist_ok=True); (v/'Training.html').write_text(h.replace("<script>\n","<script>\nwindow.BILD="+json.dumps(B)+";\n",1))
import shutil
L = out/'lib'; L.mkdir(exist_ok=True); N = R/'node_modules'
for a,b in (('tesseract.js/dist/tesseract.min.js','tesseract.min.js'),('tesseract.js/dist/worker.min.js','worker.min.js'),('tesseract.js-core/tesseract-core-simd-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js'),
            ('@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz','deu.traineddata.gz'),('zxing-wasm/dist/iife/reader/index.js','zxing.js'),('zxing-wasm/dist/reader/zxing_reader.wasm','zxing_reader.wasm')): shutil.copyfile(N/a,L/b)
(out/'LIZENZEN.md').write_text('''# Lizenzen

- Uebungsbilder (`bilder/`): Everkinetic, https://github.com/everkinetic/data, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Zugeschnitten, verkleinert und in WebP umgewandelt. Die Bilder stehen weiter unter CC BY-SA 4.0.
- Produktdaten beim Scannen: Open Food Facts, https://openfoodfacts.org, Open Database License
- Texterkennung: Tesseract.js und tesseract.js-core, Apache-2.0
- Barcode-Erkennung: zxing-wasm, MIT
- Schrift: Barlow, SIL Open Font License 1.1
''')
(out/'sw.js').write_text((src/'sw.js').read_text().replace('/*BILDER*/',''.join(f", 'bilder/{p.name}'" for p in sorted((out/'bilder').glob('*.webp')))))
(out/'manifest.webmanifest').write_text(json.dumps({"name":"Training","short_name":"Training","lang":"de","start_url":"./","scope":"./","display":"standalone","orientation":"portrait",
  "background_color":"#E7EBEE","theme_color":"#E7EBEE","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},ensure_ascii=False,indent=1))
svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#E7EBEE"/>
<rect x="0" y="240" width="130" height="32" fill="#9AA5AE"/><rect x="110" y="226" width="330" height="60" rx="8" fill="#9AA5AE"/><rect x="104" y="190" width="26" height="132" rx="7" fill="#7D8992"/>
<rect x="138" y="96" width="64" height="320" rx="16" fill="#BF2A25"/><rect x="210" y="118" width="60" height="276" rx="16" fill="#1D5FA6"/><rect x="278" y="142" width="56" height="228" rx="16" fill="#F0B81C"/><rect x="342" y="168" width="52" height="176" rx="16" fill="#23763F"/></svg>'''
if not (out/'icon-512.png').exists():
    with sync_playwright() as p:
        b = p.chromium.launch()
        for s in (180,192,512):
            pg = b.new_page(viewport={'width':s,'height':s}); pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{s}px;height:{s}px}}</style>'+svg); pg.screenshot(path=str(out/f'icon-{s}.png'))
        b.close()
print({f.name:f.stat().st_size for f in out.iterdir()})
