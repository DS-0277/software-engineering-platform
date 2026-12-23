/* Chapter 15: Capstone projects. Every lesson has a plan (infographic) and something to play with. */
(function () {
  'use strict';
  function plan(name, c, title, sub, flow, checks, note) {
    KTINFO.sheet(name, { title: title, sub: sub, c: c, blocks: [
      { title: 'The way to the finished program', flow: flow },
      { title: 'What the checks look at', table: checks, head: ['Situation', 'What must happen'] },
      { note: note }
    ] });
  }
  plan('plan-splitter', 'moss', 'Plan: the expense splitter', 'Text comes in, text goes out. In between there are four small functions, and each can be tested alone.', [
    ['parse', 'A line becomes an `Expense`. Milestone: the project'], ['share', 'Cents are shared out, with a fair rest. Milestone 1'], ['balances', 'Paid minus used, one number for each person'], ['settle', 'The largest first. Milestone 2'], ['render', 'Cents become `24.00`, at the very end']
  ], [['10.00 for three', 'No cent is lost'], ['`90`, `90.5`, `90.50`', 'All are read, without `Double`'], ['The payer did not take part', 'They get everything back'], ['Line 3 is nonsense', 'The message names line 3']], 'Calculate in whole cents. Turn them into text only when a human wants to read them.');
  plan('plan-adventure', 'plum', 'Plan: the text adventure', 'The game is one function: old state and command in, new state and text out.', [
    ['parse', 'Text becomes a `Command`. Milestone 1'], ['problems', 'Is the map complete? Milestone 2'], ['step', 'One `when` over all commands. The project'], ['main', 'Reads, calls `step`, prints. Nothing more']
  ], [['A way that does not exist', 'The state stays exactly the same'], ['A locked door', 'It opens if the key is in the bag'], ['Three things in the bag', 'A fourth does not fit'], ['The treasure is taken', 'Won, and the game is over']], 'Keep what changes in one value. Then every situation in the game is one line in a test.');
  plan('plan-recipes', 'persimmon', 'Plan: the recipe language', 'From the smallest word of the language to the whole sentence.', [
    ['Units', '`400.ml`, `1.5.kg`: extension properties. Milestone 1'], ['Steps', 'A builder with a lambda with receiver. Milestone 2'], ['of and +', 'Infix and operator, only inside the block'], ['recipe', 'Puts it together and checks it. The project']
  ], [['`serves` inside `steps`', 'Does not compile, thanks to `@DslMarker`'], ['No steps', 'A clear message when it is built'], ['Scaled to 4 people', 'New amounts, the old recipe unchanged'], ['"a little sugar"', 'Has no amount and stays as it is']], 'Write down first how it should read. Then build the classes until it compiles.');
  plan('plan-library', 'lake', 'Plan: the library manager', 'Layers that know as little as possible about each other.', [
    ['Store<T>', 'Keeps things with an id. Milestone 1'], ['CountingStore', 'One more ability, by delegation. Milestone 1'], ['encode, decode', 'Fields to a line and back. Milestone 2'], ['Library', 'The rules, and a sealed result. The project']
  ], [['The book is already lent', '`AlreadyLent`, with the name'], ['A fourth book', '`TooMany(3)`'], ['Ten days late', '100 cents, and never more than 500'], ['A title with `|` in it', 'Survives saving and loading']], 'What happens every day belongs into the return type. Exceptions are for the rest.');
  plan('plan-cafe', 'rose', 'Plan: the café simulator', 'One queue, a few workers, and a clock that costs no time.', [
    ['processAll', 'A team works through a list. Milestone 1'], ['visit', 'Order, wait, or lose patience. Milestone 2'], ['barista', 'A loop over the channel. Milestone 2'], ['simulate', 'A whole morning with a report. The project']
  ], [['Two baristas', 'Work at the same time'], ['A guest leaves before their turn', 'The cup is never started'], ['A guest leaves too late', 'The cup is finished, and wasted'], ['The last guest is gone', 'The channel closes, and everybody goes home']], 'Every coroutine has somebody who waits for it. That is structured concurrency.');
  plan('plan-dashboard', 'teal', 'Plan: the live dashboard', 'Many cold flows become one state, and a few events.', [
    ['Flow<Int>', 'One for each sensor, and it may fail'], ['asEvents', '`retryWhen` and silence, for each alone'], ['merge', 'One stream for all. Milestone 2 listens here'], ['scan', 'Your reducer. Milestone 1'], ['stateIn', 'The `StateFlow` for the screen']
  ], [['A cable breaks', 'Offline, and tried again after one second'], ['Five seconds of silence', 'Offline, until the next value'], ['Three high values in a row', 'One warning, not three'], ['Ten screens look at it', 'Each sensor is collected once']], 'What is, is a state. What has happened, is an event.');

  /* ---------- the splitter: receipts, balances, payments ---------- */
  KTLAB.custom('settle-lab', function (box) {
    var R = [['Ada', 9000, 'hotel', ['Ada', 'Ben', 'Cleo']], ['Ben', 3000, 'dinner', ['Ada', 'Ben']], ['Cleo', 900, 'coffee', ['Ada', 'Ben', 'Cleo']], ['Ben', 1000, 'taxi', ['Ada', 'Ben', 'Cleo']]];
    var on = [true, true, true, false], bal, pays;
    var goals = KTLAB.goals(['Settle the first three receipts', 'Add the taxi: 10.00 for three. Who carries the extra cent?', 'Find a choice of receipts that needs only one payment']);
    var left = el('div', { style: 'display:grid;gap:8px;align-content:start' }), bars = el('div', { class: 'ki-bars' }), out = el('pre', { class: 'kl-out' }), next = KTLAB.btn('One payment', pay, 'run');
    function m(c) { var a = Math.abs(c); return (c < 0 ? '−' : '') + Math.floor(a / 100) + '.' + String(a % 100).padStart(2, '0'); }
    function start() {
      bal = { Ada: 0, Ben: 0, Cleo: 0 }; pays = [];
      R.forEach(function (r, i) { if (!on[i]) return; bal[r[0]] += r[1]; var n = r[3].length, b = Math.floor(r[1] / n), rest = r[1] % n; r[3].forEach(function (p, j) { bal[p] -= b + (j < rest ? 1 : 0); }); });
      show();
    }
    function pay() {
      var names = Object.keys(bal), lo = names[0], hi = names[0];
      names.forEach(function (n) { if (bal[n] < bal[lo]) lo = n; if (bal[n] > bal[hi]) hi = n; });
      var c = Math.min(-bal[lo], bal[hi]); if (c <= 0) return;
      bal[lo] += c; bal[hi] -= c; pays.push(lo + ' pays ' + hi + ' ' + m(c)); show();
      if (names.every(function (n) { return bal[n] === 0; })) { if (on[0] && on[1] && on[2] && !on[3]) goals.done(0); if (on[3]) goals.done(1); if (pays.length === 1) goals.done(2); }
    }
    function show() {
      left.innerHTML = '';
      R.forEach(function (r, i) { var c = el('input', { type: 'checkbox' }); c.checked = on[i]; c.addEventListener('change', function () { on[i] = c.checked; start(); }); left.appendChild(el('label', { class: 'kl-check' }, [c, el('span', { text: r[0] + ' ' + m(r[1]) + ' ' + r[2] + ': ' + r[3].join(', ') })])); });
      bars.innerHTML = ''; var max = Math.max(1, Math.abs(bal.Ada), Math.abs(bal.Ben), Math.abs(bal.Cleo));
      Object.keys(bal).forEach(function (n) { var v = bal[n]; bars.appendChild(el('div', { style: '--c:' + (v < 0 ? '#b04a1c' : '#4d6b2b') }, [el('span', { class: 'l', text: n }), el('span', { class: 'tr' }, [el('span', { style: 'width:' + Math.abs(v) / max * 100 + '%' })]), el('b', { text: m(v) }), el('small', { text: v < 0 ? 'has to pay' : v > 0 ? 'gets money back' : 'settled' })])); });
      var done = bal.Ada === 0 && bal.Ben === 0 && bal.Cleo === 0; next.disabled = done;
      out.textContent = pays.concat(done ? ['all settled'] : ['sum of all balances: ' + m(bal.Ada + bal.Ben + bal.Cleo)]).join('\n');
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [left, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [bars, out, el('div', { class: 'kl-row' }, [next, resetBtn(start)])])]));
    start();
  });

  /* ---------- the adventure: play it, and watch the state ---------- */
  KTLAB.custom('adventure-lab', function (box) {
    var W = {
      garden: { t: 'Garden', x: 1, y: 1, e: { north: ['tower', 'key'], east: ['shed'], west: ['pond'] } },
      shed: { t: 'Shed', x: 2, y: 1, e: { west: ['garden'] } },
      pond: { t: 'Pond', x: 0, y: 1, e: { east: ['garden'] } },
      tower: { t: 'Tower', x: 1, y: 0, e: { south: ['garden'] } }
    }, S0 = { room: 'garden', things: { garden: ['lamp'], shed: ['key', 'rope'], pond: ['frog'], tower: ['crown'] }, bag: [], won: false };
    var s, past;
    var goals = KTLAB.goals(['Find out why the tower is closed', 'Carry the crown', 'Undo a step. It costs one line, because the old state still exists']);
    var map = el('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px' }), log = el('div', { class: 'kl-out', role: 'log', style: 'height:13em;overflow:auto' }), acts = el('div', { class: 'kl-row' }), st = el('pre', { class: 'kl-code' });
    function copy(x) { return JSON.parse(JSON.stringify(x)); }
    function see(x) { var h = x.things[x.room]; return W[x.room].t + '.' + (h.length ? ' You see: ' + h.slice().sort().join(', ') + '.' : ''); }
    function step(cmd) {
      var n = copy(s), w = cmd.split(' '), t, ex = W[s.room].e[cmd];
      if (s.won) t = 'The game is over.';
      else if (cmd === 'look') t = see(s);
      else if (w[0] === 'take') { if (s.bag.length >= 3) t = 'Your bag is full.'; else { n.things[s.room] = s.things[s.room].filter(function (x) { return x !== w[1]; }); n.bag.push(w[1]); n.won = w[1] === 'crown'; t = 'You take the ' + w[1] + '.' + (n.won ? ' You have won!' : ''); if (n.won) goals.done(1); } }
      else if (w[0] === 'drop') { n.bag = s.bag.filter(function (x) { return x !== w[1]; }); n.things[s.room].push(w[1]); t = 'You drop the ' + w[1] + '.'; }
      else if (!ex) t = 'You cannot go ' + cmd + '.';
      else if (ex[1] && s.bag.indexOf(ex[1]) < 0) { t = 'The way is locked. You need: ' + ex[1] + '.'; goals.done(0); }
      else { n.room = ex[0]; t = see(n); }
      if (JSON.stringify(n) !== JSON.stringify(s)) past.push(s);
      s = n; say('> ' + cmd, 1); say(t); show();
    }
    function say(t, c) { log.appendChild(el('div', { text: t, style: c ? 'color:#ffe2a0;font-weight:700' : '' })); log.scrollTop = 1e6; }
    function b(text, fn, off) { var x = el('button', { type: 'button', class: 'btn small', text: text, onclick: fn }); x.disabled = !!off; return x; }
    function show() {
      map.innerHTML = '';
      for (var y = 0; y < 2; y++) for (var x = 0; x < 3; x++) {
        var id = Object.keys(W).filter(function (k) { return W[k].x === x && W[k].y === y; })[0], here = id === s.room;
        map.appendChild(id ? el('div', { class: 'kl-var', style: '--c:' + (here ? '#b04a1c' : '#8a7560') + ';text-align:center' + (here ? ';outline:3px solid #b04a1c' : '') }, [el('b', { text: W[id].t }), el('small', { text: here ? 'you are here' : id === 'tower' && s.bag.indexOf('key') < 0 ? 'locked' : 'open' })]) : el('div'));
      }
      acts.innerHTML = '';
      ['north', 'south', 'west', 'east', 'look'].forEach(function (d) { acts.appendChild(b(d, function () { step(d); })); });
      s.things[s.room].forEach(function (t) { acts.appendChild(b('take ' + t, function () { step('take ' + t); })); });
      s.bag.forEach(function (t) { acts.appendChild(b('drop ' + t, function () { step('drop ' + t); })); });
      acts.appendChild(b('undo', function () { s = past.pop(); say('(back to the state before)', 1); goals.done(2); show(); }, !past.length));
      function q(l) { return l.map(function (t) { return '"' + t + '"'; }).join(', '); }
      st.innerHTML = window.highlightCode('State(\n    room = "' + s.room + '",\n    things = mapOf(\n' + Object.keys(s.things).map(function (r) { return '        "' + r + '" to setOf(' + q(s.things[r]) + ')'; }).join(',\n') + '\n    ),\n    bag = setOf(' + q(s.bag) + '),\n    won = ' + s.won + '\n)', 'kotlin');
    }
    function start() { s = copy(S0); past = []; log.innerHTML = ''; say(see(s)); show(); }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [map, log, acts]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [st, goals, el('div', { class: 'kl-row' }, [resetBtn(start)])])]));
    start();
  });

  /* ---------- the recipe language: words on the left, recipe on the right ---------- */
  KTLAB.custom('recipe-lab', function (box) {
    var L = [
      ['400.ml of "water"', 'i', ['water', 400, 'ml']], ['3.pieces of "cardamom"', 'i', ['cardamom', 3, '']], ['+"a little sugar"', 'i', ['a little sugar', null]],
      ['step("Boil the water")', 's', ['Boil the water', '']], ['step("Let it draw", 4.minutes)', 's', ['Let it draw', '4m']], ['serves(6)          // inside steps', 'x'], ['"400" of "water"', 'y']
    ], on, people;
    var goals = KTLAB.goals(['Build a recipe that passes all checks', 'Find a line that the compiler does not allow', 'Cook for one: what becomes of 3 cardamoms?']);
    var checks = el('div', { style: 'display:grid;gap:8px' }), code = el('pre', { class: 'kl-code' }), card = el('div', { class: 'kl-card' }), out = el('div', { class: 'kl-out', style: 'white-space:pre-wrap' });
    var who = KTLAB.seg(['for 1', 'for 2', 'for 4', 'for 10'], function (i) { people = [1, 2, 4, 10][i]; if (i === 0 && on[1]) goals.done(2); show(); });
    function show() {
      checks.innerHTML = '';
      L.forEach(function (l, i) { var c = el('input', { type: 'checkbox' }); c.checked = on[i]; c.addEventListener('change', function () { on[i] = c.checked; show(); }); checks.appendChild(el('label', { class: 'kl-check' }, [c, el('code', { text: l[0], style: 'overflow-wrap:anywhere' })])); });
      function lines(k) { return L.filter(function (l, i) { return on[i] && k.indexOf(l[1]) >= 0; }).map(function (l) { return '        ' + l[0].replace(/ {3,}\/\/.*/, '') + '\n'; }).join(''); }
      code.innerHTML = window.highlightCode('recipe("chai") {\n    serves(2)\n    ingredients {\n' + lines('iy') + '    }\n    steps {\n' + lines('sx') + '    }\n}', 'kotlin');
      var ing = L.filter(function (l, i) { return on[i] && l[1] === 'i'; }), st = L.filter(function (l, i) { return on[i] && l[1] === 's'; });
      var err = on[5] ? 'Does not compile.\n\'fun serves(people: Int): Unit\' cannot be called in this context with an implicit receiver. Use an explicit receiver if necessary.' : on[6] ? 'Does not compile.\nUnresolved reference: "of" is declared for Amount, not for String.' : !ing.length ? 'IllegalArgumentException: chai: no ingredients' : !st.length ? 'IllegalArgumentException: chai: no steps' : '';
      if (on[5] || on[6]) goals.done(1); if (!err) goals.done(0);
      out.hidden = !err; out.textContent = err; out.classList.add('bad'); card.hidden = !!err;
      card.innerHTML = '<h4>chai (for ' + people + ')</h4><ul>' + ing.map(function (l) { return '<li>' + (l[2][1] === null ? '' : l[2][1] * people / 2 + ' ' + l[2][2] + ' ') + l[2][0] + '</li>'; }).join('') + '</ul><ol>' + st.map(function (l) { return '<li>' + l[2][0] + (l[2][1] ? ' (' + l[2][1] + ')' : '') + '</li>'; }).join('') + '</ol>';
    }
    function start() { on = [true, false, true, false, false, false, false]; people = 2; who.set(1); show(); }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [checks, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [code, who, card, out, el('div', { class: 'kl-row' }, [resetBtn(start)])])]));
    start();
  });

  /* ---------- the library in 3D: layers around a chest ---------- */
  KT3D.lab('library-desk-3d', {
    set: 'study', view: { dist: 12.5, y: 1.4, z: 0.3, pitch: 0.25 },
    actors: {
      lib: ['bot', { x: -0.4, z: 0.7, s: 1.05, tag: 'Library', tone: 'plum', info: ['Library', 'Knows the rules. It does not know how things are kept.'] }],
      desk: ['table', { x: -0.4, z: 2.0, s: 0.72, sx: 1.6 }],
      store: ['cabinet', { x: 4.0, z: 0.2, s: 0.95, tag: 'MemoryStore', tone: 'teal', info: ['Store<T>', 'Keeps anything that has an id. It does not know what a book is.'] }],
      ada: ['ann', { x: -4.0, z: 1.5, s: 1.0, tag: 'Ada', tone: 'persimmon', ry: 0.9 }],
      ben: ['ben', { x: -2.3, z: 3.2, s: 0.95, tag: 'Ben', tone: 'lake', ry: 0.7, vis: 0 }],
      book: ['t_book', { x: 3.6, y: 0.9, z: 1.1, s: 1.0, tint: 'persimmon', tag: 'Dune', tone: 'persimmon', vis: 0 }],
      b2: ['t_book', { x: -1.2, y: 0.75, z: 2.0, s: 0.75, tint: 'lake', vis: 0 }], b3: ['t_book', { x: -1.2, y: 0.95, z: 2.0, s: 0.75, tint: 'moss', vis: 0 }], b4: ['t_book', { x: -1.2, y: 1.15, z: 2.0, s: 0.75, tint: 'mustard', vis: 0 }],
      slip: ['t_card', { x: -0.2, y: 1.15, z: 2.2, s: 0.9, tint: 'cream', vis: 0, tag: 'Ok(due = 21)', tone: 'moss' }],
      count: ['stamp', { x: 2.5, y: 0, z: 1.9, s: 1.0, vis: 0, tag: 'writes = 0', tone: 'mustard', info: ['CountingStore', 'Passes everything on to the inner store and counts.'] }]
    },
    scenes: [
      { tab: 'Lend', code: kt`
when (val r = library.lend(1, "Ada", today = 0)) {
    is Ok -> println("due on day \${r.due}")
    is AlreadyLent -> println("\${r.member} has it")
    is TooMany -> println("at most \${r.limit}")
    NoSuchBook -> println("we do not have it")
}`, start: ['Ada wants to read', 'She asks the desk, not the cabinet.'], steps: [
        { t: 'Is there such a book?', p: 'The library asks the store: <code>books[1]</code>. The answer may be <code>null</code>.', line: [1], do: { book: { vis: 1 }, store: { idle: 'glow' } } },
        { t: 'May she have it?', p: 'Nobody has it, and she has fewer than three. Those are the rules, and they are in <code>Library</code>.', line: [1], do: { book: { x: 0.6, y: 0.75, z: 2.0, hop: 1.0 }, store: { idle: '' }, lib: { idle: 'nod' } } },
        { t: 'Ok(due = 21)', p: 'The answer is an object, not only "yes". It carries the date.', line: [2], do: { slip: { vis: 1 }, book: { x: -3.2, y: 0.9, z: 2.2, hop: 1.0 }, ada: { arm: [1.2, 0.2] } } }
      ] },
      { tab: 'Already lent', code: kt`
library.lend(1, "Ben", today = 1)
// AlreadyLent(member = "Ada")`, set: { book: { vis: 1, x: -3.2, y: 0.9, z: 2.2 }, ben: { vis: 1 } }, start: ['Ben comes too late', 'Is that an error?'], steps: [
        { t: 'No exception', p: 'It happens every day. So it is an ordinary answer, and the type tells Ben who has the book.', line: [1, 2], do: { slip: { vis: 1, tag: 'AlreadyLent(Ada)', tone: 'mustard', tint: 'mustard' }, lib: { idle: 'nod' } } },
        { t: 'when knows all answers', p: 'If you add <code>Reserved</code> tomorrow, the compiler shows every place that does not know it yet.', line: [2], do: { ben: { idle: 'nod' }, ada: { idle: 'nod' } } }
      ] },
      { tab: 'Too many', code: kt`
if (loans.values.count { it.member == member } >= LIMIT)
    return LendResult.TooMany(LIMIT)`, set: { b2: { vis: 1 }, b3: { vis: 1 }, b4: { vis: 1 } }, start: ['Ada has three books', 'And she would like a fourth.'], steps: [
        { t: 'The fourth one', p: 'The book is there, but the rule says three.', line: [1], do: { book: { vis: 1, x: 0.6, y: 0.75, z: 2.0, hop: 1.0 } } },
        { t: 'TooMany(3)', p: 'The limit is in the answer, so the message to Ada needs no second copy of the number.', line: [2], do: { slip: { vis: 1, x: -0.2, tag: 'TooMany(limit = 3)', tone: 'red', tint: 'red', idle: 'shake' }, book: { x: 3.6, y: 0.9, z: 1.1, hop: 1.0 } } }
      ] },
      { tab: 'by inner', code: kt`
class CountingStore<T : HasId>(private val inner: Store<T>)
    : Store<T> by inner {
    var writes = 0
        private set
    override fun put(item: T) { inner.put(item); writes++ }
}`, set: { count: { vis: 1 }, book: { vis: 1, x: 0.6, y: 0.75, z: 2.0 } }, start: ['A store around a store', 'The library should not notice.'], steps: [
        { t: 'put is stamped', p: 'This one is overridden: it counts, and passes the book on.', line: [5], do: { book: { x: 3.6, y: 0.9, z: 1.2, hop: 1.4 }, count: { tag: 'writes = 1', idle: 'bob' } } },
        { t: 'all() goes straight through', p: 'You did not write that function. <code>by inner</code> did.', line: [2], do: { count: { idle: '' }, store: { idle: 'glow' } } },
        { t: 'Exchange it freely', p: 'For the library both are a <code>Store&lt;Book&gt;</code>. In production it could be a database.', line: [1, 2], do: { store: { tag: 'Store<Book>', tone: 'plum', idle: '' }, lib: { idle: 'nod' } } }
      ] }
    ]
  });

  /* ---------- the café: choose the team, watch the timeline ---------- */
  KTLAB.custom('shift-lab', function (box) {
    var G = [['Ada', 0, 800, 2000], ['Ben', 100, 500, 1000], ['Cleo', 200, 800, 900], ['Dan', 500, 300, 1200], ['Eve', 900, 500, 1500], ['Finn', 1000, 800, 1000]], n = 1, pat = 1;
    var goals = KTLAB.goals(['Look at a morning with one barista. Who leaves?', 'Find the smallest team with which everybody is served', 'Produce a wasted cup']);
    var chart = el('div', { style: 'display:grid;gap:6px' }), out = el('pre', { class: 'kl-out' });
    var a = KTLAB.seg(['1 barista', '2 baristas', '3 baristas', '4 baristas'], function (i) { n = i + 1; show(true); }), b = KTLAB.seg(['impatient', 'normal', 'patient'], function (i) { pat = [0.6, 1, 3][i]; show(true); });
    function sim() {
      var free = Array(n).fill(0), served = [], left = [], wasted = 0, rows = [], end = 0;
      G.forEach(function (g) {
        var limit = g[1] + g[3] * pat, k = free.indexOf(Math.min.apply(null, free)), from = Math.max(free[k], g[1]);
        if (from >= limit) { left.push([limit, g[0]]); rows.push([g, limit, null, null, 0]); end = Math.max(end, limit); return; }
        var to = from + g[2]; free[k] = to; end = Math.max(end, to);
        if (to > limit) { wasted++; left.push([limit, g[0]]); rows.push([g, limit, from, to, 1]); } else { served.push([to, g[0], to - g[1]]); rows.push([g, to, from, to, 0]); }
      });
      return { served: served.sort(function (x, y) { return x[0] - y[0]; }), left: left.sort(function (x, y) { return x[0] - y[0]; }), wasted: wasted, rows: rows, end: end };
    }
    function bar(l, w, c) { return el('span', { style: 'position:absolute;top:3px;bottom:3px;border-radius:5px;left:' + l + '%;width:' + w + '%;background:' + c }); }
    function show(user) {
      var r = sim(), T = Math.max(r.end, 1); chart.innerHTML = '';
      r.rows.forEach(function (x) {
        var g = x[0], tr = el('span', { style: 'position:relative;display:block;height:26px;border-radius:7px;background:#e6d7bd' }), start = g[1] / T * 100;
        tr.appendChild(bar(start, (Math.max(x[1], g[1]) - g[1]) / T * 100, '#d9a441'));
        if (x[2] !== null) tr.appendChild(bar(x[2] / T * 100, (x[3] - x[2]) / T * 100, x[4] ? '#a83422' : '#4d6b2b'));
        chart.appendChild(el('div', { style: 'display:grid;grid-template-columns:3.4em minmax(0,1fr) 5.2em;gap:8px;align-items:center' }, [el('b', { text: g[0] }), tr, el('small', { text: x[2] === null ? 'left' : x[4] ? 'wasted' : 'served' })]));
      });
      var av = r.served.length ? Math.floor(r.served.reduce(function (s, x) { return s + x[2]; }, 0) / r.served.length) : 0;
      function names(l) { return '[' + l.map(function (x) { return x[1]; }).join(', ') + ']'; }
      out.textContent = 'served      ' + names(r.served) + '\nleft        ' + names(r.left) + '\nwasted      ' + r.wasted + '\naverageWait ' + av + ' ms\nclosedAt    ' + r.end + ' ms';
      if (user && n === 1 && pat === 1) goals.done(0);
      if (r.wasted && user) goals.done(2);
      if (user && !r.left.length) { var keep = n, ok = true; if (n > 1) { n--; ok = sim().left.length > 0; n = keep; } if (ok) goals.done(1); }
    }
    function start() { n = 1; pat = 1; a.set(0); b.set(1); show(); }
    function key(c, t) { return el('span', { style: 'display:inline-flex;gap:6px;align-items:center' }, [el('i', { style: 'width:14px;height:14px;border-radius:4px;background:' + c }), el('small', { text: t })]); }
    box.appendChild(el('div', { class: 'kl-row' }, [a, b, resetBtn(start)]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [chart, el('div', { class: 'kl-row' }, [key('#d9a441', 'waiting'), key('#4d6b2b', 'being made'), key('#a83422', 'made for nobody')])]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [out, goals])]));
    start();
  });

  /* ---------- the greenhouse: running sensors ---------- */
  KTLAB.custom('greenhouse-lab', function (box, host) {
    var P, heat, cable, t, high, log, timer = null;
    var goals = KTLAB.goals(['Heat until a warning appears', 'Pull the cable. The other sensor goes on', 'Plug it in again: the panel comes back by itself']);
    var panels = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px' }), out = el('pre', { class: 'kl-out', style: 'min-height:7em' }), clock = el('b');
    var hb = KTLAB.btn('Heating on', function () { heat = !heat; show(); }), cb = KTLAB.btn('Pull the cable', function () { cable = !cable; show(); }), run = KTLAB.btn('Start', function () { timer ? stop() : go(); }, 'run'), one = KTLAB.btn('One second', tick);
    function stop() { clearInterval(timer); timer = null; run.textContent = 'Start'; }
    function go() { run.textContent = 'Pause'; timer = setInterval(function () { if (!host.isConnected) return stop(); tick(); }, 700); }
    function say(x) { log.push(t + ' s  ' + x); if (log.length > 6) log.shift(); }
    function value(k, v) { var p = P[k]; if (!p.on && p.h.length && k === 'temp') goals.done(2); p.on = true; p.h = p.h.concat(v).slice(-5); }
    function tick() {
      t++;
      if (cable) { if (P.temp.on) { P.temp.on = false; say('temp: error, Offline'); goals.done(1); } else say('temp: retry after 1 s, failed'); }
      else { var last = P.temp.h[P.temp.h.length - 1] || 24, v = Math.max(22, Math.min(38, last + (heat ? 2 : -1))); value('temp', v); high = v > 30 ? high + 1 : 0; if (high === 3) { say('WARNING temp is too high: ' + v); goals.done(0); } }
      value('air', 60 + [0, 1, 3, 2, 1][t % 5]); show();
    }
    function show() {
      clock.textContent = 'virtual time: ' + t + ' s'; hb.textContent = heat ? 'Heating off' : 'Heating on'; cb.textContent = cable ? 'Plug it in' : 'Pull the cable'; panels.innerHTML = '';
      [['temp', '°C', 40, '#b04a1c'], ['air', '%', 100, '#2f6791']].forEach(function (d) {
        var p = P[d[0]], c = p.on ? d[3] : '#8a7560', last = p.h[p.h.length - 1];
        panels.appendChild(el('div', { class: 'kl-var', style: '--c:' + c }, [el('small', { text: d[0] + (p.on ? '  online' : p.h.length ? '  offline' : '  no value yet') }), el('b', { text: last == null ? 'null' : last + ' ' + d[1], style: 'font-size:1.6em' }),
          el('div', { style: 'display:flex;gap:4px;align-items:flex-end;height:54px;margin-top:6px' }, p.h.map(function (v) { return el('span', { style: 'flex:1;border-radius:4px 4px 0 0;background:' + (d[0] === 'temp' && v > 30 ? '#a83422' : c) + ';height:' + v / d[2] * 100 + '%' }); }))]));
      });
      out.textContent = log.join('\n') || 'warnings and events appear here';
    }
    function start() { stop(); P = { temp: { h: [], on: true }, air: { h: [], on: true } }; heat = cable = false; t = high = 0; log = []; show(); }
    box.appendChild(el('div', { class: 'kl-row' }, [run, one, hb, cb, resetBtn(start), clock]));
    box.appendChild(panels);
    box.appendChild(el('div', { class: 'kl-two' }, [out, goals]));
    start();
  });
})();
