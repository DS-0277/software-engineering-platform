// Chapter 24 · widgets: how each cross-platform tool renders, a PWA installability checklist, Electron vs Tauri
// footprint, and a mobile approach decision helper
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- 24.2 how each renders
  var STACKS = {
    native: { name: 'Native (SwiftUI / Compose)', layers: [['Your UI code', 'Swift or Kotlin'], ['Platform UI toolkit', 'SwiftUI · Jetpack Compose'], ['Pixels', 'drawn by the OS']], note: 'Each platform\'s own toolkit: perfect platform feel, two codebases.' },
    kmp: { name: 'Kotlin Multiplatform', layers: [['Your UI code', 'SwiftUI on iOS · Compose on Android'], ['Shared Kotlin logic', 'JVM bytecode / Kotlin/Native framework'], ['Pixels', 'drawn by each platform']], note: 'Only the logic is shared; the UI stays native.' },
    cmp: { name: 'Compose Multiplatform', layers: [['Your UI code', 'Kotlin composables in commonMain'], ['Compose runtime', 'Jetpack Compose on Android · Skia elsewhere'], ['Pixels', 'Android: platform · iOS/desktop/web: Skia']], note: 'Same composables everywhere; on iOS it draws with Skia rather than UIKit controls.' },
    rn: { name: 'React Native', layers: [['Your UI code', 'React + TypeScript (Hermes)'], ['Fabric + Yoga + JSI', 'shadow tree, Flexbox layout in C++'], ['Native views', 'UIView · android.view.View']], note: 'JavaScript describes the UI; real native views appear on screen.' },
    flutter: { name: 'Flutter', layers: [['Your UI code', 'Dart widgets'], ['Flutter framework', 'widgets → elements → render objects'], ['Impeller engine', 'paints every pixel on the GPU']], note: 'No platform widgets at all: Flutter paints everything itself, so it looks identical everywhere.' },
    pwa: { name: 'PWA', layers: [['Your UI code', 'HTML, CSS, JS (any framework)'], ['Browser engine', 'Safari WebKit · Chrome Blink'], ['Pixels', 'drawn by the browser']], note: 'Runs in the browser engine; installable, but only with the APIs the browser allows.' }
  };
  add('composemulti', 'fw-render-stacks', 'Who draws the pixels?', 'Under the hood', function (host) {
    var w = box(host, '<div class="row">' + Object.keys(STACKS).map(function (k, i) { return '<button type="button" class="be-chip' + (k === 'cmp' ? ' on' : '') + '" data-k="' + k + '">' + esc(STACKS[k].name) + '</button>'; }).join('') + '</div><div class="be-stk" style="display:grid;gap:6px;margin:8px 0"></div><p class="be-sum"></p>');
    var COLS = ['#d9622b', '#17807a', '#7a4b78'];
    function show(k) {
      w.querySelectorAll('[data-k]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
      w.querySelector('.be-stk').innerHTML = STACKS[k].layers.map(function (l, i) { return '<div style="border-left:6px solid ' + COLS[i] + ';background:#f6ecdc;border-radius:10px;padding:9px 12px"><b>' + esc(l[0]) + '</b> <span class="muted">· ' + esc(l[1]) + '</span></div>' + (i < 2 ? '<div style="text-align:center;color:#a8957a">↓</div>' : ''); }).join('');
      w.querySelector('.be-sum').textContent = STACKS[k].note;
    }
    w.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-k')); }); });
    show('cmp');
  });

  // ---- 24.5 Electron vs Tauri footprint
  add('desktopapps', 'fw-desktop-footprint', 'Electron or Tauri for the same app', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label>Windows open <input type="range" min="1" max="5" value="1" class="be-win"></label><span class="be-wv"></span><label><input type="checkbox" class="be-node" checked> needs Node.js libraries</label><label><input type="checkbox" class="be-lin"> must look identical on Linux</label></div><table class="be-rt"><thead><tr><th></th><th>Electron</th><th>Tauri</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    function show() {
      var n = +w.querySelector('.be-win').value, node = w.querySelector('.be-node').checked, lin = w.querySelector('.be-lin').checked;
      w.querySelector('.be-wv').textContent = n + ' window' + (n > 1 ? 's' : '');
      var rows = [['Installer size', '≈ 85–120 MB (Chromium + Node)', '≈ 3–10 MB (system WebView + Rust binary)'], ['Memory, ' + n + ' window' + (n > 1 ? 's' : ''), '≈ ' + (120 + 70 * n) + ' MB', '≈ ' + (40 + 30 * n) + ' MB'], ['Rendering engine', 'Chromium everywhere (identical)', 'WebView2 · WKWebView · WebKitGTK (differs per OS)'], ['Privileged code', 'Node.js (JavaScript)', 'Rust (plus plugins)'], ['Security model', 'main / preload / renderer, contextIsolation', 'commands + capability files']];
      w.querySelector('tbody').innerHTML = rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('');
      w.querySelector('.be-sum').textContent = node || lin ? 'Leaning Electron: ' + (node ? 'you rely on Node.js libraries' : '') + (node && lin ? ' and ' : '') + (lin ? 'you need one engine on every OS' : '') + '. Figures are typical, not exact.' : 'Leaning Tauri: smaller and lighter, and nothing here needs Chromium or Node. Figures are typical, not exact.';
    }
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', show); x.addEventListener('change', show); }); show();
  });

  // ---- 24.6 PWA checklist
  var CHECKS = [['https', 'Served over HTTPS', true], ['manifest', 'Linked web app manifest with name and start_url', true], ['icons', 'Icons 192 px and 512 px (one maskable)', true], ['display', 'display: "standalone"', true], ['sw', 'Service worker registered with a fetch handler', false], ['offline', 'Offline fallback page cached', false]];
  add('pwaapps', 'fw-pwa-check', 'Is it installable yet?', 'How it works', function (host) {
    var w = box(host, '<div class="be-needs">' + CHECKS.map(function (c) { return '<label><input type="checkbox" data-c="' + c[0] + '"' + (c[2] ? ' checked' : '') + '> ' + esc(c[1]) + '</label>'; }).join('') + '</div><table class="be-rt"><thead><tr><th>Platform</th><th>Result</th></tr></thead><tbody></tbody></table>');
    function show() {
      var on = {}; w.querySelectorAll('[data-c]').forEach(function (x) { on[x.getAttribute('data-c')] = x.checked; });
      var core = on.https && on.manifest && on.icons && on.display;
      var rows = [
        ['Chrome / Edge (Android, desktop)', !on.https ? '✗ Not installable: needs HTTPS' : !core ? '✗ Manifest incomplete: fix the manifest' : on.sw ? '✓ Install prompt available; opens standalone' : '~ Installable as a shortcut, but nothing works offline'],
        ['Safari (iPhone)', !on.https ? '✗ Needs HTTPS' : core ? '✓ Share › Add to Home Screen; opens standalone' + (on.sw ? '; web push possible after install' : '') : '~ Adds a bookmark-style icon'],
        ['Offline', on.sw && on.offline ? '✓ Cached shell and an offline page' : on.sw ? '~ Cached files only; uncached pages fail' : '✗ Browser error page offline']
      ];
      w.querySelector('tbody').innerHTML = rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td class="' + (r[1][0] === '✓' ? 'be-c2' : r[1][0] === '✗' ? 'be-c0' : 'be-c1') + '">' + esc(r[1]) + '</td></tr>'; }).join('');
    }
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('change', show); }); show();
  });

  // ---- 24.7 decision helper
  var Q = [
    { k: 'team', q: 'Your team mostly knows…', a: [['swiftkt', 'Swift and Kotlin'], ['kotlin', 'Kotlin / Compose'], ['react', 'React + TypeScript'], ['none', 'Nothing yet (new hires)'], ['web', 'Web only, small team']] },
    { k: 'native', q: 'Platform-heavy must-haves (widgets, watch, CarPlay, background location)?', a: [['many', 'Several'], ['few', 'One or two'], ['none', 'None']] },
    { k: 'look', q: 'Design language', a: [['platform', 'Feel native on each platform'], ['brand', 'One custom brand look everywhere']] },
    { k: 'reach', q: 'How do users arrive?', a: [['store', 'They install and come back daily'], ['qr', 'One-off visits from links or QR codes']] }
  ];
  add('choosemobile', 'fw-mobile-decide', 'Answer four questions', 'How it works', function (host) {
    var w = box(host, Q.map(function (q) { return '<div style="margin-bottom:8px"><b>' + esc(q.q) + '</b><div class="row">' + q.a.map(function (a, i) { return '<button type="button" class="be-chip' + (i ? '' : ' on') + '" data-q="' + q.k + '" data-a="' + a[0] + '">' + esc(a[1]) + '</button>'; }).join('') + '</div></div>'; }).join('') + '<div class="be-drf"><div class="be-drfbar be-rec"></div><div class="be-drfbody be-why"></div></div>');
    var s = { team: 'swiftkt', native: 'many', look: 'platform', reach: 'store' };
    function rec() {
      if (s.reach === 'qr' && s.native === 'none') return ['PWA', 'One-off visits favour zero-install web. Add a store app later if loyal users need more.'];
      if (s.native === 'many') return [s.team === 'react' ? 'Native screens + React Native for the rest' : 'Native (SwiftUI + Compose), with KMP for shared logic', 'Several platform-heavy features mean lots of native code anyway.'];
      if (s.team === 'swiftkt') return ['Native + Kotlin Multiplatform', 'Keep native UIs your team knows; share rules and networking in Kotlin.'];
      if (s.team === 'kotlin') return [s.look === 'brand' ? 'Compose Multiplatform' : 'Kotlin Multiplatform (native UIs)', s.look === 'brand' ? 'Reuse Compose skills for one UI on Android and iOS.' : 'Share logic; build a SwiftUI UI for iOS for the native feel.'];
      if (s.team === 'react') return ['React Native with Expo', 'Reuse React and TypeScript; native views give a platform feel; OTA updates for JS fixes.'];
      if (s.team === 'none') return [s.look === 'brand' ? 'Flutter' : 'React Native with Expo (or Flutter)', s.look === 'brand' ? 'A custom look painted the same everywhere.' : 'Both are good starting points; prototype the hardest screen in each.'];
      return [s.reach === 'qr' ? 'PWA' : 'PWA first, then React Native with Expo', 'A small web team can start on the web and reuse its skills in React Native.'];
    }
    function show() { var r = rec(); w.querySelector('.be-rec').textContent = 'Suggested: ' + r[0]; w.querySelector('.be-why').textContent = r[1] + ' Prototype the riskiest screen before committing.'; }
    w.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-q'); s[k] = b.getAttribute('data-a'); w.querySelectorAll('[data-q="' + k + '"]').forEach(function (x) { x.classList.toggle('on', x === b); }); show(); }); });
    show();
  });
})();
