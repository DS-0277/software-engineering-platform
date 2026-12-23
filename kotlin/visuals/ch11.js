/* Chapter 11: Flow */
(function () {
  'use strict';
  KT3D.lab('cold-tap-3d', {
    set: 'garden', view: { dist: 12, y: 1.35, z: 0.4, pitch: 0.25 },
    actors: {
      src: ['server', { x: -4.4, z: 0.2, s: 0.95, tag: 'flow { }', tone: 'teal', info: ['The producer', 'The code inside flow { }. It runs only while somebody collects.'] }],
      pipe: ['t_pipe', { x: -2.1, z: 0.6, s: 1.0, sx: 1.9, tint: 'grey', info: ['The pipe', 'The operators you put on a flow: map, filter and so on.'] }],
      wheel: ['tap_wheel', { x: 0, y: 1.95, z: 0.85, s: 1.3 }],
      tap: ['tap', { x: 0, z: 0.6, s: 1.25, ry: 1.57, tag: 'tap closed', tone: 'dark', info: ['collect', 'Collecting opens the tap.'] }],
      d1: ['t_ball', { x: -3.4, y: 1.3, z: 0.9, s: 0.55, tint: 'lake', vis: 0, tag: '18', tone: 'lake' }],
      d2: ['t_ball', { x: -3.4, y: 1.3, z: 0.9, s: 0.55, tint: 'lake', vis: 0, tag: '19', tone: 'lake' }],
      e1: ['t_ball', { x: -3.4, y: 1.3, z: 0.9, s: 0.55, tint: 'mustard', vis: 0, tag: '18', tone: 'mustard' }],
      ann: ['ann', { x: 3.4, z: 0.6, s: 1.0, tag: 'Ada', tone: 'persimmon', vis: 0, info: ['A collector', 'Every collector starts the flow for itself.'] }],
      ben: ['ben', { x: 3.4, z: 2.6, s: 1.0, tag: 'Ben', tone: 'mustard', vis: 0, info: ['A second collector', 'Starts from the beginning again.'] }]
    },
    scenes: [
      { tab: 'Cold', code: kt`
val temperatures = flow {
    emit(18)
    emit(19)
}
temperatures.collect { println(it) }`, start: ['A pipe with a tap', 'The flow is built. How much water has run so far?'], steps: [
        { t: 'Nothing yet', p: 'Building a flow runs nothing at all. It is only a plan.', line: [1], do: { src: { tag: 'flow { }  not started', tone: 'grey' } } },
        { t: 'Ada collects', p: '<code>collect</code> opens the tap. Only now does the code in <code>flow { }</code> start.', line: [5], do: { ann: { vis: 1 }, tap: { tag: 'collect', tone: 'moss' }, wheel: { rz: 3.1 }, src: { tag: 'flow { }  running', tone: 'teal', idle: 'glow' } } },
        { t: 'The first value', p: '<code>emit</code> hands it over and waits until Ada has dealt with it.', line: [2, 5], out: '18', do: { d1: { vis: 1, x: 2.6, y: 0.9, z: 1.2, hop: 0.7 } } },
        { t: 'The next one', p: 'Then the producer goes on to the next line.', line: [3, 5], out: '18\n19', do: { d1: { vis: 0 }, d2: { vis: 1, x: 2.6, y: 0.9, z: 1.2, hop: 0.7 } } },
        { t: 'The end', p: 'The block is finished, so <code>collect</code> returns and the tap closes.', line: [4], do: { d2: { vis: 0 }, src: { idle: '', tag: 'flow { }  finished', tone: 'grey' }, tap: { tag: 'tap closed', tone: 'dark' }, wheel: { rz: 0 }, ann: { arm: [1.8, 1.8] } } }
      ] },
      { tab: 'Two collectors', code: kt`
launch { temperatures.collect { ada(it) } }
delay(500)
launch { temperatures.collect { ben(it) } }`, start: ['Two people, one flow', 'Ben comes later. What does he get?'], steps: [
        { t: 'Ada has seen 18 already', p: 'Her own run of the code is at 19 now.', line: [1], do: { ann: { vis: 1 }, tap: { tag: 'collect: Ada', tone: 'persimmon' }, wheel: { rz: 3.1 }, src: { idle: 'glow' }, d2: { vis: 1, x: 2.6, y: 0.9, z: 0.9, hop: 0.7 } } },
        { t: 'Ben starts at the beginning', p: 'The whole block runs a second time, only for him. If it asked a server, the server would now be asked twice.', line: [3], do: { ben: { vis: 1 }, tap: { tag: 'collect: Ada and Ben', tone: 'moss' }, wheel: { rz: 3.1 }, src: { tag: 'flow { }  running twice', tone: 'mustard' }, e1: { vis: 1, x: 2.6, y: 0.9, z: 2.7, hop: 0.7 } } }
      ] },
      { tab: 'first()', code: kt`
val warm = temperatures.first { it > 17 }`, start: ['Only one value', 'What happens to the rest?'], steps: [
        { t: 'It opens the tap', p: '<code>first</code> collects like everybody else.', line: [1], do: { ann: { vis: 1, tag: 'first { it > 17 }' }, tap: { tag: 'open', tone: 'moss' }, wheel: { rz: 3.1 }, src: { idle: 'glow' }, d1: { vis: 1, x: 2.6, y: 0.9, z: 1.2, hop: 0.7 } } },
        { t: 'And closes it at once', p: '18 fits. The producer is cancelled and never gets to 19. This works even with an endless flow.', line: [1], do: { tap: { tag: 'closed', tone: 'dark' }, wheel: { rz: 0 }, src: { idle: '', tag: 'flow { }  cancelled', tone: 'grey' }, ann: { arm: [2, 2] } } }
      ] }
    ]
  });

  KTLAB.custom('marble-board', function (box) {
    var N = 12, input = [3, 0, 4, 4, 0, 0, 7, 8, 7, 0, 0, 2], op = 0;
    var goals = KTLAB.goals(['Send in five marbles and let debounce pass only one', 'Find an operator that sends out a value nobody sent in', 'Change the input so that distinctUntilChanged removes two marbles']);
    var OPS = [
      ['map', '.map { it * 2 }', 'Each marble comes out at the same moment, changed.', function (a) { return a.map(function (v) { return v ? v * 2 : null; }); }],
      ['filter', '.filter { it > 3 }', 'Some marbles do not get through. The others keep their moment.', function (a) { return a.map(function (v) { return v > 3 ? v : null; }); }],
      ['take', '.take(3)', 'After the third marble the flow ends, and the producer is stopped.', function (a) { var n = 0; return a.map(function (v) { return v && n++ < 3 ? v : null; }); }],
      ['scan', '.scan(0) { sum, x -> sum + x }', 'Sends out the state after every marble, and the start value first.', function (a) { var s = 0; return a.map(function (v, i) { if (v) { s += v; return s; } return i ? null : 0; }); }],
      ['distinctUntilChanged', '.distinctUntilChanged()', 'Drops a marble that equals the one before it.', function (a) { var last = 0; return a.map(function (v) { if (!v || v === last) return null; last = v; return v; }); }],
      ['debounce', '.debounce(200)', 'A marble gets through only if nothing new comes for two steps.', function (a) { return a.map(function (_, i) { return i > 1 && a[i - 2] && !a[i - 1] && !a[i] ? a[i - 2] : null; }); }],
      ['sample', '.sample(300)', 'Looks at the end of every third step and takes the newest marble, if there is a new one.', function (a) { return a.map(function (_, i) { if (i % 3 !== 2) return null; for (var k = i; k > i - 3; k--) if (a[k]) return a[k]; return null; }); }]
    ];
    var COLORS = ['', '#b94e1d', '#146b66', '#8f6207', '#a34a61', '#2f6791', '#48691f', '#5c3559', '#95492a', '#4a3d34'];
    var top = el('div', { class: 'kl-marbles' }), bottom = el('div', { class: 'kl-marbles' }), code = el('pre', { class: 'kl-code' }), note = el('p', { style: 'margin:0' });
    function marble(v) { return '<span style="background:' + (COLORS[v] || '#4a3d34') + '">' + v + '</span>'; }
    function draw() {
      var res = OPS[op][3](input.map(Number)); top.innerHTML = ''; bottom.innerHTML = '';
      input.forEach(function (v, i) {
        var b = el('button', { type: 'button', 'aria-label': 'Step ' + (i + 1) + ': ' + (v ? 'marble ' + v : 'empty') + '. Press to change.', html: v ? marble(v) : '<i></i>' });
        b.addEventListener('click', function () { input[i] = v >= 9 ? 0 : v + 1; draw(); }); top.appendChild(b);
        bottom.appendChild(el('div', { html: res[i] === null ? '<i></i>' : marble(res[i]) }));
      });
      code.innerHTML = highlightCode('flow' + OPS[op][1] + '.collect { println(it) }', 'kotlin'); note.innerHTML = OPS[op][2];
      var inn = input.filter(Boolean).length, out = res.filter(function (x) { return x !== null; });
      if (OPS[op][0] === 'debounce' && inn >= 5 && out.length === 1) goals.done(0);
      if (out.some(function (x) { return input.indexOf(x) < 0; })) goals.done(1);
      if (OPS[op][0] === 'distinctUntilChanged' && inn - out.length === 2) goals.done(2);
    }
    var seg = KTLAB.seg(OPS.map(function (o) { return o[0]; }), function (i) { op = i; draw(); }, true);
    function many(list) { return function () { input = list.slice(); draw(); }; }
    var presets = el('div', { class: 'kl-row' }, [['Fast typing', [1, 2, 3, 4, 5, 0, 0, 0, 6, 0, 0, 0]], ['Steady', [1, 0, 2, 0, 3, 0, 4, 0, 5, 0, 6, 0]], ['Repeats', [2, 2, 5, 5, 5, 0, 1, 0, 1, 3, 0, 3]], ['Empty', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]].map(function (p) {
      var b = el('button', { type: 'button', class: 'btn small', text: p[0] }); b.addEventListener('click', many(p[1])); return b;
    }));
    box.appendChild(seg);
    box.appendChild(el('div', { class: 'kl-card', style: 'display:grid;gap:10px' }, [el('b', { text: 'In: press a place to put a marble there' }), top, code, el('b', { text: 'Out' }), bottom, note]));
    box.appendChild(presets); box.appendChild(goals); seg.set(5); op = 5; draw();
  });

  function plate(n, x, more) { return ['t_plate', Object.assign({ x: x, y: 0.95, z: 1.2, s: 0.62, tint: ['', 'teal', 'mustard', 'rose', 'lake'][n], tag: String(n), tone: ['', 'teal', 'mustard', 'rose', 'lake'][n], vis: 0 }, more)]; }
  KT3D.lab('belt-3d', {
    set: 'workshop', view: { dist: 12.5, y: 1.35, z: 0.4, pitch: 0.26 },
    actors: {
      cook: ['bot', { x: -4.4, z: 0.9, s: 1.0, ry: 0.7, tag: 'emit', tone: 'teal', info: ['The producer', 'Needs 100 ms for each plate.'] }],
      dry: ['ann', { x: 4.4, z: 0.9, s: 1.05, ry: -0.7, tag: 'collect', tone: 'persimmon', info: ['The collector', 'Needs 300 ms for each plate.'] }],
      belt: ['belt', { x: 0, z: 1.2, s: 0.95, sx: 2.9, tag: '', info: ['Between the two', 'With buffer, there is room here.'] }],
      p1: plate(1, -3), p2: plate(2, -3), p3: plate(3, -3), p4: plate(4, -3),
      clock: ['clock', { x: 0, y: 2.6, z: -0.9, s: 0.75, tag: '0 ms', tone: 'dark', info: ['Time', 'Producer 100 ms per plate, collector 300 ms.'] }]
    },
    scenes: [
      { tab: 'Default', code: kt`
plates().collect { dry(it) }`, start: ['Fast cook, slow helper', 'A new plate takes 100 ms, drying one takes 300 ms.'], steps: [
        { t: 'Plate 1', p: 'It goes straight into the hands of the collector.', line: [1], do: { p1: { vis: 1, x: 3.2 }, clock: { tag: '100 ms' }, dry: { idle: 'nod' } } },
        { t: 'The cook waits', p: '<code>emit</code> has not returned yet. The cook cannot even begin plate 2.', line: [1], do: { cook: { idle: 'nod', tag: 'waiting in emit', tone: 'grey' }, clock: { tag: '100 to 400 ms' } } },
        { t: 'Only now plate 2', p: 'One after the other: 400 ms for each plate. It is slow, but nothing gets lost and nothing piles up.', line: [1], do: { p1: { vis: 0 }, cook: { idle: '', tag: 'emit', tone: 'teal' }, p2: { vis: 1, x: 3.2 }, clock: { tag: '500 ms' } } }
      ] },
      { tab: 'buffer', code: kt`
plates().buffer().collect { dry(it) }`, set: { belt: { tag: 'room for 64', tone: 'mustard', tagY: -0.75 } }, start: ['Room between the two', 'Both now work in a coroutine of their own.'], steps: [
        { t: 'The cook runs ahead', p: 'While plate 1 is being dried, 2, 3 and 4 are ready.', line: [1], do: { p1: { vis: 1, x: 3.2 }, p2: { vis: 1, x: 1.3 }, p3: { vis: 1, x: -0.1, wait: 0.25 }, p4: { vis: 1, x: -1.5, wait: 0.5 }, dry: { idle: 'nod' }, clock: { tag: '400 ms' } } },
        { t: 'No waiting for the next one', p: 'The next plate is there already: 300 ms for each instead of 400.', line: [1], do: { p1: { vis: 0 }, p2: { x: 3.2 }, p3: { x: 1.3 }, p4: { x: -0.1 }, cook: { tag: 'finished', tone: 'moss', arm: [2, 2] }, clock: { tag: '700 ms' } } }
      ] },
      { tab: 'conflate', code: kt`
plates().conflate().collect { dry(it) }`, set: { belt: { tag: 'room for the newest', tone: 'mustard', tagY: -0.75 } }, start: ['Only the newest counts', 'Imagine positions on a map instead of plates.'], steps: [
        { t: 'Plate 1 is being worked on', p: 'Meanwhile plate 2 arrives and waits.', line: [1], do: { p1: { vis: 1, x: 3.2 }, p2: { vis: 1, x: 1.2 }, dry: { idle: 'nod' }, clock: { tag: '200 ms' } } },
        { t: 'Newer ones push it out', p: 'Plate 3 replaces 2, and plate 4 replaces 3.', line: [1], do: { p2: { x: 0.2, z: 3.2, y: 0.1, rz: 0.4, hop: 0.6, tag: 'dropped', tone: 'grey' }, p3: { vis: 1, x: -1.4, z: 3.2, y: 0.1, rz: -0.4, wait: 0.3, tag: 'dropped', tone: 'grey' }, p4: { vis: 1, x: 1.2, wait: 0.5 }, clock: { tag: '400 ms' } } },
        { t: 'On with the newest', p: 'Plate 1 was finished in peace. Next comes 4.', line: [1], do: { p1: { vis: 0 }, p4: { x: 3.2 }, clock: { tag: '700 ms' } } }
      ] },
      { tab: 'collectLatest', code: kt`
plates().collectLatest { dry(it) }`, start: ['Drop everything', 'Each new plate cancels the work on the old one.'], steps: [
        { t: 'Plate 1, just started', p: 'After 100 ms the next one is there.', line: [1], do: { p1: { vis: 1, x: 3.2 }, dry: { idle: 'nod' }, clock: { tag: '100 ms' } } },
        { t: 'Cancelled, cancelled, cancelled', p: 'The drying of 1, 2 and 3 is broken off each time.', line: [1], do: { p1: { x: 1.8, z: 3.2, y: 0.1, rz: 0.4, tag: 'cancelled', tone: 'grey', hop: 0.5 }, p2: { vis: 1, x: 0, z: 3.2, y: 0.1, rz: -0.3, tag: 'cancelled', tone: 'grey', wait: 0.2 }, p3: { vis: 1, x: -1.8, z: 3.2, y: 0.1, rz: 0.3, tag: 'cancelled', tone: 'grey', wait: 0.4 }, dry: { idle: 'shake' }, clock: { tag: '400 ms' } } },
        { t: 'The last one is finished', p: 'Right for a search: old answers are of no interest. Wrong for saving data.', line: [1], do: { p4: { vis: 1, x: 3.2 }, dry: { idle: '', arm: [2, 2] }, clock: { tag: '700 ms' } } }
      ] }
    ]
  });

  KTINFO.sheet('hot-or-cold', {
    title: 'Hot or cold?', c: 'persimmon', sub: 'A recording, a scoreboard and an announcement.',
    blocks: [
      { cards: [
        { op: 'Flow', c: 'lake', title: 'The recording', text: 'Plays from the start for everybody who presses play.', code: 'fun rows(): Flow<Row> = flow { }', res: 'Loading and reading' },
        { op: 'StateFlow', c: 'moss', title: 'The scoreboard', text: 'Always shows one value. Who comes late sees the score at once.', code: 'val s = MutableStateFlow(0)\ns.update { it + 1 }', res: 'What is it now?' },
        { op: 'SharedFlow', c: 'persimmon', title: 'The announcement', text: 'Heard by all who are there. Who comes late has missed it.', code: 'val e = MutableSharedFlow<Msg>()\ne.emit(msg)', res: 'What has just happened?' }
      ] },
      { head: ['', 'StateFlow', 'SharedFlow'], table: [['First value', 'must be given', 'none'], ['Newcomers get', 'the current value', 'the last `replay` values'], ['Same value twice', 'ignored', 'sent twice'], ['Slow collectors', 'skip to the newest', 'the sender waits'], ['Read it at once', '`.value`', 'not possible']], title: 'The two hot ones compared' },
      { cols: [
        { flow: [['Cold flow', 'from a database'], ['stateIn', 'one collector, in a scope'], ['StateFlow', 'the newest value'], ['Screens', 'as many as you like']], title: 'From cold to hot' },
        { list: [['`Eagerly`', 'start at once, never stop'], ['`Lazily`', 'start with the first collector'], ['`WhileSubscribed(5000)`', 'stop five seconds after the last one has gone']], title: 'When should it run?' }
      ] },
      { pair: [
        { title: 'Everybody may write', c: 'red', text: 'Any screen can change the state.', rows: [['val state = MutableStateFlow(0)', 'public', true]] },
        { title: 'One owner', c: 'teal', text: 'Outside, it can only be read.', rows: [['private val _state = MutableStateFlow(0)', ''], ['val state = _state.asStateFlow()', 'public']] }
      ] },
      { note: 'Test for events: should the message appear again after the screen is rotated? If not, it is no state.' }
    ]
  });

  KTLAB.custom('search-box', function (box) {
    var on = { debounce: false, distinct: false, latest: false }, sent = 0, stale = 0, clock0 = 0, timers = [], running = [], lastText = null, wait = null, shown = '';
    var goals = KTLAB.goals(['See a wrong answer: an old result replaces the newer one', 'Search for "kotlin" with a single request', 'Switch on all three and try again']);
    var field = el('input', { type: 'text', class: 'kl-search', placeholder: 'Type something, quickly', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false' });
    var log = el('pre', { class: 'kl-out', style: 'height:15em;overflow:auto;margin:0' }), code = el('pre', { class: 'kl-code' }), res = el('div', { class: 'kl-card' }), stats = el('div', { class: 'kl-vars' });
    var blank = true; function say(t) { if (blank) log.textContent = ''; log.textContent += (blank ? '' : '\n') + t; blank = false; log.scrollTop = 1e6; }
    function now() { return String(Date.now() - clock0) + ' ms'; }
    function draw() {
      code.innerHTML = highlightCode('typed' + (on.debounce ? '\n    .debounce(300)' : '') + (on.distinct ? '\n    .distinctUntilChanged()' : '') + '\n    .' + (on.latest ? 'flatMapLatest' : 'flatMapMerge') + ' { find(it) }\n    .collect { show(it) }', 'kotlin');
      var wrong = shown && shown !== field.value.trim() && !running.length && !wait;
      res.innerHTML = shown ? '<b>Results for "' + escapeHtml(shown) + '"</b><p style="margin:.3em 0 0">' + (wrong ? 'But the box says "' + escapeHtml(field.value) + '". An old answer came last.' : 'Three things about ' + escapeHtml(shown) + '.') + '</p>' : '<b>No results yet</b>';
      res.style.borderColor = wrong ? '#a83422' : '';
      stats.innerHTML = '<span class="kl-var">requests: <b>' + sent + '</b></span><span class="kl-var">cancelled: <b>' + stale + '</b></span>';
      if (wrong) goals.done(0);
      if (shown === 'kotlin' && sent === 1 && !running.length) goals.done(1);
      if (shown === 'kotlin' && on.debounce && on.distinct && on.latest && !running.length) goals.done(2);
    }
    function ask(text) {
      if (on.distinct && text === lastText) { say(now() + '  same text, no request'); draw(); return; }
      lastText = text;
      if (!text) return;
      if (on.latest) { running.forEach(function (r) { clearTimeout(r.t); stale++; say(now() + '  cancel "' + r.text + '"'); }); running = []; }
      sent++; say(now() + '  find("' + text + '")');
      // short texts have many results, so their answers take longer
      var r = { text: text }, ms = Math.max(300, 1700 - text.length * 230);
      r.t = setTimeout(function () { running = running.filter(function (x) { return x !== r; }); shown = text; say(now() + '  answer for "' + text + '"'); draw(); }, ms);
      running.push(r); draw();
    }
    function typed() {
      var text = field.value.trim(); if (!clock0) clock0 = Date.now();
      clearTimeout(wait); wait = null;
      if (on.debounce) wait = setTimeout(function () { wait = null; ask(text); }, 300); else ask(text);
    }
    function reset() { timers.forEach(clearTimeout); timers = []; running.forEach(function (r) { clearTimeout(r.t); }); running = []; clearTimeout(wait); wait = null; sent = stale = clock0 = 0; lastText = null; shown = ''; log.textContent = '(nothing has been sent yet)'; blank = true; field.value = ''; draw(); }
    field.addEventListener('input', typed);
    var auto = el('button', { type: 'button', class: 'btn small', text: 'Type "kotlin" for me' }); auto.addEventListener('click', function () { reset(); 'kotlin'.split('').forEach(function (c, i) { timers.push(setTimeout(function () { field.value += c; typed(); }, 120 * i)); }); });
    var again = el('button', { type: 'button', class: 'btn small', text: 'Clear' }); again.addEventListener('click', reset);
    var checks = el('div', { class: 'kl-row' }, [['debounce', 'debounce(300)'], ['distinct', 'distinctUntilChanged()'], ['latest', 'flatMapLatest']].map(function (o) {
      var c = el('input', { type: 'checkbox' }); c.addEventListener('change', function () { on[o[0]] = c.checked; reset(); });
      return el('label', { class: 'kl-check' }, [c, el('code', { text: o[1] })]);
    }));
    box.appendChild(checks);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [field, el('div', { class: 'kl-row' }, [auto, again]), res, stats, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [code, log])]));
    reset();
  });
})();
