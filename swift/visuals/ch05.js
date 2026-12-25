/* Chapter 5: Enums and Patterns */
(function () {
  'use strict';
  /* 5.1: the signal switchboard */
  KTLAB.custom('switchboard', function (box) {
    var CASES = [['alfa', 'A', 'diver below', '#2f6791'], ['bravo', 'B', 'dangerous cargo', '#b3402a'], ['oscar', 'O', 'man overboard', '#c98a16'], ['quebec', 'Q', 'healthy ship', '#8f6207']];
    var at = 0, tries = {}, lamp = el('div', { class: 'kl-big', style: 'display:grid;place-items:center;min-height:110px;border-radius:14px;color:#fff6e4;transition:background .3s' }), pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Flip through all cases', 'Find a flag by its raw value', 'Ask for a letter that no flag has']);
    var tabs = KTLAB.seg(CASES.map(function (c) { return '.' + c[0]; }), function (i) { at = i; tries[i] = 1; if (Object.keys(tries).length > 3) goals.done(0); show('let flag = Flag.' + CASES[i][0] + '\nprint(flag.rawValue, flag.meaning)', CASES[i][1] + ' ' + CASES[i][2], 'Only one lamp can be on. An enum value is always exactly one of its cases.'); }, true);
    var input = el('input', { class: 'kl-pick mono', type: 'text', maxlength: '1', 'aria-label': 'A letter', style: 'width:64px;text-align:center', value: 'B' });
    var row = el('div', { class: 'kl-row' }, [el('span', { text: 'Flag(rawValue:' }), input, KTLAB.btn('Look it up', find, 'run')]);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') find(); });
    function find() {
      var ch = input.value || '?', i = CASES.findIndex(function (c) { return c[1] === ch; });
      if (i >= 0) { at = i; goals.done(1); show('print(Flag(rawValue: "' + ch + '") as Any)', 'Optional(main.Flag.' + CASES[i][0] + ')', 'Found. The answer is optional, because not every letter has a flag.'); }
      else { at = -1; goals.done(2); show('print(Flag(rawValue: "' + ch + '") as Any)', 'nil', ch.toUpperCase() !== ch && CASES.some(function (c) { return c[1] === ch.toUpperCase(); }) ? 'A small letter is another character. No flag has it.' : 'No case has this raw value, so you get <code>nil</code>.'); }
    }
    function show(code, text, why) {
      var c = CASES[at]; tabs.set(at); lamp.style.background = c ? c[3] : '#6b6258'; lamp.innerHTML = '<span>' + (c ? c[1] : 'nil') + '</span>';
      pre.innerHTML = ''; pre.appendChild(KTLAB.code('enum Flag: Character, CaseIterable {\n    case alfa = "A", bravo = "B"\n    case oscar = "O", quebec = "Q"\n}\n' + code)); out.textContent = text; note.innerHTML = '<p>' + why + '</p>';
    }
    box.appendChild(tabs);
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out, row]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [lamp, note, goals])]));
    show('let flag = Flag.alfa\nprint(flag.rawValue, flag.meaning)', 'A diver below', 'Press the lamps. Then look for a flag by its letter.');
  });

  /* 5.2: labelled cargo */
  KT3D.lab('labelled-cargo-3d', {
    set: 'quay', view: { dist: 10.5, y: 0.95, z: 0.6, pitch: 0.36 },
    actors: {
      box: ['open_crate', { x: 0, z: 0.6, s: 1.5, info: ['One value of the enum', 'The label says which case it is, and so what may be inside.'] }],
      label: ['t_label', { x: 0, y: 0.35, z: 1.48, s: 1.6, tint: 'cream', vis: 0 }],
      fish: ['t_fish', { x: -3.4, y: 0.1, z: 1.4, s: 1.4, tint: 'lake', vis: 0, info: ['Luggage of <code>.fish</code>', 'A whole number: how many kilos.'] }], fish2: ['t_fish', { x: -3.8, y: 0.1, z: 1.9, s: 1.4, tint: 'teal', vis: 0 }],
      book: ['envelope', { x: 3.2, y: 0, z: 1.6, s: 1.1, tint: 'persimmon', vis: 0, info: ['Luggage of <code>.mail</code>', 'Two values: a town and a number of letters.'] }],
      out: ['t_cube', { x: 0, y: 0.6, z: 0.6, s: 1.1, tint: 'mustard', vis: 0 }],
      bot: ['bot', { x: -2.2, z: -0.5, s: 0.95, ry: 0.4, info: ['switch', 'It reads the label and then knows what it may take out.'] }]
    },
    scenes: [
      { tab: 'One case, one cargo', code: sw`
enum Cargo {
    case fish(kilos: Int)
    case mail(to: String, letters: Int)
    case empty
}
let load = Cargo.fish(kilos: 40)
switch load {
case .fish(let kilos): print("\(kilos) kg, keep it cold")
case .mail(let town, let n): print("\(n) letters to \(town)")
case .empty: print("nothing")
}`, start: ['A crate with a label', 'Each case may bring luggage of its own kind.'], steps: [
        { t: 'Pack it', p: 'The label and the luggage always arrive together. A <code>.fish</code> without a weight does not exist.', line: [6], do: { fish: { vis: 1, x: -0.2, y: 0.5, z: 0.6, hop: 1.4, ry: 0.4 }, fish2: { vis: 1, x: 0.2, y: 0.62, z: 0.8, hop: 1.6, ry: -0.5 }, label: { vis: 1 }, box: { tag: '.fish(kilos: 40)', tone: 'lake' } } },
        { t: 'Read the label', p: 'The switch looks which case it is.', line: [7, 8], do: { bot: { arm: [0, 1.6], look: 0.5 }, label: { idle: 'glow' } } },
        { t: 'Take the luggage out', p: '<code>let kilos</code> gives a name to what was inside. Only in this case is there anything called <code>kilos</code>.', line: [8], out: '40 kg, keep it cold', do: { label: { idle: '' }, out: { vis: 1, x: 1.9, y: 0.9, z: 1.2, hop: 0.8, tag: 'kilos = 40', tone: 'mustard', idle: 'bob' }, bot: { arm: [0, 0], eye: 'green' } } }
      ] },
      { tab: 'Another label', code: sw`
enum Cargo {
    case fish(kilos: Int)
    case mail(to: String, letters: Int)
    case empty
}
var load = Cargo.mail(to: "Bergen", letters: 12)
if case .mail(let town, let n) = load {
    print("\(n) letters to \(town)")
}
load = .empty
if case .empty = load { print("nothing on board") }`, start: ['The same type', 'A crate of the same kind, with something else in it.'], steps: [
        { t: 'Two values at once', p: 'The luggage of <code>.mail</code> is a town and a number.', line: [6], do: { book: { vis: 1, x: 0, y: 0.6, z: 0.6, hop: 1.6 }, label: { vis: 1 }, box: { tag: '.mail(to:letters:)', tone: 'persimmon' } } },
        { t: 'Interested in one case only', p: '<code>if case</code> is a short switch for one label.', line: [7, 8], out: '12 letters to Bergen', do: { bot: { arm: [0, 1.6], look: 0.5 }, out: { vis: 1, x: 1.9, y: 0.9, z: 1.2, hop: 0.8, tag: 'town, n', tone: 'mustard', idle: 'bob' } } },
        { t: 'A new value', p: 'The old luggage disappears together with the old label. There is never a rest of it in the crate.', line: [10], do: { book: { x: 3.4, y: 0, z: 1.8, hop: 1.4, vis: 0 }, out: { vis: 0 }, box: { tag: '.empty', tone: 'grey' }, bot: { arm: [0, 0] } } },
        { t: 'Empty is a case too', p: 'You can ask for it like for any other.', line: [11], out: 'nothing on board', do: { box: { idle: 'bob' } } }
      ] },
      { tab: 'Just reaching in', loose: true, code: sw`
let load = Cargo.mail(to: "Bergen", letters: 12)
print(load.kilos)`, set: { book: { vis: 1, x: 0, y: 0.6, z: 0.6 }, label: { vis: 1 }, box: { tag: 'a Cargo', tone: 'plum' } }, start: ['Without reading the label', 'Somebody wants the kilos straight away.'], steps: [
        { t: 'There may be no kilos', p: 'Letters have no weight here. Swift lets you at the luggage only after you have looked at the case.', line: [2], do: { box: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "value of type 'Cargo' has no member 'kilos'", 'Use <code>switch</code> or <code>if case</code>.', 0, 'Read the label first'] }
      ] }
    ]
  });

  /* 5.3: find the missing case */
  KTLAB.custom('missing-case', function (box) {
    var ALL = ['green', 'red', 'white', 'yellow'], have = { green: 1, red: 1 }, def = false, count = 3;
    var pre = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), row = el('div', { class: 'kl-row' });
    var goals = KTLAB.goals(['Make the switch complete without <code>default</code>', 'Then add a fourth light to the enum', 'Do the same with <code>default</code>: does anybody warn you?']), full = false;
    ALL.forEach(function (c) { row.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: 'case .' + c, onclick: function () { have[c] = !have[c]; show(); } })); });
    var d = el('button', { type: 'button', class: 'kl-pick mono', text: 'default', onclick: function () { def = !def; show(); } }), grow = KTLAB.btn('', function () { count = count === 3 ? 4 : 3; if (count === 3) have.yellow = false; show(true); }, 'run'); row.appendChild(d);
    function show(grew) {
      var enumCases = ALL.slice(0, count), missing = enumCases.filter(function (c) { return !have[c]; }), ok = def || !missing.length;
      [].forEach.call(row.children, function (b, i) { var c = ALL[i]; b.classList.toggle('good', i < 4 ? !!have[c] && i < count : def); b.hidden = i < 4 && i >= count; });
      grow.textContent = count === 3 ? 'Add the light .yellow to the enum' : 'Take .yellow out of the enum';
      var lines = ['enum Light { case ' + enumCases.join(', ') + ' }', 'func order(_ light: Light) -> String {', '    switch light {'];
      enumCases.forEach(function (c) { if (have[c]) lines.push('    case .' + c + ': "' + { green: 'keep right', red: 'keep left', white: 'overtake', yellow: 'stop' }[c] + '"'); });
      if (def) lines.push('    default: "go on"'); lines.push('    }', '}');
      pre.innerHTML = ''; pre.appendChild(KTLAB.code(lines.join('\n'), ok ? {} : { bad: [3] }));
      out.classList.toggle('bad', !ok);
      out.textContent = ok ? 'It compiles.' : 'main.swift:3: error: switch must be exhaustive\n' + missing.map(function (c) { return "note: add missing case: '." + c + "'"; }).join('\n');
      if (ok && !def && count === 3) { goals.done(0); full = true; }
      if (grew && count === 4 && !def && full) goals.done(1);
      if (count === 4 && def && !have.yellow) goals.done(2);
      note.innerHTML = '<p>' + (!ok ? 'The compiler tells you exactly which light has no answer.' : def && missing.length ? 'It compiles, and a boat with the light <b>' + missing.join(', ') + '</b> silently gets “go on”. Nobody told you.' : def ? 'Everything is listed, so <code>default</code> is never reached. Swift warns: <code>default will never be executed</code>.' : 'Every light has its own answer. If the enum grows, this switch will tell you.') + '</p>';
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, out]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [row, el('div', { class: 'kl-row' }, [grow]), note, goals])]));
    show();
  });

  KTINFO.sheet('pattern-guide', {
    title: 'Field guide to patterns', c: 'moss', sub: 'A pattern asks: does the value look like this? If it does, it can hand you the pieces.',
    blocks: [
      { cards: [
        { op: '.red', c: 'red', title: 'A case', text: 'Fits exactly this case of an enum.', res: '`case .red:`' },
        { op: '.fish(let kg)', c: 'lake', title: 'A case with luggage', text: 'Fits the case and gives you what is inside.', res: '`case .fish(let kg):`' },
        { op: '1...3', c: 'teal', title: 'A range', text: 'Fits every value inside it.', res: '`case 1...3, 5:`' },
        { op: '(_, 0)', c: 'plum', title: 'A tuple', text: 'Looks at several values at once. `_` means: does not matter.', res: '`case (_, 0):`' },
        { op: 'let n?', c: 'persimmon', title: 'A full optional', text: 'Fits when something is inside, and opens it.', res: '`case let n?:`' },
        { op: 'let s as String', c: 'mustard', title: 'A type', text: 'Fits when the value really has this type.', res: '`case let s as String:`' }
      ] },
      { cols: [
        { code: sw`
switch value {
case .fish(let kg) where kg > 100:
    print("two people")
default: break
}
if case .fish(let kg) = value { print(kg) }
guard case .mail(let to, _) = value else { return }
for case let n? in [1, nil, 3] { print(n) }
while case .waiting = state { state.next() }`, title: 'Five places for a pattern', marks: [[2, 'In a `switch`, with an extra condition after `where`.'], [6, 'In an `if`, for one case only.'], [7, 'In a `guard`. The names stay usable below.'], [8, 'In a `for`: what does not fit is skipped.'], [9, 'In a `while`, as long as it fits.']] },
        { strip: [['The pattern stands on the left', '`if case PATTERN = VALUE`. It feels backwards at first.'], ['One equals sign', 'Not `==`. You are matching, not comparing.'], ['`let` in front or inside', '`.mail(let a, let b)` and `let .mail(a, b)` mean the same.']], title: 'How to read if case', c: 'persimmon' }
      ] },
      { note: 'You can teach `switch` new patterns: write a function called `~=`. Use it rarely, because the reader cannot see it.' }
    ]
  });

  /* 5.5: crates inside crates */
  KT3D.lab('nested-crates-3d', {
    set: 'quay', view: { dist: 10.3, y: 1.2, z: 0.4, pitch: 0.34 },
    actors: {
      big: ['t_bigcrate', { x: 0, z: 0.4, s: 1.35, tint: 'plum', vis: 0, info: ['.box(…)', 'A crate that contains other cargo.'] }],
      mid: ['open_crate', { x: 0.55, y: 0.1, z: 0.4, s: 0.85, vis: 0, info: ['Another .box', 'The same type again, one step smaller.'] }],
      f1: ['t_fish', { x: -0.7, y: 0.15, z: 0.4, s: 1.1, tint: 'lake', vis: 0, info: ['.item(2)', 'Here it ends: an item contains nothing.'] }],
      f2: ['t_sack', { x: 0.4, y: 0.3, z: 0.4, s: 0.55, tint: 'mustard', vis: 0 }], f3: ['t_barrel', { x: 0.85, y: 0.3, z: 0.4, s: 0.5, tint: 'moss', vis: 0 }],
      sum: ['t_star', { x: 3.1, y: 0.3, z: 1.4, s: 1.2, tint: 'gold', vis: 0 }],
      bot: ['bot', { x: -2.9, z: 0, s: 0.95, ry: 0.4, info: ['The function weight', 'It has the same shape as the type: one case for each case.'] }]
    },
    scenes: [
      { tab: 'Pack it', code: sw`
indirect enum Cargo {
    case item(Int)
    case box([Cargo])
}
let load = Cargo.box([.item(2), .box([.item(3), .item(4)])])
func weight(_ c: Cargo) -> Int {
    switch c {
    case .item(let kg): kg
    case .box(let inside): inside.map(weight).reduce(1, +)
    }
}
print(weight(load))`, start: ['A crate may contain crates', 'So the type mentions itself. <code>indirect</code> allows that.'], steps: [
        { t: 'The outer crate', p: 'It holds a list of cargo. What is in the list may be anything of the same type.', line: [3, 5], do: { big: { vis: 1, hop: 0.6, tag: '.box', tone: 'plum' } } },
        { t: 'An item of 2 kg', p: 'An item is the end of the road.', line: [2, 5], do: { f1: { vis: 1, hop: 1, tag: '.item(2)', tone: 'lake' } } },
        { t: 'And another crate', p: 'With two items inside. It could go on like this for ever.', line: [5], do: { mid: { vis: 1, hop: 1 }, f2: { vis: 1, hop: 1.1, tag: '3', tone: 'mustard' }, f3: { vis: 1, hop: 1.2, tag: '4', tone: 'moss' } } }
      ] },
      { tab: 'Weigh it', loose: true, code: sw`
func weight(_ c: Cargo) -> Int {
    switch c {
    case .item(let kg): kg
    case .box(let inside): inside.map(weight).reduce(1, +)
    }
}
print(weight(load))`, set: { big: { vis: 1, tag: 'weight = ?', tone: 'plum' }, mid: { vis: 1 }, f1: { vis: 1 }, f2: { vis: 1 }, f3: { vis: 1 } }, start: ['How heavy is it?', 'A crate itself weighs 1 kg. Whoever asks the big one, asks everything inside.'], steps: [
        { t: 'The big one asks', p: 'It is a <code>.box</code>, so the function calls itself for everything inside.', line: [4], do: { bot: { arm: [0, 1.5], look: 0.4 } } },
        { t: 'The fish answers at once', p: 'An item knows its weight: 2.', line: [3], do: { f1: { tag: '2', tone: 'lake', idle: 'glow' } } },
        { t: 'The small crate asks again', p: 'The same function, one level deeper: 3 and 4, and 1 for the wood.', line: [4], do: { f1: { idle: '' }, f2: { tag: '3', tone: 'mustard', idle: 'glow' }, f3: { tag: '4', tone: 'moss', idle: 'glow' } } },
        { t: 'It reports 8', p: 'The answer goes one level up.', line: [4], do: { f2: { tag: '', idle: '' }, f3: { tag: '', idle: '' }, mid: { tag: '3 + 4 + 1 = 8', tone: 'mustard', idle: 'bob' } } },
        { t: 'Together 11', p: '2 from the fish, 8 from the small crate and 1 for the big one.', line: [7], out: '11', do: { mid: { idle: '' }, big: { tag: '2 + 8 + 1 = 11' }, sum: { vis: 1, hop: 1, tag: '11', tone: 'gold', idle: 'spin' }, bot: { arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'Without indirect', loose: true, code: sw`
enum Cargo {
    case item(Int)
    case pair(Cargo, Cargo)
}`, set: { big: { vis: 1, tag: 'How big is a Cargo?', tone: 'red' }, mid: { vis: 1 } }, start: ['How much room does it need?', 'Swift wants to know the size of every value beforehand.'], steps: [
        { t: 'A crate that contains itself', p: 'Two crates of the same size inside one crate of this size: that cannot fit. <code>indirect</code> puts the inner ones somewhere else and keeps only a rope to them.', line: [3], do: { big: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "recursive enum 'Cargo' is not marked 'indirect'", 'Write <code>indirect</code> in front of <code>enum</code>. A list in brackets does the same on its own.', 0, 'See it with indirect'] }
      ] }
    ]
  });

  /* 5.6: impossible states */
  KTLAB.custom('impossible-states', function (box) {
    var S = { loading: false, times: false, error: false }, seen = {}, e = 0;
    var ENUM = ['.idle', '.loading', '.loaded(["10:00"])', '.failed("no network")'], VIEW = ['Press to load', 'Loading…', '10:00', 'Sorry: no network'];
    var left = el('div', { style: 'display:grid;gap:10px;align-content:start' }), right = el('div', { style: 'display:grid;gap:10px;align-content:start' });
    var goals = KTLAB.goals(['Find three states that make no sense', 'Visit all four states of the enum']), seenE = {};
    var NAMES = { loading: 'isLoading = true', times: 'times = ["10:00"]', error: 'error = "no network"' };
    var toggles = el('div', { class: 'kl-row' }), note1 = el('div', { class: 'kl-card' }), note2 = el('div', { class: 'kl-card' }), pre1 = el('div'), pre2 = el('div'), counter = el('p', { style: 'margin:0;font-weight:700' });
    Object.keys(NAMES).forEach(function (k) { toggles.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: NAMES[k], onclick: function () { S[k] = !S[k]; show(); } })); });
    var tabs = KTLAB.seg(ENUM, function (i) { e = i; seenE[i] = 1; if (Object.keys(seenE).length > 3) goals.done(1); show(); }, true);
    function show() {
      var on = Object.keys(S).filter(function (k) { return S[k]; }), bad = on.length > 1, key = on.join('+');
      [].forEach.call(toggles.children, function (b, i) { b.classList.toggle('good', S[Object.keys(NAMES)[i]]); });
      if (bad) seen[key] = 1; if (Object.keys(seen).length > 2) goals.done(0);
      var txt = { '': 'Nothing yet. That makes sense.', loading: 'Loading. That makes sense.', times: 'The times are there. Good.', error: 'It went wrong. Clear.', 'loading+times': 'Loading and finished at the same time? Is the list old or new?', 'loading+error': 'Still loading, and already failed?', 'times+error': 'Times and an error. Which one do you show?', 'loading+times+error': 'Everything at once. Good luck.' }[key];
      note1.innerHTML = '<p><b>' + (bad ? 'Impossible, but allowed. ' : '') + '</b>' + txt + '</p>'; note1.style.outline = bad ? '3px solid #b3402a' : '';
      counter.textContent = 'Nonsense found: ' + Object.keys(seen).length + ' of 4. Eight states are possible, only four mean something.';
      pre1.innerHTML = ''; pre1.appendChild(KTLAB.code('struct Screen {\n    var isLoading = ' + S.loading + '\n    var times: [String]? = ' + (S.times ? '["10:00"]' : 'nil') + '\n    var error: String? = ' + (S.error ? '"no network"' : 'nil') + '\n}', { bad: bad ? [S.loading && 2, S.times && 3, S.error && 4].filter(Boolean) : [] }));
      tabs.set(e); pre2.innerHTML = ''; pre2.appendChild(KTLAB.code('enum Screen {\n    case idle, loading\n    case loaded([String])\n    case failed(String)\n}\nvar screen = Screen' + ENUM[e], { on: [[2, 2, 3, 4][e]] }));
      note2.innerHTML = '<p>The screen shows: <b>' + VIEW[e] + '</b>. Four states, and each of them makes sense. There is no button for nonsense.</p>';
    }
    left.appendChild(el('h4', { text: 'Three separate switches' })); [toggles, pre1, note1, counter].forEach(function (x) { left.appendChild(x); });
    right.appendChild(el('h4', { text: 'One enum' })); [tabs, pre2, note2, goals].forEach(function (x) { right.appendChild(x); });
    box.appendChild(el('div', { class: 'kl-two' }, [left, right])); show();
  });
})();
