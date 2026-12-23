/* Chapter 14: Kotlin in the real world */
(function () {
  'use strict';
  KTLAB.custom('annotated-screen', function (box) {
    var state = 0, part = 'bar', liked = { 2: true }, seen = {}, goals = KTLAB.goals(['See the screen in all three states', 'Press a heart and watch the state change', 'Open every marked part']);
    var TEAS = [[1, 'Green tea', '2.50'], [2, 'Black tea', '2.20'], [3, 'Chai', '3.10']];
    var PARTS = {
      bar: ['Default values and named arguments', 'TopAppBar(\n    title = { Text("Teas") },\n    colors = TopAppBarDefaults.topAppBarColors()\n)', 'The function has about eight parameters. You name the two that you need. Chapter 2.'],
      body: ['when over the state', 'when {\n    state.loading -> CircularProgressIndicator()\n    state.error != null -> ErrorMessage(state.error!!)\n    else -> TeaList(state.teas)\n}', 'The screen is a function of its state. There is no code that hides or shows things. Chapter 2 and 5.'],
      list: ['A builder with a receiver', 'LazyColumn {\n    items(state.teas, key = { it.id }) { tea ->\n        TeaRow(tea, onLike = { viewModel.like(tea.id) })\n    }\n}', 'items exists only inside the braces of LazyColumn. Only visible rows are created. Chapter 9.'],
      heart: ['Lambda as an event, copy for the state', 'fun like(id: Int) = _state.update { s ->\n    s.copy(liked = if (id in s.liked) s.liked - id else s.liked + id)\n}', 'The row does not change anything itself. It only reports: this was pressed. Chapter 4 and 6.'],
      button: ['A coroutine in the right scope', 'fun load() = viewModelScope.launch {\n    _state.update { it.copy(loading = true) }\n    val teas = repo.all()\n    _state.update { it.copy(teas = teas, loading = false) }\n}', 'The screen stays free while the data is loading. If you leave the screen for good, the coroutine is cancelled. Chapter 10.']
    };
    var phone = el('div', { style: 'width:min(290px,100%);justify-self:center;border:9px solid #33281f;border-radius:34px;background:#f3e6cb;overflow:hidden;display:grid;grid-template-rows:auto 1fr auto;min-height:430px' });
    var side = el('div', { style: 'display:grid;gap:12px;align-content:start' }), now = el('pre', { class: 'kl-out' });
    function mark(k, css, html) { var b = el('button', { type: 'button', 'aria-label': 'Explain: ' + PARTS[k][0], html: html, style: 'font:inherit;text-align:left;border:0;cursor:pointer;color:#33281f;background:transparent;width:100%;min-width:0;outline-offset:-4px;' + css + (part === k ? ';box-shadow:inset 0 0 0 3px #7a4b78' : '') }); b.addEventListener('click', function () { part = k; seen[k] = 1; draw(); }); return b; }
    function draw() {
      phone.innerHTML = ''; phone.appendChild(mark('bar', 'background:#7a4b78;color:#fbeedb;padding:16px 16px 12px;font-weight:700;font-size:18px', 'Teas'));
      var body = el('div', { style: 'display:grid;align-content:start;min-width:0' });
      if (state < 2) body.appendChild(mark('body', 'padding:90px 16px;text-align:center', state === 0 ? '<b style="display:inline-block;width:34px;height:34px;border-radius:50%;border:5px solid #d6c19b;border-top-color:#7a4b78"></b>' : '<b>No connection</b><br>Try again later.'));
      else { body.appendChild(mark('list', 'padding:10px 16px;font-size:14.5px;color:#6b5a45', TEAS.length + ' teas, ' + Object.keys(liked).length + ' liked'));
        TEAS.forEach(function (t) { var h = el('button', { type: 'button', 'aria-label': (liked[t[0]] ? 'Unlike ' : 'Like ') + t[1], 'aria-pressed': liked[t[0]] ? 'true' : 'false', text: liked[t[0]] ? '♥' : '♡', style: 'border:0;background:none;font-size:26px;line-height:1;cursor:pointer;padding:4px 8px;color:#a83422' + (part === 'heart' ? ';box-shadow:inset 0 0 0 3px #7a4b78;border-radius:8px' : '') });
          h.addEventListener('click', function () { if (liked[t[0]]) delete liked[t[0]]; else liked[t[0]] = true; part = 'heart'; seen.heart = 1; goals.done(1); draw(); });
          body.appendChild(el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 10px;padding:8px 6px 8px 14px;background:#fbf1dc;border-radius:12px' }, [el('span', { html: '<b>' + t[1] + '</b><br><span style="font-size:14.5px;color:#6b5a45">' + t[2] + '</span>' }), h])); }); }
      phone.appendChild(body); phone.appendChild(mark('button', 'background:#146b66;color:#fbf1dc;text-align:center;font-weight:700;padding:14px;margin:12px;width:auto;border-radius:14px', 'Reload'));
      var p = PARTS[part]; side.innerHTML = ''; var code = el('pre', { class: 'kl-code' }); code.innerHTML = window.highlightCode(p[1], 'kotlin');
      side.appendChild(el('b', { text: p[0], style: 'font-size:18px' })); side.appendChild(code); side.appendChild(el('p', { class: 'kl-card', style: 'margin:0', text: p[2] }));
      side.appendChild(el('b', { text: 'The state right now' })); side.appendChild(now); side.appendChild(goals);
      now.textContent = 'TeaState(\n    loading = ' + (state === 0) + ',\n    error = ' + (state === 1 ? '"No connection"' : 'null') + ',\n    teas = ' + (state === 2 ? '[3 teas]' : '[]') + ',\n    liked = [' + Object.keys(liked).join(', ') + ']\n)';
      seen['s' + state] = 1; if (seen.s0 && seen.s1 && seen.s2) goals.done(0); if (['bar', 'body', 'list', 'heart', 'button'].every(function (k) { return seen[k]; })) goals.done(2);
    }
    var seg = KTLAB.seg(['loading', 'error', 'list'], function (i) { state = i; if (i < 2 && part === 'list') part = 'body'; if (i === 2 && part === 'body') part = 'list'; draw(); }, true);
    box.appendChild(seg); box.appendChild(el('div', { class: 'kl-two' }, [phone, side])); state = 2; seg.set(2); seen = { bar: 1 }; draw();
  });

  KT3D.lab('request-journey-3d', {
    set: 'town', view: { dist: 13, y: 1.4, z: 0.3, pitch: 0.27 },
    actors: {
      phone: ['phone', { x: -4.7, y: 0, z: 1.8, s: 1.15, tag: 'client', tone: 'dark', info: ['The client', 'An app, a browser, or another server.'] }],
      g1: ['gate', { x: -2.4, z: 1.0, s: 0.8, tag: 'CallLogging', tone: 'lake', info: ['A plugin', 'Every request passes it, on the way in and on the way out.'] }],
      g2: ['gate', { x: -0.3, z: 1.0, s: 0.8, tag: 'Authentication', tone: 'plum', info: ['A plugin', 'Who is asking?'] }],
      route: ['signpost', { x: 1.5, z: 0.9, s: 0.95, tag: 'routing', tone: 'mustard', info: ['Routing', 'Looks for the route that fits method and path.'] }],
      h: ['bot', { x: 3.3, z: 1.2, s: 0.9, ry: -0.6, tag: 'handler', tone: 'teal', info: ['The handler', 'Your lambda, in a coroutine of its own.'] }],
      db: ['drawers', { x: 5.0, z: 0.0, s: 0.75, tag: 'database', tone: 'persimmon', info: ['The database', 'Takes its time. The coroutine suspends meanwhile.'] }],
      req: ['envelope', { x: -4.0, y: 1.0, z: 2.0, s: 0.75, tag: 'GET /teas/7', tone: 'teal', info: ['The request', 'Method, path, headers and perhaps a body.'] }],
      req2: ['envelope', { x: -4.0, y: 0.5, z: 2.6, s: 0.75, vis: 0, tag: 'GET /teas', tone: 'mustard' }]
    },
    scenes: [
      { tab: '200', code: kt`
install(CallLogging)
authenticate {
    get("/teas/{id}") {
        val tea = db.find(call.parameters["id"])
        call.respond(tea)
    }
}`, start: ['A letter to the server', 'What happens between the press of a button and the answer?'], steps: [
        { t: 'Through the plugins', p: 'One after the other, in a fixed order.', line: [1, 2], do: { req: { x: -1.3, y: 0.9, z: 1.2, hop: 0.4 }, g1: { idle: 'glow' } } },
        { t: 'Find the route', p: '<code>/teas/7</code> fits <code>/teas/{id}</code>, so <code>id</code> is <code>"7"</code>.', line: [3], do: { req: { x: 1.5, y: 1.0, z: 1.7, hop: 0.5 }, g1: { idle: '' }, route: { idle: 'glow' } } },
        { t: 'Ask the database', p: 'The handler suspends. Its thread is free for other requests.', line: [4], do: { req: { x: 3.4, y: 0.9, z: 2.0, vis: 0 }, route: { idle: '' }, h: { idle: 'nod', tag: 'suspended', tone: 'grey' }, db: { idle: 'glow' } } },
        { t: 'The answer', p: '<code>ContentNegotiation</code> turns the object into JSON. The way back goes through the same plugins.', line: [5], out: '200 OK  {"id":7,"name":"chai"}', do: { db: { idle: '' }, h: { idle: '', tag: 'handler', tone: 'teal', arm: [1.6, 1.6] }, req: { vis: 1, x: -4.0, y: 1.0, z: 2.0, tag: '200 OK', tone: 'moss', hop: 0.8 } } }
      ] },
      { tab: 'Many at once', code: kt`
// two requests, one thread
get("/teas/{id}") { ... }
get("/teas") { ... }`, set: { req2: { vis: 1 } }, start: ['Two letters', 'Is one thread enough?'], steps: [
        { t: 'The first is waiting', p: 'Its coroutine lies in the drawer of the database, so to speak.', line: [2], do: { req: { x: 4.2, y: 1.2, z: 1.0, hop: 0.8, tag: 'suspended', tone: 'grey' }, h: { idle: 'nod' } } },
        { t: 'The second goes ahead', p: 'The same thread takes it, and has the answer first.', line: [3], do: { req2: { x: 3.4, y: 0.9, z: 2.1, hop: 0.6 } } },
        { t: 'Both are answered', p: 'A few threads are enough for thousands of requests, as long as nobody blocks them.', line: [2, 3], do: { h: { idle: '', arm: [2, 2] }, req2: { x: -4.0, y: 0.5, z: 2.6, tag: '200 OK', tone: 'moss', hop: 0.8 }, req: { x: -4.0, y: 1.0, z: 2.0, tag: '200 OK', tone: 'moss', hop: 0.8, wait: 0.3 } } }
      ] },
      { tab: 'Not found', code: kt`
val tea = db.find(id) ?: throw NotFound("no tea $id")

install(StatusPages) {
    exception<NotFound> { call, e -> call.respondText(e.message!!, status = HttpStatusCode.NotFound) }
}`, set: { req: { x: 3.4, y: 0.9, z: 2.0, tag: 'GET /teas/99' } }, start: ['There is no tea 99', 'The request has reached the handler.'], steps: [
        { t: 'The handler throws', p: 'It does not have to know what the answer looks like.', line: [1], do: { h: { eye: 'red', idle: 'shake' }, req: { tag: 'NotFound', tone: 'red' } } },
        { t: 'StatusPages catches it', p: 'One place turns exceptions into answers, for all routes.', line: [3, 4], out: '404 Not Found  no tea 99', do: { h: { idle: '' }, req: { x: -4.0, y: 1.0, z: 2.0, tag: '404', tone: 'mustard', hop: 0.8 } } }
      ] },
      { tab: 'Not allowed', code: kt`
authenticate {
    get("/teas/{id}") { ... }
}`, start: ['Without a key', 'This client has not signed in.'], steps: [
        { t: 'It stops at the gate', p: 'The handler never hears of it.', line: [1], out: '401 Unauthorized', do: { req: { x: -1.0, y: 0.9, z: 1.3, tag: 'who are you?', tone: 'red', hop: 0.4 }, g2: { idle: 'shake', tone: 'red' } }, pop: ['red', '401 Unauthorized', 'The plugin answers in place of the handler.', 0, 'Send a request with a token'] }
      ] }
    ]
  });

  KT3D.lab('one-kitchen-3d', {
    set: 'town', view: { dist: 13, y: 1.4, z: 0.3, pitch: 0.27 },
    actors: {
      core: ['chest', { x: 0, z: 0.4, s: 1.0, tag: 'commonMain', tone: 'plum', info: ['commonMain', 'Rules, checks, network calls. Written once.'] }],
      a: ['house', { x: -4.2, z: 0.4, s: 0.8, tint: 'moss', tag: 'Android', tone: 'moss', tagY: 1.65, info: ['androidMain', 'Everything that only Android has.'] }],
      i: ['house', { x: 4.2, z: 0.4, s: 0.8, tint: 'lake', tag: 'iPhone', tone: 'lake', tagY: 1.65, info: ['iosMain', 'Everything that only iOS has.'] }],
      ra: ['t_roof', { x: -4.2, y: 0.95, z: 0.4, s: 0.8, tint: 'persimmon' }], ri: ['t_roof', { x: 4.2, y: 0.95, z: 0.4, s: 0.8, tint: 'persimmon' }],
      s: ['server', { x: 2.2, z: 2.6, s: 0.7, tag: 'server', tone: 'persimmon', vis: 0, info: ['jvmMain', 'The same rules on the server.'] }],
      pa: ['t_parcel', { x: 0, y: 0.95, z: 0.9, s: 0.55, tint: 'plum', vis: 0, tag: 'price()', tone: 'plum' }],
      pi: ['t_parcel', { x: 0, y: 0.95, z: 0.9, s: 0.55, tint: 'plum', vis: 0, tag: 'price()', tone: 'plum' }],
      ps: ['t_parcel', { x: 0, y: 0.95, z: 0.9, s: 0.55, tint: 'plum', vis: 0, tag: 'price()', tone: 'plum' }],
      card: ['t_card', { x: 0, y: 1.5, z: 1.0, s: 0.95, tint: 'mustard', vis: 0, tag: 'expect', tone: 'mustard' }],
      ka: ['key', { x: -3.4, y: 0.4, z: 2.0, s: 0.95, tint: 'moss', vis: 0, tag: 'actual', tone: 'moss' }],
      ki: ['key', { x: 3.4, y: 0.4, z: 2.0, s: 0.95, tint: 'lake', vis: 0, tag: 'actual', tone: 'lake' }]
    },
    scenes: [
      { tab: 'Shared', code: kt`
// commonMain
fun price(cups: Int) = if (cups >= 10) cups * 180 else cups * 200`, start: ['One kitchen, many shops', 'The recipe is written down once. Who may use it?'], steps: [
        { t: 'Android gets it', p: 'Compiled to bytecode, as a normal library.', line: [2], do: { pa: { vis: 1, x: -3.6, y: 0.1, z: 1.9, hop: 1.2 } } },
        { t: 'iPhone gets it', p: 'Compiled to machine code, as a framework for Xcode. In Swift it is an ordinary function.', line: [2], do: { pi: { vis: 1, x: 3.4, y: 0.1, z: 1.7, hop: 1.2 } } },
        { t: 'The server too', p: 'So the app and the server never disagree about a price.', line: [2], do: { s: { vis: 1 }, ps: { vis: 1, x: 1.1, y: 0.1, z: 2.9, hop: 1.0 }, core: { idle: 'glow' } } }
      ] },
      { tab: 'expect / actual', code: kt`
// commonMain
expect fun openMap(address: String)
// androidMain
actual fun openMap(address: String) { startActivity(...) }
// iosMain
actual fun openMap(address: String) { UIApplication... }`, start: ['Everybody does it differently', 'The common code wants to open a map. There is no such function for all.'], steps: [
        { t: 'The common part makes a promise', p: '<code>expect</code>: there will be a function like this.', line: [2], do: { card: { vis: 1 } } },
        { t: 'Android keeps it', p: 'With its own means.', line: [4], do: { ka: { vis: 1, idle: 'bob' } } },
        { t: 'iOS keeps it', p: 'Now both are complete, and the common code can call the function.', line: [6], do: { ki: { vis: 1, idle: 'bob' }, card: { tag: 'openMap()', tone: 'moss', tint: 'moss' } } }
      ] },
      { tab: 'Missing', code: kt`
// commonMain
expect fun openMap(address: String)
// androidMain
actual fun openMap(address: String) { startActivity(...) }`, set: { card: { vis: 1 }, ka: { vis: 1 } }, start: ['One is missing', 'Nobody has thought of iOS.'], steps: [
        { t: 'The compiler notices', p: 'Not the customer, on their phone.', line: [2], do: { i: { idle: 'shake', tone: 'red', tag: 'iPhone: no actual' }, card: { tone: 'red', tint: 'red', tag: 'expect openMap' } }, pop: ['red', 'Does not compile', "'expect' function openMap has no 'actual' for the iOS targets.", 1, 'Add the actual'] }
      ] },
      { tab: 'java.* ', code: kt`
// commonMain
import java.io.File        // does not exist here`, start: ['A guest from the JVM', 'You copy old code into the common part.'], steps: [
        { t: 'It does not fit', p: 'There is no Java on an iPhone. In common code the compiler only offers what exists everywhere.', line: [2], do: { card: { vis: 1, tag: 'java.io.File', tone: 'red', tint: 'red', idle: 'shake' } }, pop: ['red', "Unresolved reference 'java'", 'Use kotlinx-io or Okio, or move this part to androidMain and jvmMain.', 0, 'Back to the shared recipe'] }
      ] }
    ]
  });

  KTLAB.custom('terminal-lab', function (box) {
    var files = { 'menu.txt': 'tea 2\ncake 4\nsoup x\nmilk 1', 'empty.txt': '' }, code = 0, hist = [], at = 0;
    var goals = KTLAB.goals(['Add up the prices in menu.txt', 'Make the tool fail, then look at the exit code', 'Write only the result into a file, while the warning stays on the screen']);
    var screen = el('div', { class: 'kl-out', style: 'height:19em;overflow:auto', tabindex: '0', role: 'log' }), field = el('input', { type: 'text', class: 'kl-search', 'aria-label': 'Command', placeholder: 'sum menu.txt', autocomplete: 'off', spellcheck: 'false', style: 'font-family:ui-monospace,Menlo,Consolas,monospace' });
    function print(t, kind) { var d = el('div', { style: kind === 'err' ? 'color:#ff9d80' : kind === 'cmd' ? 'color:#ffe2a0;font-weight:700' : '', text: t }); screen.appendChild(d); screen.scrollTop = 1e6; }
    var HELP = 'usage: sum [--strict] FILE\n  adds up the last word of every line\n  --strict   stop at a line without a number';
    function sum(args) {
      var strict = args.indexOf('--strict') >= 0, name = args.filter(function (a) { return a.slice(0, 2) !== '--'; })[0], out = [], err = [];
      if (args.indexOf('--help') >= 0) return { out: HELP, err: '', code: 0 };
      var odd = args.filter(function (a) { return a.slice(0, 2) === '--' && a !== '--strict'; })[0];
      if (odd) return { out: '', err: 'sum: unknown option ' + odd, code: 2 };
      if (!name) return { out: '', err: 'sum: no file given. Try sum --help', code: 2 };
      if (!(name in files)) return { out: '', err: 'sum: ' + name + ': no such file', code: 1 };
      var total = 0; var lines = files[name].split('\n');
      for (var i = 0; i < lines.length; i++) { var w = lines[i].split(' ').pop(); if (!w) continue; if (/^-?\d+(\.\d+)?$/.test(w)) total += +w; else { err.push('sum: line ' + (i + 1) + ': "' + w + '" is no number'); if (strict) return { out: '', err: err.join('\n'), code: 1 }; } }
      return { out: String(total), err: err.join('\n'), code: 0 };
    }
    function run(line) {
      line = line.trim(); if (!line) return; hist.push(line); at = hist.length; print('$ ' + line, 'cmd');
      var target = null, m = /^(.*?)\s*>\s*(\S+)$/.exec(line); if (m) { target = m[2]; line = m[1]; }
      var w = line.split(/\s+/), r, before = code;
      if (w[0] === 'sum') r = sum(w.slice(1));
      else if (w[0] === 'ls') r = { out: Object.keys(files).join('  '), err: '', code: 0 };
      else if (w[0] === 'cat') r = w[1] in files ? { out: files[w[1]], err: '', code: 0 } : { out: '', err: 'cat: ' + (w[1] || '') + ': no such file', code: 1 };
      else if (w[0] === 'echo') { r = { out: w.slice(1).join(' ').replace(/\$\?/g, String(code)), err: '', code: 0 }; if (/\$\?/.test(line) && before) goals.done(1); }
      else if (w[0] === 'clear') { screen.innerHTML = ''; r = { out: '', err: '', code: 0 }; }
      else if (w[0] === 'help') r = { out: 'sum, ls, cat, echo, clear   ($? is the last exit code, > writes into a file)', err: '', code: 0 };
      else r = { out: '', err: w[0] + ': command not found', code: 127 };
      if (r.err) print(r.err, 'err');
      if (target) files[target] = r.out; else if (r.out) print(r.out);
      if (w[0] === 'sum' && r.out === '7' && !target) goals.done(0);
      if (w[0] === 'sum' && target && r.out === '7' && r.err) goals.done(2);
      code = r.code;
    }
    field.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { run(field.value); field.value = ''; }
      else if (e.key === 'ArrowUp' && at > 0) { field.value = hist[--at]; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { at = Math.min(hist.length, at + 1); field.value = hist[at] || ''; e.preventDefault(); }
    });
    var chips = el('div', { class: 'kl-row' }, ['ls', 'sum menu.txt', 'sum --strict menu.txt', 'echo $?', 'sum menu.txt > total.txt', 'cat total.txt', 'sum --help'].map(function (c) { var b = el('button', { type: 'button', class: 'btn small', text: c }); b.addEventListener('click', function () { run(c); }); return b; }));
    var src = el('pre', { class: 'kl-code' }); src.innerHTML = window.highlightCode('fun main(args: Array<String>) {\n    val file = args.lastOrNull() ?: fail(2, "no file given")\n    var sum = 0\n    for ((i, line) in File(file).readLines().withIndex()) {\n        val n = line.substringAfterLast(" ").toIntOrNull()\n        if (n != null) sum += n\n        else System.err.println("line ${i + 1}: no number")\n    }\n    println(sum)\n}\n\nfun fail(code: Int, text: String): Nothing {\n    System.err.println("sum: $text")\n    exitProcess(code)\n}', 'kotlin');
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [screen, field, chips]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [src, goals])]));
    print('A small terminal. Type a command and press Enter, or press one of the buttons.'); print('Red text goes to System.err, the rest is the normal output.', 'err');
  });
})();
