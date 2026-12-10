/* Python course, Chapter 5 widgets: MRO explorer, dunder spy, dataclass builder */
(function () {
  'use strict';

  /* ---- 5.2 which method runs? (real Python MRO) ---- */
  reg('mro-explorer', function (host) {
    var presets = {
      'single': 'class Animal:\n    def speak(self): return "..."\n\nclass Dog(Animal):\n    def speak(self): return "woof"\n\nclass Puppy(Dog):\n    pass',
      'diamond': 'class Base:\n    def speak(self): return "Base"\n\nclass Left(Base):\n    def speak(self): return "Left"\n\nclass Right(Base):\n    def speak(self): return "Right"\n\nclass Child(Left, Right):\n    pass',
      'super chain': 'class Base:\n    def speak(self): return "Base"\n\nclass Left(Base):\n    def speak(self): return "Left > " + super().speak()\n\nclass Right(Base):\n    def speak(self): return "Right > " + super().speak()\n\nclass Child(Left, Right):\n    def speak(self): return "Child > " + super().speak()',
      'mixins': 'class Base:\n    def speak(self): return "base"\n\nclass LoudMixin:\n    def speak(self): return super().speak().upper() + "!"\n\nclass Child(LoudMixin, Base):\n    pass'
    };
    var ta = el('textarea', { class: 'w-input', rows: '13', style: 'width:100%;font-family:var(--mono);font-size:14px', spellcheck: 'false' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    Object.keys(presets).forEach(function (k) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: k, onclick: function () { ta.value = presets[k]; go(); } })); });
    var btn = el('button', { class: 'btn small primary', type: 'button', text: 'Find the MRO of the last class' });
    var chain = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(ta);
    host.appendChild(el('div', { class: 'w-row' }, [btn]));
    host.appendChild(chain);
    host.appendChild(out);
    function go() {
      var src = ta.value + '\n\nimport inspect as _i\n_cls = [c for c in list(globals().values()) if _i.isclass(c) and c.__module__ == "__main__"][-1]\n' +
        'print("|".join(c.__name__ + ("*" if "speak" in vars(c) else "") for c in _cls.__mro__))\n' +
        'print(f"{_cls.__name__}().speak() returns {_cls().speak()!r}")';
      out.className = 'w-out'; out.textContent = 'Running…'; chain.innerHTML = '';
      pyRun(src).then(function (res) {
        if (res.error) { out.className = 'w-out err'; out.textContent = pyText(res); return; }
        var lines = (res.logs || []).map(function (l) { return l.text; });
        var names = lines[0].split('|'), firstHit = true;
        names.forEach(function (n, i) {
          var has = /\*$/.test(n), name = n.replace(/\*$/, '');
          var hit = has && firstHit; if (hit) firstHit = false;
          if (i) chain.appendChild(el('span', { text: '→', style: 'font-size:20px' }));
          chain.appendChild(el('div', { class: 'w-obj' + (hit ? ' new' : ''), style: has ? '' : 'opacity:.55', text: name + (has ? '  defines speak' : '') }));
        });
        out.textContent = 'Python searches left to right: the first class that defines speak() wins.\n' + lines[1];
      });
    }
    btn.addEventListener('click', go);
    ta.value = presets.diamond;
    go();
  });

  /* ---- 5.3 spy on the dunder calls Python makes ---- */
  reg('dunder-spy', function (host) {
    var exprs = ['a + 1', '3 * a', 'a == b', 'a < b', 'len(a)', 'a[0]', '2 in a', 'bool(a)', 'str(a)', 'f"{a}"', '[x for x in a]', 'a(5)', 'abs(a)', 'sorted([b, a])'];
    var cls = 'class Spy:\n' +
      '    def __init__(self, name, items):\n        self.name, self.items = name, items\n' +
      '    def _log(self, what, result):\n        print(f"  {self.name}.{what} -> {result!r}")\n        return result\n' +
      '    def __add__(self, o): return self._log(f"__add__({o!r})", Spy(self.name + "+", [x + o for x in self.items]))\n' +
      '    def __rmul__(self, o): return self._log(f"__rmul__({o!r})", Spy(self.name + "*", self.items * o))\n' +
      '    def __eq__(self, o): return self._log(f"__eq__({o.name})", self.items == o.items)\n' +
      '    def __lt__(self, o): return self._log(f"__lt__({o.name})", sum(self.items) < sum(o.items))\n' +
      '    def __len__(self): return self._log("__len__()", len(self.items))\n' +
      '    def __getitem__(self, i): return self._log(f"__getitem__({i!r})", self.items[i])\n' +
      '    def __contains__(self, v): return self._log(f"__contains__({v!r})", v in self.items)\n' +
      '    def __bool__(self): return self._log("__bool__()", bool(self.items))\n' +
      '    def __str__(self): return self._log("__str__()", f"Spy {self.name}")\n' +
      '    def __repr__(self): return f"Spy({self.name})"\n' +
      '    def __iter__(self):\n        self._log("__iter__()", "an iterator")\n        return iter(self.items)\n' +
      '    def __call__(self, x): return self._log(f"__call__({x!r})", [v * x for v in self.items])\n' +
      '    def __abs__(self): return self._log("__abs__()", sum(abs(v) for v in self.items))\n' +
      '    __hash__ = None\n';
    host.appendChild(el('pre', { class: 'w-code', text: 'a = Spy("a", [1, 2, 3])\nb = Spy("b", [4, 5])' }));
    var inp = el('input', { class: 'w-input', style: 'width:260px;font-family:var(--mono)', value: 'a + 1', 'aria-label': 'expression' });
    var row = el('div', { class: 'w-row' });
    exprs.forEach(function (x) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: x, onclick: function () { inp.value = x; go(); } })); });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row' }, [inp, el('button', { class: 'btn small primary', type: 'button', text: 'Evaluate', onclick: function () { go(); } })]));
    host.appendChild(out);
    function go() {
      var src = cls + 'a = Spy("a", [1, 2, 3])\nb = Spy("b", [4, 5])\nprint(">>> " + ' + pyStr(inp.value) + ')\n_r = (' + inp.value + ')\nprint("result:", repr(_r))';
      out.className = 'w-out'; out.textContent = 'Running…';
      pyRun(src).then(function (res) { out.className = 'w-out' + (res.error ? ' err' : ''); out.textContent = pyText(res); });
    }
    go();
  });

  /* ---- 5.5 what does @dataclass generate? ---- */
  reg('dataclass-builder', function (host) {
    var opts = { frozen: false, order: false };
    var row = el('div', { class: 'w-row' });
    Object.keys(opts).forEach(function (k) {
      var cb = el('input', { type: 'checkbox' });
      cb.addEventListener('change', function () { opts[k] = cb.checked; go(); });
      row.appendChild(el('label', null, [cb, ' ' + k + '=True']));
    });
    var code = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-split' }, [code, out]));
    function go() {
      var args = Object.keys(opts).filter(function (k) { return opts[k]; }).map(function (k) { return k + '=True'; }).join(', ');
      var deco = '@dataclass' + (args ? '(' + args + ')' : '');
      var cls = 'from dataclasses import dataclass\n\n' + deco + '\nclass Card:\n    rank: int\n    suit: str = "♠"';
      code.textContent = cls;
      var src = cls + '\n\nmade = sorted(k for k in vars(Card) if k.startswith("__") and k.endswith("__") and callable(vars(Card)[k]) and k not in ("__init_subclass__", "__subclasshook__"))\n' +
        'print("Generated methods:")\nprint("  " + ", ".join(made))\nprint("hashable:", Card.__hash__ is not None)\n' +
        'c = Card(12)\nprint(">>> Card(12)\\n" + repr(c))\nprint(">>> Card(12) == Card(12):", c == Card(12))\n' +
        'try:\n    print(">>> Card(3) < Card(12):", Card(3) < c)\nexcept TypeError as e:\n    print(">>> Card(3) < Card(12): TypeError")\n' +
        'try:\n    c.rank = 1\n    print(">>> c.rank = 1: allowed")\nexcept Exception as e:\n    print(">>> c.rank = 1:", type(e).__name__)';
      out.textContent = 'Running…';
      pyRun(src).then(function (res) { out.className = 'w-out' + (res.error ? ' err' : ''); out.textContent = pyText(res); });
    }
    go();
  });
})();
