// Chapter 5 · widgets: what a transpiler outputs for different targets, and what each production optimisation saves
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }

  var SNIPS = {
    opt: { label: 'Optional chaining and ??', src: "const city = user?.address?.city ?? 'Unknown';", out: {
      es2022: "const city = user?.address?.city ?? 'Unknown';",
      es2019: "var _a, _b;\nconst city = (_b = (_a = user == null ? void 0 : user.address) == null ? void 0 : _a.city) != null ? _b : 'Unknown';",
      es5: "var _a, _b;\nvar city = (_b = (_a = user === null || user === void 0 ? void 0 : user.address) === null || _a === void 0 ? void 0 : _a.city) !== null && _b !== void 0 ? _b : 'Unknown';" } },
    ts: { label: 'TypeScript types', src: "interface Item { price: number; qty: number }\nexport function total(items: Item[]): number {\n  return items.reduce((s, i) => s + i.price * i.qty, 0);\n}", out: {
      es2022: "export function total(items) {\n  return items.reduce((s, i) => s + i.price * i.qty, 0);\n}",
      es2019: "export function total(items) {\n  return items.reduce((s, i) => s + i.price * i.qty, 0);\n}",
      es5: "export function total(items) {\n  return items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);\n}" } },
    jsx: { label: 'JSX', src: "export const Badge = ({ n }) => <span className=\"badge\">{n} items</span>;", out: {
      es2022: "import { jsxs } from \"react/jsx-runtime\";\nexport const Badge = ({ n }) => /* @__PURE__ */ jsxs(\"span\", { className: \"badge\", children: [n, \" items\"] });",
      es2019: "import { jsxs } from \"react/jsx-runtime\";\nexport const Badge = ({ n }) => /* @__PURE__ */ jsxs(\"span\", { className: \"badge\", children: [n, \" items\"] });",
      es5: "import { jsxs } from \"react/jsx-runtime\";\nexport var Badge = function (_a) {\n  var n = _a.n;\n  return /* @__PURE__ */ jsxs(\"span\", { className: \"badge\", children: [n, \" items\"] });\n};" } },
    cls: { label: 'Class private fields', src: "class Cart {\n  #items = [];\n  add(i) { this.#items.push(i); }\n}", out: {
      es2022: "class Cart {\n  #items = [];\n  add(i) { this.#items.push(i); }\n}",
      es2019: "var _items;\nclass Cart {\n  constructor() { __privateAdd(this, _items, []); }\n  add(i) { __privateGet(this, _items).push(i); }\n}\n_items = new WeakMap();\n// + 12 lines of __privateAdd / __privateGet helpers",
      es5: "var _items = new WeakMap();\nvar Cart = /** @class */ (function () {\n  function Cart() { _items.set(this, []); }\n  Cart.prototype.add = function (i) { _items.get(this).push(i); };\n  return Cart;\n}());\n// + helpers, and WeakMap itself needs a polyfill on very old browsers" } }
  };
  add('transpilers', 'fw-transpile', 'Same code, three targets', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row"><label>Snippet <select data-s></select></label><label>Target <select data-t><option value="es2022">ES2022 (modern browsers)</option><option value="es2019">ES2019 (about 2019 browsers)</option><option value="es5">ES5 (IE11 era)</option></select></label></div>' +
      '<div class="fw-eco"><div><h5 class="fw-h5">You write</h5><pre class="fw-code" data-in></pre></div><div><h5 class="fw-h5">Transpiler output</h5><pre class="fw-code" data-out></pre><p class="muted" data-n></p></div></div>';
    var ss = w.querySelector('[data-s]'), ts = w.querySelector('[data-t]');
    Object.keys(SNIPS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = SNIPS[k].label; ss.appendChild(o); });
    ts.value = 'es2019';
    function draw() {
      var s = SNIPS[ss.value], out = s.out[ts.value];
      w.querySelector('[data-in]').textContent = s.src; w.querySelector('[data-out]').textContent = out;
      var grow = Math.round((out.length / s.src.length - 1) * 100);
      w.querySelector('[data-n]').textContent = ss.value === 'ts' ? 'Types are simply erased: they never reach the runtime.' : grow > 5 ? 'Output is ' + grow + '% longer than the input: lowering syntax costs bytes.' : 'Nothing to lower: the target understands this syntax.';
    }
    w.addEventListener('change', draw); draw();
  });

  var STEPS = [
    { k: 'prod', label: 'Production mode (drop dev-only code)', f: 0.62 },
    { k: 'min', label: 'Minify', f: 0.55 },
    { k: 'shake', label: 'Tree shaking', f: 0.8 },
    { k: 'split', label: 'Code splitting (lazy admin + charts)', f: 0.58, entryOnly: true },
    { k: 'gz', label: 'Brotli compression on the CDN', f: 0.27, wire: true }
  ];
  add('prodbuild', 'fw-build-size', 'What each optimisation saves', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<p class="muted">A dashboard app. Start from a development build and switch on each production step.</p><div class="fw-checks"></div><div class="fw-bars"></div><p class="fw-dbg-note"></p>';
    var box = w.querySelector('.fw-checks'), bars = w.querySelector('.fw-bars'), note = w.querySelector('.fw-dbg-note');
    STEPS.forEach(function (s) { var l = document.createElement('label'); l.innerHTML = '<input type="checkbox" data-k="' + s.k + '"> '; l.appendChild(document.createTextNode(s.label)); box.appendChild(l); });
    function draw() {
      var size = 3400, on = {};
      box.querySelectorAll('input').forEach(function (i) { on[i.dataset.k] = i.checked; });
      STEPS.forEach(function (s) { if (on[s.k]) size *= s.f; });
      var mbps = 1.6, secs = (size * 8 / 1000 / mbps).toFixed(1), max = 3400;
      bars.innerHTML = '<div class="fw-bar"><span style="width:' + Math.max(2, size / max * 100) + '%"></span></div><div class="row"><b>' + Math.round(size) + ' kB</b> sent for the first page · about <b>' + secs + ' s</b> to download on a slow 4G phone (1.6 Mbps)</div>';
      var all = STEPS.every(function (s) { return on[s.k]; });
      note.innerHTML = all ? 'From 3.4 MB to about ' + Math.round(size) + ' kB: the same app, ' + Math.round(3400 / size) + '× smaller on the wire.' : 'Development builds keep warnings, readable names and everything in one file, which is what you want while coding and the opposite of what users need.';
    }
    w.addEventListener('change', draw); draw();
  });
})();
