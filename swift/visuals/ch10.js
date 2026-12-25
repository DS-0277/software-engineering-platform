/* Chapter 10: Handling Errors */
(function () {
  'use strict';
  /* 10.1: the distress flare */
  KT3D.lab('flare-3d', {
    set: 'harbour', view: { dist: 13, y: 1.6, z: 0, pitch: 0.36 },
    actors: {
      low: ['t_boat', { x: -3.2, y: -0.06, z: 2.3, s: 0.85, tint: 'persimmon', tag: 'dock()', tone: 'persimmon', info: ['The innermost function', 'Here something can go wrong.'] }],
      mid: ['t_sloop', { x: 0, y: -0.06, z: 0.9, s: 0.95, tint: 'teal', tag: 'arrive()', tone: 'teal', info: ['The function in the middle', 'It calls dock() and passes errors on.'] }],
      top: ['t_ferry', { x: 2.9, y: -0.06, z: -0.4, s: 0.8, tint: 'lake', tag: 'do { } catch { }', tone: 'lake', info: ['The caller', 'It has a net for errors.'] }],
      flare: ['t_flare', { x: -3.2, y: 1, z: 2.3, s: 1.5, tint: 'red', vis: 0, info: ['An error', 'It rises until somebody catches it.'] }],
      net: ['net', { x: 3.0, y: 1.5, z: 0.3, s: 1, vis: 0, info: ['catch', 'Whoever has a net takes care of the error.'] }],
      ok: ['t_star', { x: -3.2, y: 1.2, z: 2.3, s: 1.1, tint: 'gold', vis: 0 }]
    },
    scenes: [
      { tab: 'A flare goes up', code: sw`
enum DockError: Error { case full }
func dock(free: Int) throws -> String {
    guard free > 0 else { throw DockError.full }
    return "moored"
}
func arrive(free: Int) throws {
    defer { print("log closed") }
    let result = try dock(free: free)
    print(result)
}
do {
    try arrive(free: 0)
    print("good night")
} catch {
    print("caught:", error)
}`, start: ['Three ships, three functions', 'The ferry calls the sloop, the sloop calls the little boat.'], steps: [
        { t: 'The call goes down', p: '<code>try</code> marks each place where the way may break off.', line: [12, 8], do: { top: { idle: 'bob' }, mid: { idle: 'bob' }, low: { idle: 'bob' } } },
        { t: 'No place is free', p: 'The function fires a flare. It ends here, and there is no result.', line: [3], do: { flare: { vis: 1, y: 2.6, hop: 0.6, tag: 'DockError.full', tone: 'red', idle: 'spin' }, low: { idle: 'shake' } } },
        { t: 'The sloop has no net', p: 'The error goes straight through. Line 9 never runs, but <code>defer</code> does its work on the way out.', line: [7, 8], out: 'log closed', do: { flare: { x: 0, y: 3.2, z: 0.9 }, low: { idle: '' } } },
        { t: 'The ferry catches it', p: 'The first <code>catch</code> on the way up takes it. The rest of the <code>do</code> is skipped.', line: [14, 15], out: 'caught: full', do: { net: { vis: 1 }, flare: { x: 3.0, y: 1.85, z: 0.3, hop: 0.6, s: 1 }, mid: { idle: '' } } },
        { t: 'And life goes on', p: 'After the <code>catch</code>, the program carries on as usual. An error is no crash.', do: { flare: { idle: '', tint: 'mustard', tag: '' }, top: { idle: 'bob' } } }
      ] },
      { tab: 'Everything is fine', code: sw`
enum DockError: Error { case full }
func dock(free: Int) throws -> String {
    guard free > 0 else { throw DockError.full }
    return "moored"
}
do {
    print(try dock(free: 2))
    print("good night")
} catch {
    print("caught:", error)
}`, set: { mid: { vis: 0 } }, start: ['Two places are free', 'The same function, and today nothing goes wrong.'], steps: [
        { t: 'A result comes back', p: 'No flare. <code>try</code> only says that one would be possible.', line: [7], out: 'moored', do: { ok: { vis: 1, tag: '"moored"', tone: 'gold', x: 1.4, y: 1.6, z: 0.4, hop: 1.2, idle: 'spin' } } },
        { t: 'catch is skipped', p: 'It costs nothing to be prepared.', line: [8], out: 'good night', do: { ok: { idle: '' }, top: { idle: 'bob' } } }
      ] },
      { tab: 'Nobody looks up', loose: true, code: sw`
func dock() throws -> String { "moored" }
let result = dock()
print(result)`, set: { mid: { vis: 0 }, top: { tag: 'no try' } }, start: ['try is missing', 'The caller has not noticed that something can fail here.'], steps: [
        { t: 'The compiler has', p: 'In Swift, an error can never be overlooked by accident.', line: [2], do: { top: { idle: 'shake', tone: 'red' } }, pop: ['red', "call can throw but is not marked with 'try'", 'Write <code>try</code>, and say who will catch it.', 0, 'See it with a net'] }
      ] }
    ]
  });

  KTINFO.sheet('try-kinds', {
    title: 'Three ways to try', c: 'persimmon', sub: 'The same call. The sign behind `try` says what should happen if it fails.',
    blocks: [
      { cards: [
        { op: 'try', c: 'teal', title: 'Pass it on, or catch it', text: 'The error keeps everything it knows. You need a `do`, or a function that `throws` itself.', res: 'Result: `Int`' },
        { op: 'try?', c: 'mustard', title: 'I do not care why', text: 'An error becomes `nil`. The reason is lost for good.', res: 'Result: `Int?`' },
        { op: 'try!', c: 'red', title: 'It cannot fail', text: 'If it does, the program stops. Only for things that you wrote yourself.', res: 'Result: `Int`, or a crash' }
      ] },
      { cols: [
        { code: sw`
let a = try load("chart")
let b = try? load("chart")
let c = (try? load("chart")) ?? "empty"
if let d = try? load("chart") { print(d) }
let e = try! Regex("[0-9]+")`, title: 'In code', marks: [[1, 'Leaves this place if it fails.'], [3, 'With a spare value. Watch the round brackets.'], [4, 'Only go on when it worked.'], [5, 'The pattern stands in the code. If it is wrong, you see it at the first start.']] },
        { path: [['Does somebody want to know why?', '`try` with `catch`', 'the usual case', 'teal'], ['Is “it did not work” enough?', '`try?`', 'an icon, a cache, a guess', 'mustard'], ['Would a failure be your own mistake?', '`try!`', 'better with a comment', 'red']], title: 'Which one?' }
      ] },
      { strip: [['`try? save(order)`', 'The order was not saved, and nobody will ever know.'], ['Write it down at least', '`do { try save(order) } catch { log(error) }`'], ['In a test', 'Just write `try`. The test shows the error by itself.']], title: 'How try? hides trouble', bad: true },
      { note: 'Does a function return an optional already? `try?` does not make a second crate around it: you get `Int?`, not `Int??`.' }
    ]
  });

  /* 10.3: catch every case */
  KTLAB.custom('catch-cases', function (box) {
    var ALL = ['full', 'tooLong', 'closed'], have = { full: 1 }, rest = false, typed = true;
    var row = el('div', { class: 'kl-row' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['With typed throws: finish it without a <code>catch</code> for the rest', 'Look what plain <code>throws</code> wants', 'Make the plain version compile']);
    ALL.forEach(function (c) { row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: 'catch .' + c, onclick: function () { have[c] = !have[c]; show(); } })); });
    row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: 'catch (the rest)', onclick: function () { rest = !rest; show(); } }));
    var kind = KTLAB.seg(['throws(DockError)', 'throws'], function (i) { typed = !i; show(); }, true);
    function show() {
      var missing = ALL.filter(function (c) { return !have[c]; }), ok = rest || (typed && !missing.length); kind.set(typed ? 0 : 1);
      [].forEach.call(row.children, function (b, i) { b.classList.toggle('good', i < 3 ? !!have[ALL[i]] : rest); });
      var L = ['enum DockError: Error { case full, tooLong, closed }', 'func dock() ' + (typed ? 'throws(DockError)' : 'throws') + ' { throw ' + (typed ? '.tooLong' : 'DockError.tooLong') + ' }', '', 'func arrive() {', '    do {', '        try dock()'];
      ALL.forEach(function (c) { if (have[c]) L.push('    } catch ' + (typed ? '' : 'DockError') + '.' + c + ' {', '        print("' + { full: 'wait outside', tooLong: 'try the north pier', closed: 'come back at 6' }[c] + '")'); });
      if (rest) L.push('    } catch {', '        print("something else")'); L.push('    }', '}', 'arrive()');
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(L.join('\n'), ok ? {} : { bad: [6] })); out.classList.toggle('bad', !ok);
      out.textContent = ok ? (have.tooLong ? 'try the north pier' : 'something else') : 'main.swift:6: error: errors thrown from here are not handled because the enclosing catch is not exhaustive';
      if (typed && ok && !rest) goals.done(0); if (!typed) { goals.done(1); if (ok) goals.done(2); }
      note.innerHTML = '<p>' + (ok ? typed ? rest && !missing.length ? 'Correct, but the last <code>catch</code> can never be reached.' : rest ? 'It compiles. If a new case is added later, it quietly lands in “the rest”.' : 'Complete. The compiler knows all three cases, as in a <code>switch</code>. If a fourth one is added, it will tell you here.' : 'With plain <code>throws</code>, a last <code>catch</code> without a pattern is always needed.' : typed ? 'Still missing: <b>' + missing.join(', ') + '</b>. With typed throws, the compiler knows exactly what may come.' : 'Plain <code>throws</code> means: any error at all. Even if you list all three cases, there could be others.') + '</p>';
    }
    box.appendChild(kind); box.appendChild(row); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])])); show();
  });

  /* 10.4: the converter */
  KTLAB.custom('result-converter', function (box) {
    var at = 'throws', good = true, path = {}, NODES = {
      throws: ['throws', 'func load() throws -> Int', 'try load()', 'The normal form. It works right now, or it leaves.'],
      result: ['Result', 'let r: Result<Int, any Error>', 'r', 'An envelope. The error lies in it and waits until you open it.'],
      optional: ['Optional', 'let o: Int?', 'o', 'Only yes or no is left. The reason is gone.']
    }, EDGE = {
      'throws>result': 'let r = Result { try load() }', 'result>throws': 'let n = try r.get()', 'throws>optional': 'let o = try? load()', 'result>optional': 'let o = try? r.get()',
      'optional>throws': 'guard let n = o else { throw LoadError.empty }', 'optional>result': 'let r = o.map { Result.success($0) } ?? .failure(LoadError.empty)'
    };
    var nodes = el('div', { class: 'kl-bins' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), last = '', goals = KTLAB.goals(['Go from <code>throws</code> to <code>Result</code> and back', 'Lose the reason of an error', 'Try both, a success and a failure']), modes = { true: 1 };
    var mode = KTLAB.seg(['It works: 42', 'It fails: noPaper'], function (i) { good = !i; modes[good] = 1; if (modes.true && modes.false) goals.done(2); show(); });
    var zones = Object.keys(NODES).map(function (k) { var b = el('button', { type: 'button', class: 'kl-pick', style: 'display:grid;gap:4px;text-align:left', onclick: function () { if (k === at) return; var e = at + '>' + k; path[e] = 1; last = EDGE[e]; lost = lost || k === 'optional'; if (k === 'throws' && at === 'result') { lost = lost; } at = k; if (path['throws>result'] && path['result>throws']) goals.done(0); if (k === 'optional' && !good) goals.done(1); show(e); } }, [el('b', { text: NODES[k][0] }), el('code', { style: 'overflow-wrap:anywhere;white-space:normal', text: NODES[k][1] })]); b.k = k; nodes.appendChild(b); return b; }), lost = false;
    function show(e) {
      mode.set(good ? 0 : 1); zones.forEach(function (z) { z.classList.toggle('good', z.k === at); });
      if (at === 'throws' && !e) lost = false;
      var err = lost ? 'LoadError.empty' : 'LoadError.noPaper';
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(last || '// press one of the boxes above'));
      out.classList.toggle('bad', !good); out.textContent = at === 'throws' ? (good ? '42' : 'throws ' + err) : at === 'result' ? (good ? 'success(42)' : 'failure(main.' + err + ')') : good ? 'Optional(42)' : 'nil';
      note.innerHTML = '<p>' + NODES[at][3] + (lost && !good && at !== 'optional' ? ' And look: the real reason, <code>noPaper</code>, is gone. On the way through the optional it was thrown away, and you had to invent a new one.' : '') + '</p>';
    }
    box.appendChild(mode); box.appendChild(nodes); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out, el('div', { class: 'kl-row' }, [KTLAB.btn('Start again', function () { at = 'throws'; last = ''; lost = false; show(); })])]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])])); show();
  });

  KTINFO.sheet('error-path', {
    title: 'Error, nil or crash?', c: 'rose', sub: 'Whose fault would it be? That question decides nearly everything.',
    blocks: [
      { path: [['Can it happen although everybody did everything right?', '`throws`', 'no network, file missing, card refused', 'persimmon'], ['Is “nothing there” a perfectly normal answer?', 'an optional', '`first`, `Int("x")`, looking something up', 'teal'], ['Did the caller break a rule that is written down?', '`precondition`', 'a negative number of seats', 'plum'], ['Would it be a bug in your own code here?', '`assert`', 'only checked while you develop', 'lake'], ['Can this line never be reached?', '`fatalError("why")`', 'always with a sentence', 'red']], title: 'Ask from the top to the bottom', c: 'rose' },
      { table: [['`assert(x > 0)`', '✓ stops', '✕ skipped', 'your own checks'], ['`precondition(x > 0)`', '✓ stops', '✓ stops', 'rules for the caller'], ['`fatalError()`', '✓ stops', '✓ stops', 'not written yet, or impossible'], ['`throw`', 'goes on', 'goes on', 'trouble from outside']], head: ['Tool', 'While developing', 'In the shop (release)', 'For'], title: 'What happens when', c: 'plum' },
      { cols: [
        { code: sw`
func book(_ seats: Int) throws -> Ticket {
    precondition(seats > 0, "ask for at least one")
    guard seats <= free else {
        throw BookingError.full(left: free)
    }
    return Ticket(seats)
}`, title: 'Both in one function', marks: [[2, 'Nobody can book 0 seats by accident of nature. That is a bug in the caller.'], [4, 'A full ferry is life. The caller gets a reason and can offer another trip.']] },
        { strip: [['A crash', 'shows the bug at the place where it is.'], ['Going on with a wrong value', 'shows it a week later, somewhere else.'], ['So', 'do not hide a bug behind `?? 0`.']], title: 'Why a crash can be better', c: 'moss' }
      ] },
      { note: 'Errors are for things you can do something about. Crashes are for things that must be repaired in the code.' }
    ]
  });
})();
