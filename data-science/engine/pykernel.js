/*
 * pykernel.js: the Python side of the notebooks. It keeps one memory per notebook, runs cells the way Jupyter does
 * (the last line of a cell shows its value), and turns tables and charts into HTML and pictures.
 */
window.DS_KERNEL = String.raw`
import sys, os, io, re, ast, json, types, base64, builtins, traceback, warnings, linecache
HOME = '/home/garden'; os.makedirs(HOME + '/data', exist_ok=True); os.chdir(HOME); sys.path.insert(0, HOME)
_ROOMS = {}; _LIMIT = 60000; warnings.filterwarnings('ignore', message='JsProxy.as_object_map')

class _Out(io.TextIOBase):
    def __init__(self, room, kind): self.room, self.kind = room, kind
    def writable(self): return True
    def write(self, s):
        o = self.room['out']
        if self.room['size'] > _LIMIT: return len(s)
        self.room['size'] += len(s)
        if self.room['size'] > _LIMIT: s = s[:2000] + '\n... (too much output, the rest is left out)\n'
        if o and o[-1]['k'] == self.kind: o[-1]['v'] += s
        else: o.append({'k': self.kind, 'v': s})
        if self.kind == 'text': self.room['text'] += s
        return len(s)

def _esc(s): return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def _show(room, x):
    if x is None: return
    pd = sys.modules.get('pandas'); room['shown'].append(x)
    if pd is not None and isinstance(x, pd.DataFrame):
        rows, cols = x.shape
        with pd.option_context('display.max_colwidth', 60): h = x.to_html(max_rows=12, max_cols=14, border=0, classes='nb-df', notebook=False)
        h = re.sub(r'\s*\n\s*', '', h).replace(' style="text-align: right;"', ''); room['out'].append({'k': 'html', 'v': h + ('<small>%s rows × %s columns</small>' % (format(rows, ','), cols))}); return
    if hasattr(x, 'as_html') and 'statsmodels' in type(x).__module__:
        room['out'].append({'k': 'text', 'v': str(x) + '\n'}); return
    mpl = 'matplotlib' in type(x).__module__ or 'seaborn' in type(x).__module__
    if mpl or (isinstance(x, (list, tuple)) and x and 'matplotlib' in type(x[0]).__module__): return
    if type(x).__name__ == 'ndarray' and getattr(x, 'dtype', None) == object and x.size and 'matplotlib' in type(x.flat[0]).__module__: return
    if 'sklearn' in type(x).__module__: room['out'].append({'k': 'text', 'v': repr(x) + '\n'}); return
    room['out'].append({'k': 'text', 'v': (x if False else repr(x)) + '\n'}); room['text'] += repr(x) + '\n'

INK, PAPER = '#3a2f25', '#f7ecd5'
COLOURS = ['#146b66', '#c2582a', '#b98312', '#2f6791', '#a34a61', '#5f7f35', '#6d4569', '#8a6a45']
def _style():
    import matplotlib as m
    m.use('agg', force=True)
    from cycler import cycler
    m.rcParams.update({'figure.figsize': (6.6, 3.9), 'figure.facecolor': PAPER, 'axes.facecolor': PAPER, 'savefig.facecolor': PAPER, 'axes.edgecolor': '#8a7355', 'axes.labelcolor': INK, 'text.color': INK, 'xtick.color': INK, 'ytick.color': INK,
        'axes.prop_cycle': cycler(color=COLOURS), 'axes.spines.top': False, 'axes.spines.right': False, 'font.size': 11, 'axes.titlesize': 12.5, 'axes.titleweight': 'bold', 'axes.grid': False, 'grid.color': '#dcc8a2', 'legend.frameon': False, 'image.cmap': 'YlGnBu', 'figure.autolayout': False, 'patch.edgecolor': PAPER, 'patch.force_edgecolor': False})
def _figures(room):
    plt = sys.modules.get('matplotlib.pyplot')
    if plt is None: return
    for n in plt.get_fignums():
        f = plt.figure(n); room['figs'].append(f); b = io.BytesIO()
        with warnings.catch_warnings():
            warnings.simplefilter('ignore'); f.savefig(b, format='png', dpi=144, bbox_inches='tight', pad_inches=.12)
        t = [a.get_title() for a in f.axes if a.get_title()]
        room['out'].append({'k': 'img', 'v': base64.b64encode(b.getvalue()).decode(), 'alt': 'Chart' + (': ' + '; '.join(t) if t else '')})
    plt.close('all')

def _fault(room, e, name):
    """The error the way a notebook shows it, and a short form: the learner's own lines and the last line."""
    tb = e.__traceback__; own = []
    for f in traceback.extract_tb(tb):
        if f.filename.startswith('<cell'): own.append((f.filename, f.lineno, (f.line or '').strip()))
    last = ''.join(traceback.format_exception_only(type(e), e)).strip()
    if isinstance(e, SyntaxError): own = [(name, e.lineno or 0, (e.text or '').strip())]; last = type(e).__name__ + ': ' + str(e.msg)
    full = ''.join(l for l in traceback.format_exception(e) if '<string>' not in l and 'pykernel' not in l)
    room['out'].append({'k': 'err', 'v': last, 'lines': [{'cell': a.strip('<>'), 'n': n, 'code': c} for a, n, c in own], 'full': full[-9000:]})

def _room(nb, fresh=False, setup=''):
    if fresh or nb not in _ROOMS:
        ns = {'__name__': '__main__', '__builtins__': builtins}
        room = _ROOMS[nb] = {'ns': ns, 'src': {}, 'count': 0, 'text': '', 'figs': [], 'shown': [], 'out': [], 'size': 0}
        if len(_ROOMS) > 14: _ROOMS.pop(next(iter(_ROOMS)))
        if setup:
            _prep(setup); exec(compile(setup, '<setup>', 'exec'), ns)
            room['figs'] = []
    return _ROOMS[nb]

_made = set()
def _prep(code):
    for name in re.findall(r'data/([\w-]+)\.\w+', code):
        if name in _made or name not in GARDEN: continue
        r = GARDEN[name](); _made.add(name)
        if r is not None: r.to_csv(HOME + '/data/' + name + '.csv', index=False)
    if 'matplotlib' in code or 'seaborn' in code or '.plot' in code:
        if '_styled' not in globals(): globals()['_styled'] = 1; _style()

def _exec(room, code, i):
    room['count'] += 1; room['out'] = []; room['size'] = 0; name = '<cell %d>' % (i + 1); ns = room['ns']; room['src'][i] = code
    linecache.cache[name] = (len(code), None, [l + '\n' for l in code.split('\n')], name)
    so, se = sys.stdout, sys.stderr; sys.stdout, sys.stderr = _Out(room, 'text'), _Out(room, 'warn'); ok = True
    try:
        _prep(code)
        if '_styled' in globals(): sys.modules['matplotlib'].rcdefaults(); _style()
        code = re.sub(r'^(\s*)[%!](?!\[).*$', r'\1pass', code, flags=re.M)
        tree = ast.parse(code, name); last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr) and not code.rstrip().endswith(';'): last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, name, 'exec'), ns)
        if last is not None: _show(room, eval(compile(last, name, 'eval'), ns))
        _figures(room)
    except BaseException as e:
        ok = False; _fault(room, e, name)
        try: _figures(room)
        except Exception: pass
    finally: sys.stdout, sys.stderr = so, se
    return ok

def _display(room):
    def display(*xs):
        for x in xs: _show(room, x)
    return display

# ---- what a goal may ask
def _checks(room, checks):
    import numpy as np, pandas as pd
    src = '\n'.join(room['src'][k] for k in sorted(room['src'])); plain = re.sub(r'#.*', '', src)
    def near(a, b, tol=None):
        try: a = np.asarray(a, float); b = np.asarray(b, float)
        except Exception: return False
        return a.shape == b.shape and bool(np.allclose(a, b, rtol=1e-6 if tol is None else 0, atol=1e-9 if tol is None else tol, equal_nan=True))
    def same(a, b, order=True):
        """two tables or columns with the same content; index names and column types don't matter"""
        A, B = [x.to_frame() if isinstance(x, pd.Series) else x for x in (a, b)]
        if A.shape != B.shape: return False
        if isinstance(a, pd.DataFrame) and [str(c) for c in A.columns] != [str(c) for c in B.columns]: return False
        if not order: A, B = [x.sort_values(list(x.columns)) for x in (A, B)]
        for i in range(A.shape[1]):
            x, y = A.iloc[:, i], B.iloc[:, i]
            if pd.api.types.is_numeric_dtype(x) and pd.api.types.is_numeric_dtype(y):
                if not np.allclose(x.astype(float), y.astype(float), equal_nan=True, rtol=1e-6): return False
            elif [str(v) for v in x] != [str(v) for v in y]: return False
        return True
    res = []
    for c in checks:
        if not c: res.append(None); continue
        ns = dict(room['ns']); ns.update(np=np, pd=pd, near=near, same=same, src=src, used=lambda *w: all(re.search(r'(?<!\w)' + re.escape(x), plain) for x in w), text=room['text'], figs=room['figs'], shown=room['shown'], axes=[a for f in room['figs'] for a in f.axes])
        so = sys.stdout; sys.stdout = io.StringIO()
        try:
            _prep(c)
            with warnings.catch_warnings(): warnings.simplefilter('ignore'); exec(compile(c, '<check>', 'exec'), ns)
            res.append({'ok': True})
        except AssertionError as e: res.append({'ok': False, 'msg': str(e)})
        except NameError as e: res.append({'ok': False, 'msg': 'There is no <code>%s</code> yet.' % _esc(getattr(e, 'name', '') or e), 'soft': True, 'err': str(e)})
        except Exception as e: res.append({'ok': False, 'msg': '', 'err': type(e).__name__ + ': ' + str(e)})
        finally: sys.stdout = so
    return res

def _run(job):
    job = json.loads(job); room = _room(job['nb'], job.get('fresh'), job.get('setup') or ''); room['ns']['display'] = _display(room); done = []
    if job.get('fresh'): room['text'] = ''
    for c in job['cells']:
        ok = _exec(room, c['code'], c['i']); done.append({'i': c['i'], 'n': room['count'], 'out': room['out'], 'ok': ok})
        if not ok: break
    room['out'] = []
    return json.dumps({'cells': done, 'checks': _checks(room, job.get('checks') or [])})
def _put(files):
    for n, t in json.loads(files).items():
        with open(HOME + '/' + n, 'w') as f: f.write(t)
def _get(name):
    _prep('data/' + name + '.x')
    with open(HOME + '/data/' + name + '.csv') as f: return f.read()
`;
