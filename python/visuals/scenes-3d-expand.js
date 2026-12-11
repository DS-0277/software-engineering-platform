/* Python course: 3D scenes for the expansion lessons (Three.js via scene3d() in kit.js) */
(function () {
  'use strict';

  var INK = 0x4f46e5, SOFT = 0x8f87ff, OK = 0x0f7b55, BAD = 0xc0352b, GOLD = 0xc98a00;
  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 2.7 deque: a tunnel open at both ends ---- */
  reg('deque-3d', function (host) {
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 18, lookY: 0, rotX: 0.3, hint: 'Drag to turn · both ends of the tunnel are open' });
    host.appendChild(out);
    if (!S) return;
    var GAP = 1.45, items = [], next = 0, maxlen = null;
    var letters = 'abcdefghijklmnopqrstuvwxyz';
    var tunnel = S.box(GAP * 8 + 1, 1.7, 1.7, 0x9aa3c7, 0.3);
    S.label('left end', [-(GAP * 4), 1.4, 0], 'small');
    S.label('right end', [GAP * 4, 1.4, 0], 'small');
    var capLabel = S.label('', [0, -1.5, 0], 'small');
    function xAt(i, n) { return (i - (n - 1) / 2) * GAP; }
    function make(v) {
      var m = S.box(1.1, 1.1, 1.1, SOFT);
      var L = S.label(v, [0, 0, 0]); L.follow = m; L.offset = new S.THREE.Vector3(0, 0, 0.65);
      return { mesh: m, label: L, v: v };
    }
    function layout() { items.forEach(function (b, i) { S.moveTo(b.mesh, xAt(i, items.length), 0, 0, 450); }); }
    function drop(b, side) {
      b.mesh.material.color.setHex(BAD);
      S.moveTo(b.mesh, side * (GAP * 4 + 2.5), -0.5, 0, 450).then(function () { S.root.remove(b.mesh); b.label.remove(); });
    }
    function show(line, result) {
      out.textContent = line + (result !== undefined ? '   →  ' + result : '') + '\nd = deque([' + items.map(function (b) { return "'" + b.v + "'"; }).join(', ') + ']' + (maxlen ? ', maxlen=' + maxlen : '') + ')' +
        (line.indexOf('popleft') === 0 || line.indexOf('appendleft') === 0 ? '\nO(1): nothing else moves in memory. With a list, insert(0, x) or pop(0) would shift every item.' : '');
    }
    function add(left) {
      if (items.length >= 8 && !maxlen) { out.textContent = 'This demo tunnel holds 8 items. Pop some first.'; return; }
      var v = letters[next++ % 26];
      var b = make(v);
      b.mesh.position.set(left ? -(GAP * 4 + 2.5) : GAP * 4 + 2.5, 0, 0);
      b.mesh.material.color.setHex(OK);
      setTimeout(function () { if (b.mesh.material) b.mesh.material.color.setHex(SOFT); }, 600);
      if (left) items.unshift(b); else items.push(b);
      var dropped = null;
      if (maxlen && items.length > maxlen) { dropped = left ? items.pop() : items.shift(); drop(dropped, left ? 1 : -1); }
      layout();
      show((left ? 'd.appendleft(' : 'd.append(') + "'" + v + "')" + (dropped ? "   # full, so '" + dropped.v + "' falls out of the " + (left ? 'right' : 'left') + ' end' : ''));
    }
    function pop(left) {
      if (!items.length) { show(left ? 'd.popleft()' : 'd.pop()', 'IndexError: pop from an empty deque'); return; }
      var b = left ? items.shift() : items.pop();
      drop(b, left ? -1 : 1);
      layout();
      show(left ? 'd.popleft()' : 'd.pop()', "'" + b.v + "'");
    }
    function reset() {
      items.forEach(function (b) { S.root.remove(b.mesh); b.label.remove(); });
      items = []; next = 0;
      ['a', 'b', 'c'].forEach(function () { var b = make(letters[next++]); items.push(b); });
      items.forEach(function (b, i) { b.mesh.position.set(xAt(i, items.length), 0, 0); });
      capLabel.set(maxlen ? 'maxlen = ' + maxlen : 'no maxlen');
      show('d = deque(["a", "b", "c"]' + (maxlen ? ', maxlen=' + maxlen : '') + ')');
    }
    var capBtn = btn('maxlen = 4: off', function () { maxlen = maxlen ? null : 4; capBtn.textContent = 'maxlen = 4: ' + (maxlen ? 'on' : 'off'); reset(); });
    [['appendleft', function () { add(true); }], ['popleft()', function () { pop(true); }], ['append', function () { add(false); }], ['pop()', function () { pop(false); }]].forEach(function (b) { row.appendChild(btn(b[0], b[1])); });
    row.appendChild(capBtn);
    row.appendChild(resetBtn(reset));
    reset();
  });
})();
