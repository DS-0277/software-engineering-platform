// Chapter 22 · widgets: unwrapping optionals, modifier order, which views redraw, and a navigation path
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }

  // ---- 22.1 unwrapping optionals
  var USERS = { ana: { label: 'Ana (nickname "Ana B")', nick: 'Ana B' }, guest: { label: 'A guest (nickname is nil)', nick: null } };
  var WAYS = [
    { k: 'force', label: 'Force unwrap !', code: function () { return 'Text(user.nickname!)'; }, run: function (n) { return n === null ? { crash: 'Fatal error: Unexpectedly found nil while unwrapping an Optional value' } : { out: n }; } },
    { k: 'iflet', label: 'if let', code: function () { return 'if let nickname = user.nickname {\n    Text(nickname)\n} else {\n    Text("Welcome!")\n}'; }, run: function (n) { return { out: n === null ? 'Welcome!' : n }; } },
    { k: 'guard', label: 'guard let', code: function () { return 'func greeting(for user: User) -> String {\n    guard let nickname = user.nickname else { return "Hello, guest" }\n    return "Hello, \\(nickname)"\n}'; }, run: function (n) { return { out: n === null ? 'Hello, guest' : 'Hello, ' + n }; } },
    { k: 'nilco', label: '?? default', code: function () { return 'Text(user.nickname ?? "Guest")'; }, run: function (n) { return { out: n === null ? 'Guest' : n }; } },
    { k: 'chain', label: 'optional chaining ?.', code: function () { return 'let initial = user.nickname?.first   // Character?\nText(String(initial ?? "?"))'; }, run: function (n) { return { out: n === null ? '?' : n.charAt(0) }; } }
  ];
  add('swiftprimer', 'fw-swift-unwrap', 'Five ways to unwrap an optional', 'How it works', function (host) {
    var w = box(host, '<div class="row">' + Object.keys(USERS).map(function (k, i) { return '<button type="button" class="be-chip' + (i ? '' : ' on') + '" data-u="' + k + '">' + esc(USERS[k].label) + '</button>'; }).join('') + '</div>' +
      '<div class="row">' + WAYS.map(function (x, i) { return '<button type="button" class="be-chip' + (i ? '' : ' on') + '" data-k="' + x.k + '">' + esc(x.label) + '</button>'; }).join('') + '</div>' +
      '<pre class="be-raw be-code"></pre><p class="be-out"></p><p class="be-sum"></p>');
    var U = 'ana', K = 'force', tried = {};
    function show() {
      var way = WAYS.filter(function (x) { return x.k === K; })[0], r = way.run(USERS[U].nick);
      tried[K + U] = 1;
      w.querySelector('.be-code').textContent = 'struct User { let id: Int; var nickname: String? }\n\n' + way.code();
      w.querySelector('.be-out').innerHTML = r.crash ? pill('bad', 'Crash') + ' <code>' + esc(r.crash) + '</code>' : pill('ok', 'Shows') + ' <b>' + esc(r.out) + '</b>';
      w.querySelector('.be-sum').textContent = r.crash ? 'The force unwrap worked for Ana and crashed for the guest. Every ! is a bet that the value is never nil.' : K === 'force' ? 'Works for Ana… now try the guest.' : 'Safe for both users: the nil case has a planned answer.';
    }
    w.querySelectorAll('[data-u]').forEach(function (b) { b.addEventListener('click', function () { U = b.getAttribute('data-u'); w.querySelectorAll('[data-u]').forEach(function (x) { x.classList.toggle('on', x === b); }); show(); }); });
    w.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { K = b.getAttribute('data-k'); w.querySelectorAll('[data-k]').forEach(function (x) { x.classList.toggle('on', x === b); }); show(); }); });
    show();
  });

  // ---- 22.3 modifier order
  var MODS = {
    padding: { code: '.padding(16)', apply: function (st) { st.pad += 16; } },
    background: { code: '.background(.orange)', layer: '#e9a15f' },
    frame: { code: '.frame(width: 220, height: 90)', apply: function (st) { st.frame = true; } },
    border: { code: '.border(.brown, width: 3)', layer: 'border' },
    corner: { code: '.clipShape(.rect(cornerRadius: 14))', apply: function (st) { st.round = true; } }
  };
  add('swiftuiviews', 'fw-modifier-order', 'Reorder the modifiers and watch the result', 'How it works', function (host) {
    var w = box(host, '<div class="be-needs"><div><b>Modifiers, top to bottom</b><ol class="be-mwlist be-mods"></ol><div class="row be-addm"></div></div><div><b>Preview</b><div class="be-prev" style="min-height:170px;display:grid;place-items:center;background:#efe3d0;border-radius:12px;padding:12px"></div></div></div><pre class="be-raw be-code"></pre><p class="be-sum"></p>');
    var order = ['background', 'padding', 'border'];
    function render() {
      // build nested boxes from the inside out
      var html = '<span style="font-weight:700;font-size:16px;color:#2b2219">Croissant · £2.40</span>', notes = [], pad = 0, sized = false;
      order.forEach(function (k) {
        if (k === 'padding') { html = '<div style="padding:16px;display:inline-block' + (sized ? ';' : '') + '">' + html + '</div>'; pad++; }
        if (k === 'background') { html = '<div style="background:#e9a15f;display:inline-block">' + html + '</div>'; notes.push('the orange covers ' + (pad ? 'the text plus ' + pad * 16 + 'pt of padding on each side' : 'only the text') + (sized ? ' inside the 220×90 frame' : '')); }
        if (k === 'border') { html = '<div style="outline:3px solid #6b4a2a;outline-offset:-3px;display:inline-block">' + html + '</div>'; notes.push('the border is drawn around ' + (sized ? 'the frame' : pad ? 'the padded box' : 'the text')); }
        if (k === 'frame') { html = '<div style="width:220px;height:90px;display:grid;place-items:center;outline:1px dashed #a8957a">' + html + '</div>'; sized = true; }
        if (k === 'corner') { html = '<div style="border-radius:14px;overflow:hidden;display:inline-block">' + html + '</div>'; notes.push('rounding clips everything applied before it'); }
      });
      w.querySelector('.be-prev').innerHTML = html;
      w.querySelector('.be-code').textContent = 'Text("Croissant · £2.40")\n' + order.map(function (k) { return '    ' + MODS[k].code; }).join('\n');
      w.querySelector('.be-mods').innerHTML = order.map(function (k, i) { return '<li><code>' + esc(MODS[k].code) + '</code><button type="button" data-up="' + i + '"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-down="' + i + '"' + (i < order.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" data-rm="' + i + '">✕</button></li>'; }).join('');
      w.querySelector('.be-addm').innerHTML = Object.keys(MODS).filter(function (k) { return order.indexOf(k) < 0; }).map(function (k) { return '<button type="button" data-add="' + k + '">+ ' + esc(MODS[k].code.split('(')[0]) + '</button>'; }).join('');
      w.querySelector('.be-sum').textContent = notes.length ? 'Each modifier wraps everything above it: ' + notes.join('; ') + '.' : 'Add a background or a border to see what it wraps.';
      w.querySelectorAll('[data-up]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-up'); order.splice(i - 1, 0, order.splice(i, 1)[0]); render(); }); });
      w.querySelectorAll('[data-down]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-down'); order.splice(i + 1, 0, order.splice(i, 1)[0]); render(); }); });
      w.querySelectorAll('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { order.splice(+b.getAttribute('data-rm'), 1); render(); }); });
      w.querySelectorAll('[data-add]').forEach(function (b) { b.addEventListener('click', function () { order.push(b.getAttribute('data-add')); render(); }); });
    }
    render();
  });

  // ---- 22.4 which views redraw
  var VIEWS = [
    { k: 'tab', name: 'TabBadge', reads: ['count'], show: function (m) { return 'Basket (' + m.count + ')'; } },
    { k: 'hello', name: 'Greeting', reads: ['name'], show: function (m) { return 'Hi, ' + m.name; } },
    { k: 'total', name: 'TotalRow', reads: ['count', 'price'], show: function (m) { return '£' + (m.count * m.price).toFixed(2); } },
    { k: 'promo', name: 'PromoBanner', reads: ['promo'], show: function (m) { return m.promo ? '10% off today' : 'No offers'; } }
  ];
  add('swiftuistate', 'fw-redraw-count', 'Which views run body again?', 'Under the hood', function (host) {
    var w = box(host, '<div class="row"><button type="button" class="be-chip on" data-m="obs">@Observable (iOS 17+)</button><button type="button" class="be-chip" data-m="old">ObservableObject + @Published</button></div>' +
      '<div class="row"><button type="button" data-c="count">basket.count += 1</button><button type="button" data-c="name">user.name = "Bo"</button><button type="button" data-c="price">price = 2.60</button><button type="button" data-c="promo">promo.toggle()</button><button type="button" class="be-reset">Reset counts</button></div>' +
      '<table class="be-rt"><thead><tr><th>View</th><th>Reads</th><th>Shows</th><th>body runs</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    var M = 'obs', m, runs, flash = {};
    function reset() { m = { count: 0, name: 'Ana', price: 2.4, promo: false }; runs = {}; VIEWS.forEach(function (v) { runs[v.k] = 1; }); flash = {}; }
    function show(msg) {
      w.querySelector('tbody').innerHTML = VIEWS.map(function (v) { return '<tr' + (flash[v.k] ? ' style="background:#f6dcc0"' : '') + '><td><b>' + v.name + '</b></td><td>' + v.reads.map(function (r) { return '<code>' + r + '</code>'; }).join(' ') + '</td><td>' + esc(v.show(m)) + '</td><td><b>' + runs[v.k] + '</b></td></tr>'; }).join('');
      var total = VIEWS.reduce(function (a, v) { return a + runs[v.k]; }, 0);
      w.querySelector('.be-sum').textContent = msg || 'Change a property. Total body runs so far: ' + total + '.';
    }
    w.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () {
      var k = b.getAttribute('data-c');
      if (k === 'count') m.count++; else if (k === 'name') m.name = m.name === 'Bo' ? 'Ana' : 'Bo'; else if (k === 'price') m.price = m.price === 2.6 ? 2.4 : 2.6; else m.promo = !m.promo;
      flash = {}; var n = 0;
      VIEWS.forEach(function (v) { if (M === 'old' || v.reads.indexOf(k) >= 0) { runs[v.k]++; flash[v.k] = 1; n++; } });
      show(M === 'obs' ? 'Only ' + n + ' view' + (n > 1 ? 's' : '') + ' read ' + k + ', so only ' + (n > 1 ? 'they' : 'it') + ' ran body again.' : 'objectWillChange fired, so all ' + n + ' observing views ran body again, even those that never read ' + k + '.');
    }); });
    w.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { M = b.getAttribute('data-m'); w.querySelectorAll('[data-m]').forEach(function (x) { x.classList.toggle('on', x === b); }); reset(); show(); }); });
    w.querySelector('.be-reset').addEventListener('click', function () { reset(); show(); });
    reset(); show();
  });

  // ---- 22.5 navigation path
  add('sw-navigation', 'fw-nav-path', 'Drive a NavigationStack from its path', 'How it works', function (host) {
    var w = box(host, '<div class="row"><button type="button" data-a="product">Tap "Croissant"</button><button type="button" data-a="reviews">Tap "Reviews"</button><button type="button" data-a="back">‹ Back</button><button type="button" data-a="root">Pop to root</button><button type="button" class="primary" data-a="link">Open bakery://product/12/reviews</button></div>' +
      '<div class="be-pipe be-stack"></div><pre class="be-raw be-code"></pre><p class="be-sum"></p>');
    var path = [], msg = '';
    var NAMES = { 'product(1)': 'Croissant', 'reviews(1)': 'Croissant reviews', 'product(12)': 'Sourdough', 'reviews(12)': 'Sourdough reviews' };
    function show() {
      w.querySelector('.be-stack').innerHTML = '<span class="be-stage ran">Menu (root)</span>' + path.map(function (p, i) { return '<span class="be-arrow">→</span><span class="be-stage' + (i === path.length - 1 ? ' ran' : '') + '">' + esc(NAMES[p] || p) + '</span>'; }).join('');
      w.querySelector('.be-code').textContent = '@State private var path: [Route] = [' + path.map(function (p) { return '.' + p; }).join(', ') + ']\n\nNavigationStack(path: $path) {\n    MenuScreen()\n        .navigationDestination(for: Route.self) { route in\n            switch route {\n            case .product(let id): ProductScreen(id: id)\n            case .reviews(let id): ReviewsScreen(id: id)\n            }\n        }\n}\n.onOpenURL { url in path = Route.path(for: url) }';
      w.querySelector('.be-sum').textContent = msg || 'The screen stack is just an array. Every tap appends to it; Back removes the last item.';
    }
    w.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () {
      var a = b.getAttribute('data-a');
      if (a === 'product') { if (path.length) { msg = 'Go back to the menu first: the Croissant row is on the menu.'; } else { path.push('product(1)'); msg = 'NavigationLink(value: Route.product(1)) appended to the path.'; } }
      if (a === 'reviews') { var last = path[path.length - 1]; if (!last || last.indexOf('product') !== 0) msg = 'Open a product first.'; else { path.push(last.replace('product', 'reviews')); msg = 'Pushed the reviews screen.'; } }
      if (a === 'back') { msg = path.length ? 'path.removeLast()' : 'Already at the root.'; path.pop(); }
      if (a === 'root') { path = []; msg = 'path = [] pops everything in one go, like after a finished checkout.'; }
      if (a === 'link') { path = ['product(12)', 'reviews(12)']; msg = 'A notification link replaced the whole path: two screens deep, with a working Back button to the product.'; }
      show();
    }); });
    show();
  });
})();
