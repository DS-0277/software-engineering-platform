/* Pictures and small labs of chapter 29 (made by the course generator). */
(function () {
  'use strict';
  var DESK = window.DESK, el = DESK.el, UX = window.UX, SCREEN = window.SCREEN, BENCH = window.BENCH, STUDIO = window.STUDIO, SCREENS = window.SCREENS, FLOW = window.FLOW, KTINFO = window.KTINFO, KTLAB = window.KTLAB, KT3D = window.KT3D, CHART = window.CHART;
var P = UX.phone;
function bx(t, col, more) { return el('div', { text: t, style: 'background:' + col + ';border:1px solid #7a5637;border-radius:8px;padding:10px;color:#2e241b;box-sizing:border-box;min-width:0;' + (more || '') }); }
function codeBox(t) { return el('pre', { text: t, style: 'margin:10px 0;background:#3a2c20;color:#f3e6cc;border-radius:10px;padding:12px;font:15px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;box-sizing:border-box;max-width:100%' }); }

KT3D.lab('box-3d', { set: 'designstudio', view: { dist: 8.4, y: 1.3, z: 0.6, pitch: 0.42, yaw: 0.35 },
  actors: { margin: ['t_layer', { x: 0, y: 0.25, z: 0.6, s: 1.75, tint: 'gold', tag: 'margin', tagY: 0.25, info: ['margin', 'The distance to the neighbours. Transparent. Belongs outside.'] }],
    border: ['t_layer', { x: 0, y: 0.75, z: 0.6, s: 1.4, tint: 'persimmon', tag: 'border', tagY: 0.25, info: ['border', 'The edge. It has a thickness, a kind and a colour.'] }],
    padding: ['t_layer', { x: 0, y: 1.25, z: 0.6, s: 1.15, tint: 'moss', tag: 'padding', tagY: 0.25, info: ['padding', 'The air inside. The background colour shines through here.'] }],
    content: ['t_layer', { x: 0, y: 1.75, z: 0.6, s: 0.85, tint: 'lake', tag: 'content', tagY: 0.25, info: ['content', 'The text or the picture itself.'] }] },
  scenes: [
    { tab: 'The four layers', start: ['A button, taken apart', 'From the top to the bottom: from the inside to the outside.'], steps: [
      { t: 'Content', p: 'The words "Buy ticket", 90 wide.', do: { content: { idle: 'glow', hop: 0.3 } } },
      { t: 'Padding', p: '20 on the left and right: 130 wide. The colour of the button goes up to here.', do: { content: { idle: 'none' }, padding: { idle: 'glow' } } },
      { t: 'Border', p: '2 on each side: 134 wide.', do: { padding: { idle: 'none' }, border: { idle: 'glow' } } },
      { t: 'Margin', p: '16 of distance to the next thing. You don\'t see it, but it keeps the others away.', do: { border: { idle: 'none' }, margin: { idle: 'glow' } } },
      { t: 'Put together', p: 'This is how the browser lays them into each other.', do: { margin: { idle: 'none' }, border: { y: 0.4 }, padding: { y: 0.55 }, content: { y: 0.7 } } }
    ] },
    { tab: 'Too wide', start: ['"width: 100%" and still too wide', 'An old trap.'], steps: [
      { t: 'The width is only for the content', p: 'Without a special setting, "width" means only the innermost layer.', do: { content: { s: 1.3, y: 1.9 } } },
      { t: 'Padding and border are added', p: '100% + 40 + 4: the box sticks out.', do: { padding: { s: 1.65 }, border: { s: 1.95, idle: 'shake' } }, pop: ['red', 'Flow broken', 'The page can be scrolled sideways. The cure: box-sizing: border-box. Then the width includes padding and border.', 'close', 'I see'] }
    ] }
  ] });

UX.lab('box-flat', function (b) {
  var v = { p: 12, b: 2, m: 16 }, art = el('div', { style: 'width:100%;contain:inline-size;overflow:hidden;background:#ead9b5;border-radius:12px' }), code = codeBox(''), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  function draw() {
    art.replaceChildren(el('div', { style: 'display:flex;flex-direction:column;align-items:center;padding:12px 0' }, [
      el('div', { text: 'the neighbour above', style: 'background:#d3e5d6;border-radius:6px;padding:6px 10px;color:#2e241b' }),
      el('div', { style: 'background:repeating-linear-gradient(45deg,#f0dca8 0 6px,#e6c98a 6px 12px);padding:' + v.m + 'px' }, [el('div', { style: 'background:#b7cf9b;border:' + v.b + 'px solid #b04a1c;padding:' + v.p + 'px' }, [el('div', { text: 'Buy ticket', style: 'width:90px;height:24px;line-height:24px;text-align:center;background:#cfe0ea;color:#2e241b;font:600 16px/24px system-ui,sans-serif' })])]),
      el('div', { text: 'the neighbour below', style: 'background:#d3e5d6;border-radius:6px;padding:6px 10px;color:#2e241b' })]));
    code.textContent = 'button {\n  padding: ' + v.p + 'px;\n  border: ' + v.b + 'px solid #b04a1c;\n  margin: ' + v.m + 'px;\n}';
    var w = 90 + 2 * (v.p + v.b), h = 24 + 2 * (v.p + v.b); say.innerHTML = 'The button is <b>' + w + ' wide and ' + h + ' high</b>. ' + (h >= 44 ? 'Good for a thumb.' : 'Too low for a thumb: at least 44 would be good.') + (v.m < 8 ? ' The neighbours are too close.' : '');
  }
  var row = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:10px 0' }, [['p', 'Padding (green)', 0, 28], ['b', 'Border (red)', 0, 8], ['m', 'Margin (striped)', 0, 32]].map(function (x) { var o = el('b', { text: v[x[0]] }); return el('label', { style: 'display:block' }, [x[1] + ': ', o, el('input', { type: 'range', min: x[2], max: x[3], value: v[x[0]], style: 'width:100%', oninput: function (e) { v[x[0]] = +e.target.value; o.textContent = e.target.value; draw(); } })]); }));
  [row, art, code, say].forEach(function (x) { b.appendChild(x); }); draw();
});

UX.lab('flex-lab', function (b) {
  var v = { d: 'row', j: 'flex-start', a: 'stretch', g: '12px', f: 'none' }, art = el('div', { style: 'width:100%;box-sizing:border-box;min-height:210px;border-radius:12px;background:#ead9b5;padding:12px' }), code = codeBox(''), fig = el('div', { class: 'sf-r', 'aria-live': 'polite' }), rows = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-bottom:12px' });
  var F = { row: 'horizontal', column: 'vertical', 'flex-start': 'at the beginning', center: 'centred', 'space-between': 'gap "Auto"', 'flex-end': 'at the end', stretch: 'the children are set to "fill" across' };
  function draw() {
    art.replaceChildren(el('div', { style: 'display:flex;min-height:186px;flex-direction:' + v.d + ';justify-content:' + v.j + ';align-items:' + v.a + ';gap:' + v.g }, [bx('10:15', '#cfe0ea'), bx('Tern', '#d3e5d6', v.f === 'grow' ? 'flex:1;' : ''), bx('$18', '#f0c9b0')]));
    code.textContent = '.sailing {\n  display: flex;\n  flex-direction: ' + v.d + ';\n  justify-content: ' + v.j + ';\n  align-items: ' + v.a + ';\n  gap: ' + v.g + ';\n}' + (v.f === 'grow' ? '\n.island { flex: 1; }' : '');
    fig.innerHTML = '<b>In Figma:</b> auto layout ' + F[v.d] + ', ' + F[v.j] + ' along the direction, across: ' + F[v.a] + ', gap ' + parseInt(v.g, 10) + (v.f === 'grow' ? ', "Tern" is set to "fill"' : '') + '.' + (v.f === 'grow' && v.j !== 'flex-start' ? ' (The distribution has no effect now: "Tern" takes all the free space.)' : '');
  }
  function seg(l, k, L) { var i = L.map(function (x) { return x[1]; }).indexOf(v[k]), s = UX.seg(L.map(function (x) { return x[0]; }), function (n) { v[k] = L[n][1]; draw(); }, l); rows.appendChild(el('div', {}, [el('div', { text: l, style: 'font-weight:700;margin-bottom:4px' }), s])); return function () { s.go(i); }; }
  var go = [seg('Direction', 'd', [['row', 'row'], ['column', 'column']]), seg('Along it', 'j', [['start', 'flex-start'], ['center', 'center'], ['between', 'space-between'], ['end', 'flex-end']]), seg('Across', 'a', [['stretch', 'stretch'], ['start', 'flex-start'], ['center', 'center']]), seg('Gap', 'g', [['0', '0px'], ['12', '12px'], ['24', '24px']]), seg('"Tern" fills the space', 'f', [['no', 'none'], ['yes', 'grow']])];
  [rows, art, code, fig].forEach(function (x) { b.appendChild(x); }); go.forEach(function (f) { f(); });
});

UX.lab('grid-lab', function (b) {
  var K = [['3 equal', 'repeat(3, 1fr)', 'Three equally wide columns. On a phone, they become very narrow.'], ['Side and main', '200px 1fr', 'A fixed side column, and the rest for the main thing.'], ['1 to 2', '1fr 2fr', 'Shares of the space: one third, two thirds.'], ['As many as fit', 'repeat(auto-fit, minmax(150px, 1fr))', 'Every column at least 150 wide, as many as fit. No media query needed. The most useful line in this lesson.']], v = { k: 3, g: 12, w: 100, big: false };
  var hold = el('div', { style: 'width:100%;contain:inline-size;overflow:hidden' }), code = codeBox(''), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), L = [['Alder', '#cfe0ea'], ['Rowan', '#d3e5d6'], ['Tern', '#f0c9b0'], ['Heron', '#f0dca8'], ['Puffin', '#e8c9cf'], ['Curlew', '#ddd0e3']];
  function draw() {
    hold.replaceChildren(el('div', { style: 'box-sizing:border-box;overflow:hidden;width:' + v.w + '%;background:#ead9b5;border-radius:12px;padding:12px;display:grid;grid-template-columns:' + K[v.k][1] + ';gap:' + v.g + 'px' }, L.map(function (x, i) { return bx(x[0], x[1], 'min-height:64px;overflow-wrap:anywhere;' + (v.big && !i && v.k !== 1 ? 'grid-column:span 2;' : '')); })));
    code.textContent = '.islands {\n  display: grid;\n  grid-template-columns: ' + K[v.k][1] + ';\n  gap: ' + v.g + 'px;\n}' + (v.big && v.k !== 1 ? '\n.first { grid-column: span 2; }' : ''); say.textContent = K[v.k][2];
  }
  var a = UX.seg(K.map(function (x) { return x[0]; }), function (i) { v.k = i; draw(); }, 'Columns'), c = UX.seg(['Normal', 'First one is wide'], function (i) { v.big = !!i; draw(); }, 'First card'), w = el('label', { style: 'display:block;margin:10px 0' }, ['Width of the page', el('input', { type: 'range', min: 40, max: 100, value: 100, style: 'width:100%', oninput: function (e) { v.w = +e.target.value; draw(); } })]);
  [a, el('div', { style: 'height:8px' }), c, w, hold, code, say].forEach(function (x) { b.appendChild(x); }); a.go(3); c.go(0);
});

UX.lab('token-switch', function (b) {
  var T = [['Day', { ground: '#f6ecd8', card: '#e8d9ba', text: '#2e241b', accent: '#17695f', on: '#fff6e6', r: '12px' }], ['Night', { ground: '#1d1914', card: '#322a21', text: '#f1e4cb', accent: '#7cc7b8', on: '#1d1914', r: '12px' }], ['Strong contrast', { ground: '#fdf3df', card: '#fdf3df', text: '#0d0a07', accent: '#0a3d37', on: '#fffaf0', r: '4px' }], ['Summer campaign', { ground: '#fbe3cf', card: '#f6cfae', text: '#4a1f12', accent: '#a5321f', on: '#fff3e8', r: '26px' }]];
  var page = el('div', { style: 'box-sizing:border-box;width:100%;max-width:380px;margin:10px auto;padding:16px;border-radius:14px;border:2px solid #7a5637;background:var(--ground);color:var(--text);transition:background .3s,color .3s;font:16px/1.45 system-ui,sans-serif' }, [el('div', { style: 'background:var(--card);padding:14px;border-radius:var(--r);border:1px solid var(--text)' }, [el('b', { text: 'Tern, 10:15' }), el('div', { text: 'Pier 1, 9 places free' })]), el('div', { text: 'Buy ticket', style: 'margin-top:12px;background:var(--accent);color:var(--on);padding:12px;border-radius:var(--r);text-align:center;font-weight:700' }), el('div', { text: 'Other sailings', style: 'margin-top:12px;color:var(--accent);font-weight:600' })]), code = codeBox(''), say = el('div', { class: 'sf-r', 'aria-live': 'polite' });
  var s = UX.seg(T.map(function (x) { return x[0]; }), function (i) { var v = T[i][1]; Object.keys(v).forEach(function (k) { page.style.setProperty('--' + k, v[k]); }); code.textContent = ':root {\n  --ground: ' + v.ground + ';\n  --card: ' + v.card + ';\n  --text: ' + v.text + ';\n  --accent: ' + v.accent + ';\n  --on-accent: ' + v.on + ';\n  --corner: ' + v.r + ';\n}\n\n/* and this stays as it is: */\nbutton { background: var(--accent); }'; say.innerHTML = '<b>Six values, the whole page.</b> The contrast of the button: ' + SCREEN.contrast(v.on, v.accent).toFixed(1) + ' to 1. Of the text: ' + SCREEN.contrast(v.text, v.ground).toFixed(1) + ' to 1.'; }, 'Theme');
  [s, page, code, say].forEach(function (x) { b.appendChild(x); }); s.go(0);
});

UX.tabs('css-states', {
tabs: [
 ['Normal', P('b frame fill=teal radius=10 pad="14 24"\n  t text "Buy ticket" color=cream weight=700'), '<code>button { background: var(--accent); }</code>', ''],
 ['Hover', P('b frame fill=#0f4f47 radius=10 pad="14 24"\n  t text "Buy ticket" color=cream weight=700'), '<code>button:hover { ... }</code> A mouse is over it. Doesn\'t exist on a phone, so <b>nothing important may only appear then</b>.', ''],
 ['Pressed', P('b frame fill=#0b3b35 radius=10 pad="12 23"\n  t text "Buy ticket" color=cream weight=700'), '<code>button:active { transform: scale(.98); }</code> For as long as the finger is down.', ''],
 ['Focus', P('o frame border=ink radius=14 pad=4\n  b frame fill=teal radius=10 pad="14 24"\n    t text "Buy ticket" color=cream weight=700'), '<code>button:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }</code> Appears for keyboard users, not for a click with the mouse.', 'good'],
 ['Disabled', P('b frame fill=sand border=soft radius=10 pad="14 24"\n  t text "Buy ticket" color=soft\nw text "Choose a sailing first" size=15'), '<code>button:disabled { ... }</code> And beside it, the reason in words.', '']
], o: { rough: true }
});
})();
