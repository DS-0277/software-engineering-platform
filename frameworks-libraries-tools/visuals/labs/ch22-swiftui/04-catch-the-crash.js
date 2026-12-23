// 22.4 · lab: a stopped app. Read the message, walk the stack, ask the console, choose the repair
(function () {
  var CASES = [
    { t: 'Removing the last bun', msg: 'Thread 1: Fatal error: Index out of range',
      stack: [['Array._checkSubscript', 'Swift itself. It noticed the bad index, but did not choose it.'], ['Array.subscript.getter', 'Still Swift.'], ['BasketView.body.getter · BasketView.swift:31', ''], ['BakeryApp.main', 'The start of the app. Everything passes through here.']], own: 2,
      code: 'Text("Last: \\(basket.items[basket.items.count - 1].name)")',
      ask: [['p basket.items.count', '(Int) 0', 1], ['p basket.total', '(Double) 0', 0], ['po basket.owner', '"Ana"', 0]],
      fix: [['if let last = basket.items.last { Text("Last: \\(last.name)") }', 'Right. With an empty basket there is no last item, and the code now says so.'], ['Text("Last: \\(basket.items[0].name)")', 'An empty list has no item 0 either. The same crash.'], ['Text("Last: \\(basket.items.last!.name)")', 'The message changes to "unexpectedly found nil". It still crashes.']] },
    { t: 'Opening a guest profile', msg: 'Thread 1: Fatal error: Unexpectedly found nil while unwrapping an Optional value',
      stack: [['_assertionFailure', 'Swift itself, stopping the app.'], ['ProfileHeader.body.getter · ProfileHeader.swift:9', ''], ['ViewBodyAccessor.updateBody', 'SwiftUI, asking for the body.'], ['BakeryApp.main', 'The start of the app.']], own: 1,
      code: 'Text(user.nickname!)',
      ask: [['p user.id', '(Int) 0', 0], ['p user.nickname', '(String?) nil', 1], ['p user.orders.count', '(Int) 0', 0]],
      fix: [['Text(user.nickname ?? "Guest")', 'Right. A missing nickname is normal for a guest, so it gets a normal answer.'], ['if user.id != 0 { Text(user.nickname!) }', 'It works until a real user has no nickname.'], ['let nickname: String = user.nickname!', 'The crash only moves to another line.']] },
    { t: 'Loading an old order', msg: 'Thread 1: Fatal error: \'try!\' expression unexpectedly raised an error: DecodingError.keyNotFound: Key \'shelf\' not found in keyed decoding container.',
      stack: [['swift_unexpectedError', 'Swift itself, reporting the error.'], ['OrderStore.load() · OrderStore.swift:18', ''], ['OrderList.body.getter · OrderList.swift:12', 'Your code too, but it only asked for the orders. Start one line higher.'], ['BakeryApp.main', 'The start of the app.']], own: 1,
      code: 'return try! JSONDecoder().decode([Order].self, from: data)',
      ask: [['p data.count', '(Int) 412', 0], ['po String(decoding: data, as: UTF8.self)', '[{"id":7,"customer":"Ana","status":"placed"}]', 1], ['p Date.now', '2026-12-24 08:15:02', 0]],
      fix: [['Make it var shelf: Int?, and use try with do and catch', 'Right. An order without a shelf is a real case, and a broken file should not close the app.'], ['Send "shelf": 0 from the server', 'Then the app sends customers to shelf 0. And orders already saved stay broken.'], ['Use try? and return an empty list', 'No crash, but the customer sees no orders and nobody learns why.']] }
  ];
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  VIS.list.push({ lesson: 'sw-debugging', after: 'How it works', kind: 'widget', name: 'sw-catch-crash', title: 'Lab: catch the crash' });
  VIS.widgets['sw-catch-crash'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w fl-red sw-crash'; host.appendChild(w);
    var at = 0, done = {}, step, note, log;
    function reset(i) { at = i; step = 0; note = ''; log = []; draw(); }
    function draw() {
      var c = CASES[at], T = ['1. Click the first line of the call stack that you can repair', '2. Ask the console for the value that explains it', '3. Choose the repair', 'Repaired'];
      var order = [0, 1, 2].map(function (i) { return (i + at + 1) % 3; });
      w.innerHTML = '<p class="fl-lead">Three crashes from the bakery app. For each one, find the line, find the value, then repair the cause.</p><div class="fl-red-l">' + CASES.map(function (x, i) { return '<button type="button" data-i="' + i + '" class="' + (i === at ? 'on' : '') + '">' + (done[i] ? '✓' : '✕') + ' ' + esc(x.t) + '</button>'; }).join('') + '</div>' +
        '<pre class="red">' + esc(c.msg) + '</pre><h4>' + T[step] + '</h4><div class="fl-red-g"><div><h4>Call stack</h4><div class="sw-stack">' + c.stack.map(function (s, i) { return '<button type="button" data-s="' + i + '" class="' + (step > 0 && i === c.own ? 'ok' : '') + '">' + i + '  ' + esc(s[0]) + '</button>'; }).join('') + '</div></div>' +
        '<div><h4>' + (step ? 'The line' : 'Editor') + '</h4><pre>' + (step ? esc(c.code) : 'Choose a line of the stack to open it here.') + '</pre>' + (step ? '<h4>Console</h4><pre class="sw-log">' + (log.length ? log.map(esc).join('\n') : '(lldb)') + '</pre>' : '') + '</div></div>' +
        (step === 1 ? '<div class="fl-red-o">' + c.ask.map(function (a, i) { return '<button type="button" data-a="' + i + '"><code>' + esc(a[0]) + '</code></button>'; }).join('') + '</div>' : '') +
        (step >= 2 ? '<div class="fl-red-o">' + order.map(function (o) { return '<button type="button" data-o="' + o + '" class="' + (step === 3 && o === 0 ? 'ok' : '') + '"><code>' + esc(c.fix[o][0]) + '</code></button>'; }).join('') + '</div>' : '') +
        '<p class="fl-red-a" aria-live="polite">' + esc(note) + '</p>';
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'), c = CASES[at]; if (!b) return;
      var g = function (k) { return b.hasAttribute('data-' + k) ? +b.getAttribute('data-' + k) : -1; };
      if (g('i') >= 0) return reset(g('i'));
      if (g('s') >= 0 && step === 0) { if (g('s') === c.own) { step = 1; note = 'Your own code. This is the line that asked for something impossible.'; } else note = c.stack[g('s')][1]; }
      else if (g('a') >= 0) { var a = c.ask[g('a')]; log.push('(lldb) ' + a[0], a[1]); if (a[2]) { step = 2; note = 'That explains it.'; } else note = 'True, but it does not explain the crash. Look at what the line uses.'; }
      else if (g('o') >= 0 && step === 2) { note = c.fix[g('o')][1]; if (g('o') === 0) { step = 3; done[at] = 1; if (Object.keys(done).length === CASES.length) note += ' All three crashes are repaired.'; } }
      else return;
      draw();
    });
    reset(0);
  };
})();
