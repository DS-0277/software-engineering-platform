/* Chapter 15: Dart in the Real World */
(function () {
  'use strict';
  /* 15.1 */
  KTLAB.custom('station-terminal', function (box) {
    var trains = [['Comet', 'Oslo', 0], ['Arrow', 'Bergen', 12], ['Swan', 'Malmö', 5], ['Gull', 'Bergen', 0]], hist = [], file = null;
    var screen = el('pre', { class: 'kl-code', style: 'min-height:250px;max-height:340px;overflow:auto;white-space:pre-wrap' }), input = el('input', { type: 'text', value: 'trains --to Bergen', 'aria-label': 'Command', spellcheck: 'false', autocomplete: 'off', style: 'flex:1;min-width:0;font:600 15px/1.4 "JetBrains Mono",monospace;padding:9px 12px;border-radius:10px;border:2px solid #146b66;background:#fbf0d9;color:#33281f' });
    var info = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Find the late trains to Bergen', 'Make the program end with an error', 'Write the list into a file and look into it', 'Ask for help']);
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    var usage = 'Usage: trains [options]\n\n-t, --to      Only trains to this city\n    --late    Only late trains\n-h, --help    Print this usage';
    function exec(cmd) {
      var out = [], err = [], code = 0, args = [], m = cmd.match(/^(.*?)\s*>\s*(\S+)\s*$/), to = null, body = (m ? m[1] : cmd).trim(), w = body.split(/\s+/);
      if (body === 'cat list.txt' || body === 'type list.txt') { if (file === null) { err.push('cat: list.txt: No such file'); code = 1; } else { out.push(file); goals.done(2); } }
      else if (w[0] === 'clear') { hist = []; draw(); return; }
      else if (w[0] !== 'trains') { err.push(w[0] + ': command not found'); code = 127; }
      else {
        args = w.slice(1); var late = false, help = false;
        for (var i = 0; i < args.length && !code; i++) {
          if (args[i] === '--late') late = true; else if (args[i] === '--help' || args[i] === '-h') help = true;
          else if (args[i] === '--to' || args[i] === '-t') { if (i + 1 >= args.length) { err.push('Missing argument for "to".\n\n' + usage); code = 64; } else to = args[++i]; }
          else if (/^--to=/.test(args[i])) to = args[i].slice(5);
          else if (/^-/.test(args[i])) { err.push('Could not find an option named "' + args[i] + '".\n\n' + usage); code = 64; }
        }
        if (!code && help) { out.push(usage); goals.done(3); }
        else if (!code) {
          var r = trains.filter(function (t) { return (!to || t[1].toLowerCase() === to.toLowerCase()) && (!late || t[2] > 0); });
          if (!r.length) { err.push('No trains found.'); code = 1; }
          r.forEach(function (t) { out.push(t[0].padEnd(7) + t[1].padEnd(8) + (t[2] ? '+' + t[2] + ' min' : 'on time')); });
          if (late && to && /bergen/i.test(to) && r.length) goals.done(0);
        }
      }
      if (m) { file = out.join('\n'); out = []; }
      if (code) goals.done(1);
      hist.push({ cmd: cmd, out: out.join('\n'), err: err.join('\n'), code: code });
      info.innerHTML = '<b>What main received:</b> <code>' + esc(JSON.stringify(args)) + '</code><br><b>stdout</b> ' + (m ? 'went into the file <code>' + esc(m[2]) + '</code>' : out.length ? 'went to the screen' : 'is empty') + '. <b>stderr</b> ' + (err.length ? 'has a message, shown in red' : 'is empty') + '.<br><b>exitCode:</b> ' + code + ' (' + (code === 0 ? 'all is well' : code === 64 ? 'called in the wrong way' : code === 127 ? 'the terminal does not know this program' : 'something went wrong') + ')';
      draw();
    }
    function draw() {
      screen.innerHTML = hist.map(function (h) { return '<span style="color:#e8b53a">$ ' + esc(h.cmd) + '</span>\n' + (h.out ? esc(h.out) + '\n' : '') + (h.err ? '<span style="color:#ff9d86">' + esc(h.err) + '</span>\n' : ''); }).join('') || ' ';
      screen.scrollTop = screen.scrollHeight;
    }
    function go() { if (input.value.trim()) exec(input.value.trim()); }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    var quick = el('div', { class: 'kl-row' }, ['trains', 'trains --late', 'trains -t Bergen --late', 'trains --to', 'trains --fast', 'trains > list.txt', 'cat list.txt', 'trains --help'].map(function (c) { return KTLAB.btn(c, function () { input.value = c; exec(c); }); }));
    box.appendChild(el('div', { class: 'kl-row', style: 'flex-wrap:nowrap' }, [input, KTLAB.btn('Enter', go)])); box.appendChild(quick);
    box.appendChild(el('div', { class: 'kl-two' }, [screen, el('div', { style: 'display:grid;gap:12px;align-content:start' }, [info, goals])]));
    exec('trains --to Bergen');
  });

  /* 15.2 */
  KT3D.lab('request-journey-3d', {
    set: 'station', view: { dist: 12.5, y: 1.3, z: 0.6, pitch: 0.27 },
    actors: {
      req: ['envelope', { x: -4.6, y: 1.1, z: 1.2, s: 1.3, tint: 'mustard', tag: 'GET /trains/1', tone: 'mustard', info: ['Request', 'A method, an address, headers and perhaps a body.'] }],
      log: ['desk', { x: -2.9, z: 0, s: 0.75, tag: 'logRequests', tone: 'lake', info: ['Middleware', 'Sees every request on the way in and every response on the way out.'] }], gate: ['turnstile', { x: -0.7, z: 0.9, s: 1.0, tag: 'onlyWithTicket', tone: 'plum' }], arm: ['t_paddle', { x: -0.7, z: 0.9, s: 1.0, tint: 'red' }],
      sign: ['signpost', { x: 1.4, z: 0, s: 1.0, tag: 'Router', tone: 'dark' }], bot: ['bot', { x: 3.6, z: 0.4, s: 0.9, ry: -0.6, tag: 'handler', tone: 'teal' }], book: ['t_book', { x: 4.8, y: 0.05, z: 1.8, s: 1, tint: 'teal', vis: 0 }]
    },
    scenes: [
      { tab: 'With a ticket', code: dt`
final app = const Pipeline()
    .addMiddleware(logRequests())
    .addMiddleware(onlyWithTicket)
    .addHandler(router.call);

final router = Router()
  ..get('/trains/<id>', oneTrain);`, start: ['A request arrives', 'It has to pass through all layers, from the outside to the inside.'], steps: [
        { t: 'The log', p: 'Writes down the time and passes the request on.', line: [2], do: { req: { x: -2.9, y: 1.5 }, log: { idle: 'nod' } } },
        { t: 'The gate', p: 'The ticket is right. It may pass.', line: [3], do: { log: { idle: '' }, req: { x: -0.7, y: 1.6 }, gate: { idle: 'glow' }, arm: { ry: 1.4 } } },
        { t: 'The router', p: 'Method GET, path <code>/trains/1</code>: that fits this route. <code>id</code> is <code>1</code>.', line: [6, 7], do: { gate: { idle: '' }, req: { x: 1.4, y: 2.1 }, sign: { idle: 'nod' } } },
        { t: 'The handler', p: 'An ordinary function. It turns the request into a response.', line: [7], do: { sign: { idle: '' }, req: { x: 2.55, y: 1.15, z: 1.5 }, bot: { arm: [1.4, 1.4], eye: 'green' } } },
        { t: 'All the way back', p: 'The response passes the same layers in the other direction. The log can now note the 200.', line: [2, 3], do: { bot: { arm: [0, 0] }, req: { x: -2.9, y: 1.5, z: 1.2, hop: 1.1, tint: 'moss', tag: '200 OK', tone: 'moss' }, log: { idle: 'nod', tag: 'GET /trains/1 200' } } }
      ] },
      { tab: 'Without a ticket', code: dt`
Handler onlyWithTicket(Handler inner) => (request) =>
    request.headers['authorization'] == 'secret'
        ? inner(request)
        : Response.forbidden('No ticket');`, start: ['The same address, but no ticket', 'How far will it get?'], steps: [
        { t: 'Through the log', p: 'It writes down everybody.', line: [1], do: { req: { x: -2.9, y: 1.5 }, log: { idle: 'nod' } } },
        { t: 'Stop', p: 'The middleware answers by itself. It never calls <code>inner</code>, so router and handler know nothing of it.', line: [4], do: { log: { idle: '' }, req: { x: -1.7, y: 1.2, tint: 'red', tag: '403', tone: 'red', idle: 'shake' }, arm: { idle: 'shake' }, bot: { look: -0.4 } }, pop: ['red', '403 Forbidden', 'Exactly as planned. The check stands in one place, not in each handler.', 0, 'With a ticket'] }
      ] },
      { tab: 'The wrong order', code: dt`
final app = const Pipeline()
    .addMiddleware(onlyWithTicket)
    .addMiddleware(logRequests())
    .addHandler(router.call);`, set: { log: { x: -0.7, z: 0 }, gate: { x: -2.9 }, arm: { x: -2.9 } }, start: ['Two lines swapped', 'The first middleware is the outermost.'], steps: [
        { t: 'Turned away at once', p: 'The 403 goes back before the log has seen anything.', line: [2], do: { req: { x: -3.9, y: 1.2, tint: 'red', tag: '403', tone: 'red', idle: 'shake' }, arm: { idle: 'shake' }, log: { idle: 'shake', tag: 'saw nothing' } }, pop: ['red', 'Nobody noticed', 'A hundred wrong attempts, and the log is empty. Put the log on the outside.', 0, 'The right order'] }
      ] }
    ]
  });

  KTINFO.sheet('web-bridge', {
    title: 'Dart and the browser', c: 'lake', sub: 'Two languages, one page, and a bridge between them.',
    blocks: [
      { cols: [
        { flow: [['`main.dart`', 'your program'], ['`dart compile js`', 'runs in every browser'], ['`main.js`', 'numbers like in JavaScript']], title: 'Way 1: JavaScript', c: 'mustard' },
        { flow: [['`main.dart`', 'the same program'], ['`dart compile wasm`', 'for newer browsers'], ['`main.wasm`', 'fast, numbers as usual']], title: 'Way 2: WebAssembly', c: 'plum' }
      ] },
      { table: [['`int`, `double`, `String`, `bool`', 'by themselves', 'by themselves'], ['`List<JSAny>`', '`list.toJS`', '`array.toDart`'], ['Function', '`f.toJS`', '`callAsFunction`'], ['Future', '`future.toJS`', '`promise.toDart`'], ['Your own object', '`x.toJSBox`', '`box.toDart`']], head: ['What', 'To JavaScript', 'To Dart'], title: 'Over the bridge', c: 'teal' },
      { cards: [
        { op: '@JS()', c: 'teal', title: 'A function from there', code: "@JS('Math.max')\nexternal int jsMax(\n    int a, int b);" },
        { op: 'type', c: 'plum', title: 'An object from there', code: 'extension type Doc(JSObject _)\n    implements JSObject {\n  external String get title;\n}' },
        { op: 'web', c: 'moss', title: 'The whole browser', code: "import 'package:web/web.dart'\n    as web;\nweb.document.title = 'Hi';" }
      ] },
      { cols: [
        { strip: [['`dart:html`', 'now `package:web`'], ['`package:js`', 'now `dart:js_interop`'], ['`dart:js_util`', 'now `dart:js_interop_unsafe`']], title: 'Old tutorials say', bad: true },
        { strip: [['`dart:io`', 'take `package:http`'], ['`dart:isolate`', 'a web worker'], ['`dart:ffi`', 'WebAssembly from C']], title: 'Not in the browser', c: 'mustard' }
      ] },
      { note: 'The compiler believes what you declare as `external`. Whether it is true, you find out when it runs.' }
    ]
  });

  KTINFO.sheet('ffi-map', {
    title: 'A call to C', c: 'mustard', sub: 'What happens between your Dart line and the old library.',
    blocks: [
      { flow: [['`countLetters("Oslo")`', 'your friendly Dart function'], ['`toNativeUtf8`', 'the text is copied into C memory'], ['`count_letters(p)`', 'the C function runs'], ['the arena', 'gives the memory back'], ['`4`', 'an ordinary int']], title: 'One call, step by step', c: 'teal' },
      { cols: [
        { table: [['`int32_t`', '`Int32`', '`int`'], ['`uint8_t`', '`Uint8`', '`int`'], ['`float`', '`Float`', '`double`'], ['`double`', '`Double`', '`double`'], ['`char*`', '`Pointer<Utf8>`', 'via `toDartString`'], ['`struct`', '`Struct`', 'a class with fields']], head: ['In C', 'In @Native', 'In Dart'], title: 'Who is who?', c: 'plum' },
        { code: "@Native<Int32 Function(\n    Int32, Int32)>()\nexternal int add(\n    int a, int b);", title: 'The declaration', c: 'lake', marks: [[1, 'The C side, with exact sizes.'], [3, 'The Dart side. No body, because it is over there.']] }
      ] },
      { pair: [
        { title: 'By hand', rows: [['final p = malloc<Int32>(10);', 'borrowed'], ['use(p);', 'if this throws …', 1], ['malloc.free(p);', '… this never happens', 1]] },
        { title: 'With an arena', rows: [['using((arena) {', 'opens'], ['  final p = arena<Int32>(10);\n  use(p);', 'borrowed from the arena'], ['});', 'always gives everything back']] }
      ] },
      { cards: [
        { op: 'ffigen', c: 'moss', title: 'Writes the declarations', text: 'From the `.h` file. For big libraries.' }, { op: 'hook', c: 'persimmon', title: 'Builds the C part', text: '`hook/build.dart` runs by itself with `dart run` and `dart build`.' },
        { op: 'jnigen', c: 'lake', title: 'For Java and Kotlin', text: 'The same idea for Android.' }
      ], title: 'Helpers' },
      { strip: [['Give back twice', 'a crash, perhaps much later'], ['Use after giving back', 'nonsense or a crash'], ['Wrong size in `@Native`', 'no warning at all'], ['A long C call', 'blocks the isolate: use `Isolate.run`']], title: 'Here nobody protects you', bad: true },
      { note: 'Keep pointers inside one file. To the outside: strings, lists, exceptions and `close()`.' }
    ]
  });
})();
