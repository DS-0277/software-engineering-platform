"""Packs Python (Pyodide), its data libraries and R (webR) into plain .js files, so that the notebooks of the
Data Science course run offline, straight from the folder (file://), where a page may not fetch .wasm or .whl files.

  https://github.com/pyodide/pyodide/releases  pyodide-314.0.8.tar.bz2, unpacked        npm pack webr@0.6.1, unpacked
  pip download --no-deps seaborn==0.13.2 openpyxl==3.1.5 et_xmlfile==2.0.0 tzdata
  python tools/build-datascience.py <pyodide folder> <folder with these wheels> <webr package folder>

Writes data-science/vendor/*.js. Each file adds entries to window.DS_PACK[group]: { name: [is it gzipped, base64] }.
"""
import base64, gzip, io, json, os, re, sys, zipfile
from concurrent.futures import ProcessPoolExecutor
PY, SNS, R = sys.argv[1:4]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data-science', 'vendor')
GROUPS = {'base': 'numpy-2 pandas-3 python_dateutil pytz six', 'mpl': 'matplotlib-3 contourpy cycler fonttools kiwisolver packaging pillow-1 pyparsing',
          'scipy': 'scipy-1', 'stats': 'statsmodels patsy-1', 'sk': 'scikit_learn joblib-1 threadpoolctl', 'sns': 'seaborn', 'xl': 'openpyxl et_xmlfile', 'tz': 'tzdata'}
SKIP = re.compile(r'/tests?/|/testing/tests|sample_data|\.pyi$|\.(pxd|pyx|h|c|cpp)$|sklearn/datasets/(data|images)/|statsmodels/datasets/.*\.csv|mpl-data/(images|sample|fonts/(afm|pdfcorefonts))|fonts/ttf/(STIX|cm)|web_backend/|/backends/.*(qt|gtk|tk|wx|macosx)|/tests\.py$')

def slim(path):
    z = zipfile.ZipFile(path); o = io.BytesIO(); q = zipfile.ZipFile(o, 'w', zipfile.ZIP_DEFLATED, compresslevel=9)
    for i in z.infolist():
        if not SKIP.search(i.filename): q.writestr(i.filename, z.read(i))
    q.close(); return o.getvalue()
def packed(b, gz): return [1 if gz else 0, base64.b64encode(gzip.compress(b, 9, mtime=0) if gz else b).decode()]
def write(group, files, note):
    s = '/* %s. Packed by tools/build-datascience.py. Do not edit. */\n(window.DS_PACK = window.DS_PACK || {})[%s] = %s;\n' % (note, json.dumps(group), json.dumps(files, separators=(',', ':')))
    open(os.path.join(OUT, group + '.js'), 'w').write(s); print(group.ljust(6), '%.1f MB' % (len(s)/1e6))
def group(name):
    fs = {}
    for w in GROUPS[name].split():
        for d in (PY, SNS):
            for f in sorted(os.listdir(d)):
                if f.startswith(w) and f.endswith('.whl') and f not in fs: fs[f] = packed(slim(os.path.join(d, f)), False)
    write(name, fs, 'Python libraries: ' + ', '.join(f.split('-')[0] + ' ' + f.split('-')[1] for f in fs))
def core():
    # a page opened from a folder can only start classic workers, so the one ES module becomes a classic script
    asm = open(os.path.join(PY, 'pyodide.asm.mjs')).read().rstrip()
    asm, n = re.subn(r'export default (\w+);?\s*$', r'self.__pyodideModule=\1;', asm); assert n == 1
    asm = asm.replace('import.meta.url', '"https://pyodide.local/pyodide.asm.mjs"')
    lock = json.load(open(os.path.join(PY, 'pyodide-lock.json'))); lock['packages'] = {}
    rd = lambda f: open(os.path.join(PY, f), 'rb').read()
    write('core', {'pyodide.js': packed(rd('pyodide.js'), 1), 'asm.js': packed(asm.encode(), 1), 'pyodide.asm.wasm': packed(rd('pyodide.asm.wasm'), 1), 'python_stdlib.zip': packed(rd('python_stdlib.zip'), 0), 'lock.json': packed(json.dumps(lock).encode(), 1)}, 'Pyodide 314.0.8 (MPL-2.0), Python 3.14')
def r():
    d = os.path.join(R, 'dist'); fs = {}
    for p, _, L in os.walk(d):
        for f in L:
            n = os.path.relpath(os.path.join(p, f), d)
            if re.match(r'(repl|tests|webR)/|.*\.map$|.*\.d\.ts$|webr\.mjs$', n) or re.search(r'(help|html|doc|demo|afm)\.(data\.gz|js\.metadata)$|translations\.(data|js)|share/(proj|gdal|udunits)|tcltk|Noto(Serif|SansMono)', n): continue
            fs[n] = packed(open(os.path.join(d, n), 'rb').read(), not n.endswith('.gz'))
    write('r', dict(sorted(fs.items())), 'webR 0.6.1 (MIT) with R 4.6 (GPL-2 | GPL-3)')
if __name__ == '__main__':
    with ProcessPoolExecutor() as p:
        for j in [p.submit(core), p.submit(r)] + [p.submit(group, g) for g in GROUPS]: j.result()
