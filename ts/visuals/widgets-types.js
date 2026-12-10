/* TypeScript course, Chapter 2 widgets: unions, narrowing, tagged unions, union vs intersection (3D), enums */
(function () {
  'use strict';

  /* ---- 2.2 what can you do with a union? ---- */
  regCards('union-cards', [
    { code: 'function f(x: string | number) {\n  return x.toString();\n}', ok: true, why: 'Both string and number have toString, so it is allowed.' },
    { code: 'function f(x: string | number) {\n  return x.length;\n}', ok: false, why: 'Numbers have no length. Narrow with typeof first.' },
    { code: 'type Dir = "up" | "down";\nlet d = "up";\nconst e: Dir = d;', ok: false, why: 'let widened d to string, and string is not a Dir.' },
    { code: 'type Dir = "up" | "down";\nconst d = "up";\nconst e: Dir = d;', ok: true, why: 'A const keeps the literal type "up".' },
    { code: 'function f(x: string[] | number[]) {\n  return x.length;\n}', ok: true, why: 'Both array types have length.' },
    { code: 'let v: number | undefined;\nconst n: number = v ?? 0;', ok: true, why: '?? removes undefined from the type.' }
  ]);

  /* ---- 2.3 narrowing, step by step ---- */
  reg('narrowing-stepper', function (host) {
    var steps = [
      { line: 1, type: 'string | number | null', note: 'The parameter starts as the full union.' },
      { line: 2, type: 'string | number | null', note: 'The check itself: TypeScript is about to split the paths.' },
      { line: 3, type: 'null', note: 'Inside <code>if (value === null)</code>, only <b>null</b> is possible.' },
      { line: 5, type: 'string | number', note: 'Back outside: the null case returned, so null is <b>gone</b> for the rest of the function.' },
      { line: 6, type: 'number', note: 'Inside <code>typeof value === "number"</code>: a <b>number</b>, so <code>toFixed</code> is allowed.' },
      { line: 8, type: 'string', note: 'Both other cases returned: only <b>string</b> is left, so <code>toUpperCase</code> is allowed.' }
    ];
    stepper(host, {
      code: [
        'function show(value: string | number | null) {',
        '  if (value === null) {',
        '    return "nothing";',
        '  }',
        '  if (typeof value === "number") {',
        '    return value.toFixed(2);',
        '  }',
        '  return value.toUpperCase();',
        '}'
      ],
      steps: steps,
      render: function (box, st) {
        var all = ['string', 'number', 'null'];
        var row = el('div', { class: 'w-row', style: 'flex-wrap:wrap;gap:8px;margin-top:4px' });
        all.forEach(function (t) {
          var on = st.type.split(' | ').indexOf(t) !== -1;
          row.appendChild(el('span', {
            text: t,
            style: 'padding:8px 14px;border-radius:999px;font:700 16px var(--mono);border:2px solid ' + (on ? '#3178c6' : '#d4d8e8') +
              ';background:' + (on ? '#e8f1fb' : '#f5f6fa') + ';color:' + (on ? '#1d2233' : '#b0b6c8') + (on ? '' : ';text-decoration:line-through')
          }));
        });
        box.appendChild(el('div', { class: 'w-note', text: 'The type of value here:' }));
        box.appendChild(el('div', { class: 'w-out', text: st.type }));
        box.appendChild(row);
      }
    });
  });

  reg('narrowing-lab', function (host) {
    typeLab(host, {
      code: 'declare const input: string | number | boolean | null;\n\nconst a = typeof input === "string" ? input : "no";\nconst b = input !== null && typeof input !== "boolean" ? input : 0;\nconst c = input ?? "default";',
      note: 'declare const makes a variable with a type but no value, handy for experiments. Try other checks.',
      presets: [
        { label: 'in / instanceof', code: 'type Fish = { swim(): void };\ntype Bird = { fly(): void };\ndeclare const pet: Fish | Bird;\nconst f = "swim" in pet ? pet : null;\n\ndeclare const when: Date | string;\nconst d = when instanceof Date ? when : new Date(when);' },
        { label: 'filter guard', code: 'const list = [1, null, 2, undefined, 3];\nconst kept = list.filter((x) => x != null);\nconst strict = list.filter((x): x is number => typeof x === "number");' }
      ]
    });
  });

  /* ---- 2.4 a tagged union as a state machine ---- */
  reg('state-machine', function (host) {
    var STATES = {
      idle: { x: 90, y: 70, obj: '{ status: "idle" }' },
      loading: { x: 300, y: 70, obj: '{ status: "loading" }' },
      success: { x: 520, y: 34, obj: '{ status: "success", data: ["a", "b"] }' },
      error: { x: 520, y: 120, obj: '{ status: "error", error: "offline" }' }
    };
    var MOVES = {
      idle: [['fetch', 'loading']],
      loading: [['succeed', 'success'], ['fail', 'error']],
      success: [['refresh', 'loading'], ['reset', 'idle']],
      error: [['retry', 'loading'], ['reset', 'idle']]
    };
    var cur = 'idle';
    var svgBox = el('div');
    var buttons = el('div', { class: 'w-row' });
    var objBox = el('pre', { class: 'w-code' });
    var note = el('div', { class: 'w-note' });
    host.appendChild(svgBox); host.appendChild(buttons); host.appendChild(objBox); host.appendChild(note);
    function draw() {
      var s = '';
      function path(d) { return '<path d="' + d + '" fill="none" stroke="#b7bde0" stroke-width="3" marker-end="url(#ah)"/>'; }
      s += path('M160 92 L224 92');                                   // idle -> loading
      s += path('M370 84 L444 56');                                   // loading -> success
      s += path('M370 100 L444 136');                                 // loading -> error
      s += path('M520 30 C 470 -8, 140 -8, 100 66');                  // success -> idle (reset)
      s += path('M450 160 C 400 178, 330 160, 312 118');              // error -> loading (retry)
      s += '<text x="300" y="14" text-anchor="middle" font-size="13" fill="#8d95b8">reset</text>';
      s += '<text x="372" y="178" text-anchor="middle" font-size="13" fill="#8d95b8">retry</text>';
      Object.keys(STATES).forEach(function (k) {
        var st = STATES[k], on = k === cur;
        s += '<rect x="' + (st.x - 70) + '" y="' + st.y + '" width="140" height="44" rx="22" fill="' + (on ? '#3178c6' : '#fff') + '" stroke="#3178c6" stroke-width="3"/>';
        s += '<text x="' + st.x + '" y="' + (st.y + 29) + '" text-anchor="middle" font-family="monospace" font-weight="700" font-size="17" fill="' + (on ? '#fff' : '#1d2233') + '">' + k + '</text>';
      });
      svgBox.innerHTML = D.svg(640, 180, s);
      buttons.innerHTML = '';
      MOVES[cur].forEach(function (m) {
        buttons.appendChild(el('button', { class: 'btn small primary', type: 'button', text: m[0] + ' →', onclick: function () { cur = m[1]; draw(); } }));
      });
      objBox.textContent = 'const state: RequestState = ' + STATES[cur].obj + ';';
      note.innerHTML = cur === 'success' ? 'Only here does <code>data</code> exist. TypeScript will not let you read it in any other state.'
        : cur === 'error' ? 'Only here does <code>error</code> exist.'
          : cur === 'loading' ? 'No data and no error: there is nothing to show yet, and the type says so.'
            : 'The starting state. Press a button to move: only the moves that make sense are offered.';
    }
    draw();
  });

  /* ---- 2.5 union versus intersection, in 3D ---- */
  reg('venn-3d', function (host) {
    var mode = 'union';
    var row = el('div', { class: 'w-row' });
    var bU = el('button', { class: 'btn small primary', type: 'button', text: 'Named | Aged  (union)' });
    var bI = el('button', { class: 'btn small', type: 'button', text: 'Named & Aged  (intersection)' });
    row.appendChild(bU); row.appendChild(bI);
    host.appendChild(row);
    var S = scene3d(host, { distance: 12.5, lookY: 0, rotX: 0.95, hint: 'Drag to turn · each little ball is one object value' });
    var info = el('div', { class: 'w-msg' });
    var props = el('pre', { class: 'w-code' });
    host.appendChild(info); host.appendChild(props);
    if (!S) return;
    var THREE = S.THREE;
    function disc(x, color) {
      var m = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.5, 48), S.mat(color, 0.25).clone());
      m.material.depthWrite = false;
      m.position.set(x, 0, 0);
      S.root.add(m);
      return m;
    }
    var A = disc(-1.6, 0x22a06b), B = disc(1.6, 0x3178c6);
    S.label('Named: { name: string }', [-2.4, 0.5, -3.3], 'accent');
    S.label('Aged: { age: number }', [2.4, 0.5, 3.3], 'accent');
    // value balls: [x, z, has name, has age, label]
    var VALUES = [
      [-3.1, 1.4, true, false, '{ name }'], [-3.4, -1.3, true, false, '{ name, pop }'],
      [3.1, 1.4, false, true, '{ age }'], [3.4, -1.3, false, true, '{ age, kg }'],
      [0, 1.2, true, true, '{ name, age }'], [0, -1.2, true, true, '{ name, age, id }']
    ];
    var balls = VALUES.map(function (v) {
      var m = S.sphere(0.32, 0xffffff);
      m.position.set(v[0], 0.6, v[1]);
      m.userData.v = v;
      var L = S.label(v[4], [0, 0, 0], 'small');
      L.follow = m; L.offset = new THREE.Vector3(0, -0.55, 0);
      return m;
    });
    function apply() {
      bU.className = 'btn small' + (mode === 'union' ? ' primary' : '');
      bI.className = 'btn small' + (mode === 'inter' ? ' primary' : '');
      var n = 0;
      balls.forEach(function (m) {
        var v = m.userData.v;
        var inside = mode === 'union' ? (v[2] || v[3]) : (v[2] && v[3]);
        if (inside) n++;
        m.material.color.setHex(inside ? 0xf59e0b : 0xd1d5db);
        S.tween(400, function (t) { var y = 0.6 + (inside ? 1 : 0) * Math.sin(t * Math.PI) * 0.8; m.position.y = y; });
      });
      A.material.opacity = mode === 'union' ? 0.35 : 0.12;
      B.material.opacity = mode === 'union' ? 0.35 : 0.12;
      if (mode === 'union') {
        info.className = 'w-msg ok';
        info.textContent = 'Named | Aged: ' + n + ' of the 6 values fit (anything in either circle). A bigger set, but...';
        props.textContent = '// properties you can use WITHOUT narrowing:\n//   (none: a Named might have no age, an Aged might have no name)';
      } else {
        info.className = 'w-msg ok';
        info.textContent = 'Named & Aged: only ' + n + ' of the 6 values fit (the overlap). A smaller set, but...';
        props.textContent = '// properties you can use:\n//   name: string\n//   age: number';
      }
    }
    bU.addEventListener('click', function () { mode = 'union'; apply(); });
    bI.addEventListener('click', function () { mode = 'inter'; apply(); });
    apply();
  });

  /* ---- 2.6 what does an enum become? ---- */
  reg('compile-lab-enum', function (host) {
    compileLab(host, { code: [
      'enum Direction { Up, Down }',
      '',
      'enum Status { Active = "ACTIVE", Closed = "CLOSED" }',
      '',
      'const Size = { Small: "S", Large: "L" } as const;',
      'type Size = (typeof Size)[keyof typeof Size];',
      '',
      'const s: Size = "S";',
      'console.log(Direction.Up, Status.Active, s);'
    ].join('\n') });
  });
})();
