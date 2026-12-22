// Chapter 9 · widgets (all run the real React 19 from vendor/react-src.js)
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function react() { return window.FWENG && FWENG.load('react') ? window.React : null; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }

  // ---- JSX → JavaScript, live
  var JSX_START = '<section className="card">\n  <h2>Hello, {user.name}</h2>\n  {user.pro && <span className="badge">Pro</span>}\n  <ul>\n    {user.skills.map(s => <li key={s}>{s}</li>)}\n  </ul>\n</section>';
  add('react-jsx', 'fw-jsx-live', 'Type JSX, see what it compiles to', 'How it works', function (host) {
    var w = box(host, '<p class="muted">Edit the JSX (one expression). <code>user</code> is <code>{ name: "Ana", pro: true, skills: ["React", "Vite"] }</code>.</p><div class="fw-two"><textarea class="win fw-jsxin" rows="9" spellcheck="false"></textarea><pre class="fw-code fw-jsxout"></pre></div><div class="fw-two"><div><h5 class="fw-h5">Rendered by real React</h5><div class="fw-stage fw-jsxstage"></div></div><div><h5 class="fw-h5">The element object (top level)</h5><pre class="fw-code fw-jsxobj"></pre></div></div>');
    var ta = w.querySelector('textarea'), out = w.querySelector('.fw-jsxout'), stage = w.querySelector('.fw-jsxstage'), obj = w.querySelector('.fw-jsxobj');
    ta.value = JSX_START;
    var R = react(), root = R ? window.ReactDOM.createRoot(stage) : null;
    var user = { name: 'Ana', pro: true, skills: ['React', 'Vite'] };
    function run() {
      var src = ta.value, js;
      try {
        js = window.Sucrase.transform('(' + src + ')', { transforms: ['jsx'], production: true }).code.replace(/^"use strict";/, '').trim();
        out.textContent = js;
      } catch (e) { out.textContent = 'SyntaxError: ' + e.message; return; }
      if (!R) return;
      try {
        var el = new Function('React', 'user', 'return ' + js)(R, user);
        obj.textContent = JSON.stringify({ type: typeof el.type === 'string' ? el.type : '(component)', props: Object.keys(el.props || {}).reduce(function (o, k) { var v = el.props[k]; o[k] = k === 'children' ? '[' + (Array.isArray(v) ? v.length + ' children' : typeof v) + ']' : v; return o; }, {}) }, null, 2);
        root.render(el);
      } catch (e) { obj.textContent = e.name + ': ' + e.message; }
    }
    ta.addEventListener('input', run); run();
  });

  // ---- state as a snapshot
  add('react-state', 'fw-snapshot', 'Why +3 adds only 1', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div><div class="fw-stage fw-snapstage"></div></div><pre class="fw-code fw-ops fw-snaplog"></pre></div>');
    var R = react(), log = w.querySelector('.fw-snaplog');
    log.textContent = 'Press a button. Each one calls the setter three times in one click.';
    if (!R) return;
    function Counter() {
      var s = R.useState(0), count = s[0], setCount = s[1];
      function naive() {
        setCount(count + 1); setCount(count + 1); setCount(count + 1);
        log.textContent = 'count in this render = ' + count + '\nqueue:\n  replace with ' + (count + 1) + '\n  replace with ' + (count + 1) + '\n  replace with ' + (count + 1) + '\n→ next render: ' + (count + 1) + '   (one re-render, batched)';
      }
      function updater() {
        setCount(function (c) { return c + 1; }); setCount(function (c) { return c + 1; }); setCount(function (c) { return c + 1; });
        log.textContent = 'count in this render = ' + count + '\nqueue:\n  c => c + 1   (' + count + ' → ' + (count + 1) + ')\n  c => c + 1   (' + (count + 1) + ' → ' + (count + 2) + ')\n  c => c + 1   (' + (count + 2) + ' → ' + (count + 3) + ')\n→ next render: ' + (count + 3) + '   (one re-render, batched)';
      }
      return R.createElement('div', { className: 'fw-col' },
        R.createElement('output', { className: 'fw-big' }, count),
        R.createElement('button', { type: 'button', onClick: naive }, 'setCount(count + 1) × 3'),
        R.createElement('button', { type: 'button', onClick: updater }, 'setCount(c => c + 1) × 3'),
        R.createElement('button', { type: 'button', onClick: function () { setCount(0); log.textContent = 'Reset.'; } }, 'Reset'));
    }
    window.ReactDOM.createRoot(w.querySelector('.fw-snapstage')).render(R.createElement(Counter));
  });

  // ---- effect dependencies
  add('react-effects', 'fw-effect-deps', 'When does the effect run?', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Dependency array <select class="fw-deps"><option value="room">[roomId]</option><option value="mount">[]</option><option value="none">(none)</option></select></label></div><div class="fw-two"><div class="fw-stage fw-effstage"></div><pre class="fw-code fw-ops fw-efflog"></pre></div><p class="muted fw-effnote"></p>');
    var R = react(), logEl = w.querySelector('.fw-efflog'), lines = [], note = w.querySelector('.fw-effnote'), sel = w.querySelector('.fw-deps');
    function log(t) { lines.push(t); logEl.textContent = lines.slice(-12).join('\n'); }
    var NOTES = { room: 'Correct: connects on mount, reconnects only when the room changes, disconnects on unmount. Typing does not touch the connection.', mount: 'Bug: switching rooms keeps you connected to the first room, because the effect never re-runs. The lint rule would flag the missing roomId.', none: 'Wasteful: every render (every keystroke!) disconnects and reconnects.' };
    if (!R) return;
    function ChatRoom(props) {
      var t = R.useState(''), text = t[0], setText = t[1];
      var deps = props.mode === 'room' ? [props.roomId] : props.mode === 'mount' ? [] : undefined;
      R.useEffect(function () {
        var room = props.roomId; log('✅ connect("' + room + '")');
        return function () { log('❌ disconnect("' + room + '")'); };
      }, deps);
      return R.createElement('div', { className: 'fw-col' },
        R.createElement('b', null, 'Room: ' + props.roomId),
        R.createElement('input', { className: 'win', placeholder: 'type a message (re-renders)', value: text, onChange: function (e) { setText(e.target.value); } }));
    }
    function App() {
      var r = R.useState('general'), room = r[0], setRoom = r[1];
      var o = R.useState(true), open = o[0], setOpen = o[1];
      var m = R.useState(sel.value), mode = m[0], setMode = m[1];
      R.useEffect(function () { var on = function () { setMode(sel.value); lines = []; log('— mode changed: chat remounted —'); }; sel.addEventListener('change', on); return function () { sel.removeEventListener('change', on); }; }, []);
      note.textContent = NOTES[mode];
      return R.createElement('div', { className: 'fw-col' },
        R.createElement('div', { className: 'row' },
          R.createElement('button', { type: 'button', onClick: function () { setRoom(room === 'general' ? 'random' : 'general'); } }, 'Switch room'),
          R.createElement('button', { type: 'button', onClick: function () { setOpen(!open); } }, open ? 'Close chat (unmount)' : 'Open chat (mount)')),
        open ? R.createElement(ChatRoom, { key: mode, roomId: room, mode: mode }) : R.createElement('i', null, 'chat closed'));
    }
    window.ReactDOM.createRoot(w.querySelector('.fw-effstage')).render(R.createElement(App));
  });

  // ---- index keys vs id keys
  var ITEMS = [{ id: 'a', name: 'Mug', note: 'gift for Bo' }, { id: 'b', name: 'Lamp', note: 'needs bulb' }, { id: 'c', name: 'Pen', note: 'blue ink' }];
  add('react-lists', 'fw-keys', 'Index keys vs id keys, in real React', 'How it works', function (host) {
    var w = box(host, '<p class="muted">Each row has an uncontrolled note field. Type something in a row if you like, then delete the first item or reverse the list.</p><div class="row fw-tabs"><button type="button" data-a="del">Delete first</button><button type="button" data-a="rev">Reverse</button><button type="button" data-a="reset">Reset</button></div><div class="fw-two"><div><h5 class="fw-h5">key={index}</h5><div class="fw-keysA"></div></div><div><h5 class="fw-h5">key={item.id}</h5><div class="fw-keysB"></div></div></div><p class="muted fw-keysnote"></p>');
    var R = react(); if (!R) return;
    function List(props) {
      return R.createElement('ul', { className: 'fw-keylist' }, props.items.map(function (it, i) {
        return R.createElement('li', { key: props.byIndex ? i : it.id }, R.createElement('b', null, it.name), ' ', R.createElement('input', { className: 'win', defaultValue: it.note }));
      }));
    }
    var items = ITEMS.slice();
    var rA = window.ReactDOM.createRoot(w.querySelector('.fw-keysA')), rB = window.ReactDOM.createRoot(w.querySelector('.fw-keysB'));
    var note = w.querySelector('.fw-keysnote');
    function draw(msg) { rA.render(R.createElement(List, { items: items, byIndex: true })); rB.render(R.createElement(List, { items: items })); note.textContent = msg || ''; }
    w.querySelector('.fw-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'del') { items = items.slice(1); draw('Left: React matched new row 0 (Lamp) to old row 0, so Lamp kept Mug\'s input and its note. Right: the Mug row was removed and the others kept their own inputs.'); }
      if (b.dataset.a === 'rev') { items = items.slice().reverse(); draw('Left: the names moved but the inputs stayed where they were. Right: whole rows moved, inputs included.'); }
      if (b.dataset.a === 'reset') { items = ITEMS.slice(); rA.unmount(); rB.unmount(); rA = window.ReactDOM.createRoot(w.querySelector('.fw-keysA')); rB = window.ReactDOM.createRoot(w.querySelector('.fw-keysB')); draw(''); }
    });
    draw('');
  });

  // ---- who re-renders when a context value changes
  add('react-context', 'fw-ctx-renders', 'Count the re-renders', 'Under the hood', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Provider value <select class="fw-ctxmode"><option value="inline">value={{ theme, toggle }} (inline)</option><option value="memo">useMemo(() => ({ theme, toggle }), [theme])</option></select></label></div><div class="fw-two"><div class="fw-stage fw-ctxstage"></div><table class="fw-ctxtable"><tbody></tbody></table></div><p class="muted fw-ctxnote"></p>');
    var R = react(); if (!R) return;
    var counts, sel = w.querySelector('.fw-ctxmode'), tb = w.querySelector('tbody'), note = w.querySelector('.fw-ctxnote');
    var ROWS = [['App', 'owns theme + an unrelated counter'], ['ThemedButton', 'reads the context, not memo'], ['Logo', 'memo, reads the context'], ['Sidebar', 'memo, does not read the context']];
    var Ctx = R.createContext(null);
    function bump(n) { counts[n] = (counts[n] || 0) + 1; }
    var ThemedButton = function () { bump('ThemedButton'); var c = R.useContext(Ctx); return R.createElement('button', { type: 'button', onClick: c.toggle }, 'Theme: ' + c.theme); };
    var Logo = R.memo(function () { bump('Logo'); var c = R.useContext(Ctx); return R.createElement('span', { className: 'pill' }, c.theme === 'dark' ? '🌙 logo' : '☀️ logo'); });
    var Sidebar = R.memo(function () { bump('Sidebar'); return R.createElement('small', null, 'Sidebar'); });
    function App(props) {
      bump('App');
      var t = R.useState('light'), theme = t[0], setTheme = t[1];
      var n = R.useState(0), clicks = n[0], setClicks = n[1];
      var toggle = R.useCallback(function () { setTheme(function (x) { return x === 'light' ? 'dark' : 'light'; }); }, []);
      var memoValue = R.useMemo(function () { return { theme: theme, toggle: toggle }; }, [theme, toggle]);
      var value = props.mode === 'memo' ? memoValue : { theme: theme, toggle: toggle };
      R.useEffect(function () { show(); });
      return R.createElement(Ctx.Provider, { value: value }, R.createElement('div', { className: 'fw-col' },
        R.createElement('button', { type: 'button', onClick: function () { setClicks(clicks + 1); } }, 'Unrelated App state: ' + clicks),
        R.createElement(ThemedButton), R.createElement(Logo), R.createElement(Sidebar)));
    }
    function show() {
      tb.innerHTML = '<tr><th>Component</th><th>Renders</th></tr>' + ROWS.map(function (r) { return '<tr><td><b>' + r[0] + '</b><br><small class="muted">' + esc(r[1]) + '</small></td><td><span class="pill">' + (counts[r[0]] || 0) + '</span></td></tr>'; }).join('');
      note.textContent = sel.value === 'inline' ? 'Inline value: every App render makes a new object, so Logo re-renders even when only the unrelated counter changed, despite memo.' : 'Memoised value: the unrelated counter no longer reaches Logo or Sidebar. Only a theme change re-renders the context readers.';
    }
    var root = window.ReactDOM.createRoot(w.querySelector('.fw-ctxstage'));
    function start() { counts = {}; root.render(R.createElement(App, { mode: sel.value, key: sel.value })); }
    sel.addEventListener('change', start); start();
  });
  // ---- error boundary and Suspense
  add('react-patterns', 'fw-boundary', 'Contain a crash, wait with Suspense', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><button type="button" data-a="crash">Break the chart widget</button><button type="button" data-a="load">Load the report (lazy, 1.5 s)</button><button type="button" data-a="reset">Reset</button></div><div class="fw-two"><div class="fw-stage fw-bstage"></div><pre class="fw-code fw-ops fw-blog"></pre></div>');
    var R = react(); if (!R) return;
    var logEl = w.querySelector('.fw-blog'), lines = [];
    function log(t) { lines.push(t); logEl.textContent = lines.slice(-10).join('\n'); }
    class Boundary extends R.Component {
      constructor(p) { super(p); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error: error }; }
      componentDidCatch(error) { log('ErrorBoundary caught: ' + error.message); }
      render() { return this.state.error ? R.createElement('div', { className: 'pill no' }, '⚠ Chart unavailable. The rest of the page still works.') : this.props.children; }
    }
    function Chart(p) { if (p.broken) throw new Error('Cannot read properties of undefined (reading "map")'); return R.createElement('div', { className: 'pill ok' }, '📈 Sales chart'); }
    var reportPromise = null, Report = null;
    function makeLazy() { return R.lazy(function () { log('Suspense: loading the Report chunk…'); return new Promise(function (res) { setTimeout(function () { log('Report chunk arrived; Suspense swaps the fallback out.'); res({ default: function () { return R.createElement('div', { className: 'pill ok' }, '📄 Quarterly report'); } }); }, 1500); }); }); }
    function Page(p) {
      return R.createElement('div', { className: 'fw-col' },
        R.createElement('b', null, 'Dashboard'),
        R.createElement(Boundary, { key: p.gen }, R.createElement(Chart, { broken: p.broken })),
        p.showReport ? R.createElement(R.Suspense, { fallback: R.createElement('i', null, '⏳ Loading report…') }, R.createElement(Report)) : R.createElement('small', { className: 'muted' }, 'Report not opened'),
        R.createElement('small', null, 'Sidebar, menu and footer keep working.'));
    }
    var root = window.ReactDOM.createRoot(w.querySelector('.fw-bstage'), { onCaughtError: function () {} }), st = { broken: false, showReport: false, gen: 0 };
    function draw() { root.render(R.createElement(Page, st)); }
    w.querySelector('.fw-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'crash') { st.broken = true; log('Chart throws during render…'); }
      if (b.dataset.a === 'load') { if (!st.showReport) { Report = makeLazy(); st.showReport = true; } }
      if (b.dataset.a === 'reset') { st = { broken: false, showReport: false, gen: st.gen + 1 }; lines = []; log('Reset.'); }
      draw();
    });
    log('Without a boundary, one throwing component unmounts the whole app.'); draw();
  });
})();
