/* TypeScript course, Chapter 3 widgets: access modifiers, the class tree in 3D, method lookup, fluent chains */
(function () {
  'use strict';

  regCards('access-cards', [
    { code: 'class A {\n  private x = 1;\n}\nnew A().x;', ok: false, why: 'private members can only be used inside the class.' },
    { code: 'class A {\n  protected x = 1;\n}\nclass B extends A {\n  show() { return this.x; }\n}', ok: true, why: 'protected members are visible in subclasses.' },
    { code: 'class A {\n  protected x = 1;\n}\nnew A().x;', ok: false, why: 'protected is still hidden from code outside the class family.' },
    { code: 'class A {\n  readonly id = 1;\n  change() { this.id = 2; }\n}', ok: false, why: 'readonly fields can only be set in the declaration or the constructor.' },
    { code: 'class A {\n  constructor(private n: number) {}\n  get() { return this.n; }\n}', ok: true, why: 'A parameter property: n is a private field.' },
    { code: 'class A {\n  #secret = 1;\n  peek(other: A) { return other.#secret; }\n}', ok: true, why: 'A class may read the #private fields of any object of the same class.' }
  ]);

  /* ---- 3.2 a class hierarchy in 3D: where does each method come from? ---- */
  reg('class-tree-3d', function (host) {
    var CLASSES = {
      Animal: { parent: null, pos: [0, 3.2, 0], methods: ['describe', 'speak', 'eat'], color: 0x8f87ff },
      Dog: { parent: 'Animal', pos: [-3.2, 0.6, 0], methods: ['speak', 'fetch'], color: 0x3178c6 },
      Cat: { parent: 'Animal', pos: [3.2, 0.6, 0], methods: ['speak'], color: 0x22a06b },
      Puppy: { parent: 'Dog', pos: [-3.2, -2.2, 0], methods: ['speak'], color: 0x60a5fa }
    };
    var objSel = el('select', { class: 'w-select' });
    ['Puppy', 'Dog', 'Cat', 'Animal'].forEach(function (c) { objSel.appendChild(el('option', { value: c, text: 'new ' + c + '()' })); });
    var methSel = el('select', { class: 'w-select' });
    ['speak', 'describe', 'eat', 'fetch'].forEach(function (m) { methSel.appendChild(el('option', { value: m, text: '.' + m + '()' })); });
    methSel.value = 'describe';
    var btn = el('button', { class: 'btn small primary', type: 'button', text: 'Call it' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Object:' }), objSel, el('span', { class: 'w-label', text: 'Method:' }), methSel, btn]));
    var S = scene3d(host, { distance: 15, lookY: 0.4, hint: 'Drag to turn · a call starts at the object\'s own class and walks up until it finds the method' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    if (!S) return;
    var THREE = S.THREE;
    var boxes = {};
    Object.keys(CLASSES).forEach(function (name) {
      var c = CLASSES[name];
      var m = S.box(2.6, 1.1, 1.1, c.color);
      m.position.set(c.pos[0], c.pos[1], c.pos[2]);
      boxes[name] = m;
      S.label(name, [c.pos[0], c.pos[1], c.pos[2] + 0.7], 'accent');
      S.label(c.methods.join(' · '), [c.pos[0], c.pos[1] - 0.95, c.pos[2]], 'small');
      if (c.parent) {
        var p = CLASSES[c.parent].pos;
        S.arrow([c.pos[0], c.pos[1] + 0.6, 0], [p[0], p[1] - 0.6, 0], 0x9aa3c7);
      }
    });
    var ball = S.sphere(0.35, 0xf59e0b);
    ball.visible = false;
    var run = 0;
    function call() {
      var my = ++run;
      var cls = objSel.value, meth = methSel.value;
      Object.keys(boxes).forEach(function (k) { boxes[k].material.emissive.setHex(0); boxes[k].scale.set(1, 1, 1); });
      var path = [], c = cls, found = null;
      while (c) { path.push(c); if (CLASSES[c].methods.indexOf(meth) !== -1) { found = c; break; } c = CLASSES[c].parent; }
      ball.visible = true;
      var start = CLASSES[path[0]].pos;
      ball.position.set(start[0], start[1] + 0.9, 0.9);
      msg.className = 'w-msg';
      msg.textContent = 'Looking for ' + meth + '() on ' + cls + '…';
      var i = 0;
      (function step() {
        if (my !== run) return;
        var here = path[i];
        var pos = CLASSES[here].pos;
        S.moveTo(ball, pos[0], pos[1] + 0.9, 0.9, 450).then(function () {
          if (my !== run) return;
          var hit = here === found;
          boxes[here].material.emissive.setHex(hit ? 0x0b5d3b : 0x3a3f8f);
          if (hit) {
            S.tween(500, function (t) { var s = 1 + Math.sin(t * Math.PI) * 0.15; boxes[here].scale.set(s, s, s); });
            msg.className = 'w-msg ok';
            msg.textContent = found === cls
              ? '✓ ' + cls + ' has its own ' + meth + '(), so that one runs.'
              : '✓ ' + cls + ' has no ' + meth + '() of its own; it was found in ' + found + ', ' + (path.length - 1) + ' step' + (path.length > 2 ? 's' : '') + ' up the chain.';
            return;
          }
          i++;
          if (i < path.length) { setTimeout(step, 150); return; }
          msg.className = 'w-msg bad';
          msg.textContent = '✕ No class in the chain has ' + meth + '(). TypeScript reports this before the code runs: Property \'' + meth + '\' does not exist on type \'' + cls + '\'.';
        });
      })();
    }
    btn.addEventListener('click', call);
    call();
  });

  /* ---- 3.4 the fluent chain, step by step ---- */
  reg('fluent-stepper', function (host) {
    var lines = ['new PagedQuery()', '  .select("id", "name")', '  .from("users")', '  .where("active = 1")', '  .page(2)', '  .build();'];
    var parts = ['', 'SELECT id, name', 'SELECT id, name FROM users', 'SELECT id, name FROM users WHERE active = 1', 'SELECT id, name FROM users WHERE active = 1 LIMIT 10 OFFSET 20', 'SELECT id, name FROM users WHERE active = 1 LIMIT 10 OFFSET 20'];
    var types = ['PagedQuery', 'PagedQuery (select returns this)', 'PagedQuery (from returns this)', 'PagedQuery (where returns this)', 'PagedQuery (page returns this)', 'string (build returns the text)'];
    stepper(host, {
      code: lines,
      steps: lines.map(function (l, i) {
        return { line: i + 1, note: i === 0 ? 'A new builder: no parts yet.' : i === 5 ? '<code>build()</code> finally returns a <b>string</b>, ending the chain.' : 'This call adds a part and returns <b>the same object</b>, so the next call can follow.', i: i };
      }),
      render: function (box, st) {
        box.appendChild(el('div', { class: 'w-note', text: 'Type at this point:' }));
        box.appendChild(el('div', { class: 'w-out', text: types[st.i] }));
        box.appendChild(el('div', { class: 'w-note', text: 'Text so far:' }));
        box.appendChild(el('div', { class: 'w-out', text: parts[st.i] || '(empty)' }));
      }
    });
  });
})();
