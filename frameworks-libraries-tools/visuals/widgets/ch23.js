// Chapter 23 · widgets: Swift beside Kotlin, the three Compose phases, what survives rotation, and the main thread
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- 23.1 Swift beside Kotlin
  var PAIRS = [
    { k: 'Constants and variables', swift: 'let price = 2.40\nvar quantity = 1', kotlin: 'val price = 2.40\nvar quantity = 1', note: 'let ↔ val. Both infer Double.' },
    { k: 'Optional / nullable', swift: 'var nickname: String? = nil\nText(nickname ?? "Guest")', kotlin: 'var nickname: String? = null\nText(nickname ?: "Guest")', note: '?? ↔ ?: (the Elvis operator). Force unwrap ! ↔ !!, and both crash on nil/null.' },
    { k: 'Safe call', swift: 'user?.address?.city', kotlin: 'user?.address?.city', note: 'Identical.' },
    { k: 'Value types', swift: 'struct Product { let id: Int; var price: Double }\nvar b = a          // a copy', kotlin: 'data class Product(val id: Int, val price: Double)\nval b = a.copy(price = 2.6)', note: 'Kotlin has no structs: data classes are references, so you copy explicitly.' },
    { k: 'Closed set of states', swift: 'enum Status { case placed, ready(shelf: Int) }\nswitch status { … }', kotlin: 'sealed interface Status {\n  data object Placed : Status\n  data class Ready(val shelf: Int) : Status }\nwhen (status) { … }', note: 'Both force you to handle every case.' },
    { k: 'Trailing closure / lambda', swift: 'Button("Buy") { buy() }', kotlin: 'Button(onClick = { buy() }) { Text("Buy") }', note: 'In Compose the trailing lambda is the button\'s content.' },
    { k: 'Async', swift: 'func menu() async throws -> [Product]\nlet items = try await api.menu()', kotlin: 'suspend fun menu(): List<Product>\nval items = api.menu()    // inside a coroutine', note: 'Kotlin has no await keyword: calling a suspend function suspends.' },
    { k: 'UI state', swift: '@State private var quantity = 1', kotlin: 'var quantity by rememberSaveable { mutableIntStateOf(1) }', note: 'SwiftUI keeps @State across redraws; Compose needs remember (and Saveable for rotation).' }
  ];
  add('kotlinprimer', 'fw-swift-kotlin', 'The same idea in Swift and Kotlin', 'How it works', function (host) {
    var w = box(host, '<div class="row">' + PAIRS.map(function (p, i) { return '<button type="button" class="be-chip' + (i ? '' : ' on') + '" data-i="' + i + '">' + esc(p.k) + '</button>'; }).join('') + '</div>' +
      '<div class="be-cols"><div><div class="be-h">Swift</div><pre class="be-raw be-sw"></pre></div><div><div class="be-h">Kotlin</div><pre class="be-raw be-kt"></pre></div></div><p class="be-sum"></p>');
    function show(i) { var p = PAIRS[i]; w.querySelector('.be-sw').textContent = p.swift; w.querySelector('.be-kt').textContent = p.kotlin; w.querySelector('.be-sum').textContent = p.note; w.querySelectorAll('[data-i]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-i') === i); }); }
    w.querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-i')); }); });
    show(0);
  });

  // ---- 23.3 Compose phases
  var CHANGES = [
    { k: 'text', label: 'quantity 1 → 2 (Text shows it)', phases: [1, 1, 1], why: 'The text changed: recompose the readers, measure the new text, draw it.' },
    { k: 'colour', label: 'Highlight colour changes (read in drawBehind)', phases: [0, 0, 1], why: 'The colour is read only while drawing, so Compose skips composition and layout.' },
    { k: 'offset', label: 'Scroll offset (read in Modifier.offset { })', phases: [0, 1, 1], why: 'The lambda version of offset reads state during placement: layout and draw only.' },
    { k: 'same', label: 'quantity set to the same value', phases: [0, 0, 0], why: 'State didn\'t change, so nothing runs.' },
    { k: 'unrelated', label: 'A value no composable reads', phases: [0, 0, 0], why: 'Nobody subscribed to it during composition, layout or drawing.' }
  ];
  add('composebasics', 'fw-compose-phases', 'Which phases run for this change?', 'Under the hood', function (host) {
    var w = box(host, '<div class="row">' + CHANGES.map(function (c, i) { return '<button type="button" data-c="' + i + '">' + esc(c.label) + '</button>'; }).join('') + '</div><div class="be-pipe be-ph"></div><table class="be-rt"><thead><tr><th>Phase</th><th>What it does</th><th>Ran this frame</th><th>Total</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    var NAMES = [['Composition', 'run composables, build the UI tree'], ['Layout', 'measure once, then place'], ['Drawing', 'paint pixels']], tot = [0, 0, 0], last = null;
    function show() {
      w.querySelector('.be-ph').innerHTML = NAMES.map(function (n, i) { return (i ? '<span class="be-arrow">→</span>' : '') + '<span class="be-stage' + (last && last.phases[i] ? ' ran' : '') + '">' + n[0] + '</span>'; }).join('');
      w.querySelector('tbody').innerHTML = NAMES.map(function (n, i) { return '<tr><td><b>' + n[0] + '</b></td><td>' + n[1] + '</td><td class="' + (last && last.phases[i] ? 'be-c2' : '') + '">' + (last ? (last.phases[i] ? '✓' : 'skipped') : '') + '</td><td>' + tot[i] + '</td></tr>'; }).join('');
      w.querySelector('.be-sum').textContent = last ? last.why : 'Pick a change. Reading state as late as possible (in drawing or placement lambdas) lets Compose skip earlier phases.';
    }
    w.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { last = CHANGES[+b.getAttribute('data-c')]; last.phases.forEach(function (p, i) { tot[i] += p; }); show(); }); });
    show();
  });

  // ---- 23.4 what survives
  add('composestate', 'fw-rotate-survive', 'Tap, rotate, kill: what survives?', 'How it works', function (host) {
    var w = box(host, '<div class="row"><button type="button" class="primary" data-a="plus">Tap + on every counter</button><button type="button" data-a="rotate">Rotate the phone</button><button type="button" data-a="dark">Switch to dark mode</button><button type="button" data-a="kill">Background, then process killed</button><button type="button" data-a="reset">Start over</button></div>' +
      '<table class="be-rt"><thead><tr><th>Where the count lives</th><th>Value</th><th>Survives rotation</th><th>Survives process death</th></tr></thead><tbody></tbody></table><ol class="be-mwlist be-log"></ol>');
    var ROWS = [['var count = 1 (plain local)', 'local'], ['remember { mutableIntStateOf(1) }', 'rem'], ['rememberSaveable { … }', 'save'], ['ViewModel StateFlow', 'vm'], ['ViewModel + SavedStateHandle', 'ssh'], ['Room database', 'db']];
    var v, log;
    function reset() { v = { local: 1, rem: 1, save: 1, vm: 1, ssh: 1, db: 1 }; log = []; }
    var SURV = { local: [0, 0], rem: [0, 0], save: [1, 1], vm: [1, 0], ssh: [1, 1], db: [1, 1] };
    function show() {
      w.querySelector('tbody').innerHTML = ROWS.map(function (r) { var s = SURV[r[1]]; return '<tr><td><code>' + esc(r[0]) + '</code></td><td><b>' + v[r[1]] + '</b></td><td class="' + (s[0] ? 'be-c2' : 'be-c0') + '">' + (s[0] ? '✓' : '✗') + '</td><td class="' + (s[1] ? 'be-c2' : 'be-c0') + '">' + (s[1] ? '✓' : '✗') + '</td></tr>'; }).join('');
      w.querySelector('.be-log').innerHTML = log.slice(0, 5).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
    }
    w.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () {
      var a = b.getAttribute('data-a');
      if (a === 'reset') reset();
      if (a === 'plus') { Object.keys(v).forEach(function (k) { if (k !== 'local') v[k]++; }); log.unshift('+ tapped: every counter except the plain local var went up (the local var is reset on every recomposition, so it never shows a change).'); }
      if (a === 'rotate' || a === 'dark') { Object.keys(SURV).forEach(function (k) { if (!SURV[k][0]) v[k] = 1; }); log.unshift((a === 'rotate' ? 'Rotation' : 'Dark mode') + ': the Activity was destroyed and recreated; remember started from 1 again.'); }
      if (a === 'kill') { Object.keys(SURV).forEach(function (k) { if (!SURV[k][1]) v[k] = 1; }); log.unshift('Process death: memory is gone, including ViewModels. Saved state and the database came back.'); }
      show();
    }); });
    reset(); show();
  });

  // ---- 23.5 main thread
  add('androiddata', 'fw-main-thread', 'Where the work runs decides whether the app freezes', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label>Load the menu <select class="be-how"><option value="main">directly on the main thread (blocking)</option><option value="rb">runBlocking { api.menu() } in onCreate</option><option value="co" selected>viewModelScope.launch { api.menu() }</option></select></label><label>Network takes <select class="be-ms"><option>300</option><option selected>1200</option><option>6000</option></select> ms</label><button type="button" class="primary be-go">Load</button></div>' +
      '<div class="be-qrow be-frames" style="height:70px;align-items:stretch"></div><p class="muted" style="margin:0">Each bar is one 16 ms frame on the main thread over the first 7 seconds: green = drawn on time, red = missed.</p><p class="be-sum"></p>');
    function run() {
      var how = w.querySelector('.be-how').value, ms = +w.querySelector('.be-ms').value, bars = [], N = 70;
      for (var i = 0; i < N; i++) { var t = i * 100, blocked = how === 'rb' && t < ms; bars.push('<span style="flex:1;border-radius:2px;background:' + (how === 'main' ? '#c8372d' : blocked ? '#c8372d' : '#5f8a2e') + ';opacity:' + (how === 'main' && i > 2 ? .25 : 1) + '"></span>'); }
      w.querySelector('.be-frames').innerHTML = bars.join('');
      w.querySelector('.be-sum').textContent = how === 'main' ? 'Crash at launch: android.os.NetworkOnMainThreadException. Android refuses network calls on the main thread.' : how === 'rb' ? (ms >= 5000 ? 'The main thread was blocked for ' + ms + ' ms: frozen screen and an "App isn\'t responding" dialog after 5 seconds.' : 'The screen froze for ' + ms + ' ms (about ' + Math.round(ms / 16) + ' missed frames). runBlocking waits on the main thread.') : 'Every frame drawn: the coroutine suspended while the request ran on a background thread, then updated the StateFlow on the main thread.';
    }
    w.querySelector('.be-go').addEventListener('click', run); w.querySelectorAll('select').forEach(function (s) { s.addEventListener('change', run); });
    run();
  });
})();
