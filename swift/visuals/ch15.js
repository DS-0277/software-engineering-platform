/* Chapter 15: Swift in the Real World */
(function () {
  'use strict';
  KTINFO.sheet('access-levels', {
    title: 'Who may see it?', c: 'plum', sub: 'Six circles, from very small to the whole world. Without a word you are in the third one.',
    blocks: [
      { table: [['`private`', '✓', '✕', '✕', '✕', '✕'], ['`fileprivate`', '✓', '✓', '✕', '✕', '✕'], ['`internal` (default)', '✓', '✓', '✓', '✕', '✕'], ['`package`', '✓', '✓', '✓', '✓', '✕'], ['`public`', '✓', '✓', '✓', '✓', '✓ use it'], ['`open`', '✓', '✓', '✓', '✓', '✓ and subclass']], head: ['Level', 'Type', 'File', 'Module', 'Package', 'All'], title: 'Who sees it: the same …', c: 'plum' },
      { cols: [
        { code: sw`
public struct Till {
    public private(set) var money = 0
    private var log: [String] = []
    public init() {}
    public mutating func pay(_ kr: Int) {
        money += kr
        log.append("\(kr)")
    }
}`, title: 'A type for others', marks: [[2, 'Everybody may read, only the till itself may write.'], [3, 'Nobody’s business.'], [4, 'The free initializer is `internal`. For others you have to write it yourself.']] },
        { path: [['Only used inside this type?', '`private`', 'the first choice', 'teal'], ['Should others read it, but not change it?', '`private(set)`', 'very often right', 'moss'], ['Used in the whole app or library?', 'write nothing', '`internal`', 'lake'], ['Part of what your library promises?', '`public`', 'think about it first', 'persimmon']], title: 'Which one?' }
      ] },
      { strip: [['Everything `public` is a promise', 'Whoever uses it will be annoyed if you change it.'], ['`private` can be opened later', 'The other way round, code breaks.'], ['An extension in the same file', 'may see `private` things of the type.'], ['A test', 'sees `internal` with `@testable import`, but never `private`.']], title: 'Why less is more', c: 'mustard' },
      { note: 'The level of a property can never be higher than the level of its type: a `public` function cannot return an `internal` struct.' }
    ]
  });

  /* 15.2: the container yard */
  KT3D.lab('container-yard-3d', {
    set: 'quay', view: { dist: 11, y: 1.1, z: 0.4, pitch: 0.34 },
    actors: {
      crane: ['crane', { x: -4.2, z: -0.7, s: 1.15, info: ['swift build', 'It fetches what is missing and builds in the right order.'] }],
      plan: ['board', { x: -2.0, z: -0.8, s: 0.85, tag: 'Package.swift', tone: 'dark', info: ['The manifest', 'The list of all parts. It is Swift itself.'] }],
      kit: ['t_container', { x: 0.2, z: 0.4, s: 1.25, tint: 'teal', vis: 0, info: ['A target', 'A folder with sources. It becomes one module.'] }],
      app: ['t_container', { x: 0.2, y: 1.0, z: 0.4, s: 1.25, tint: 'persimmon', vis: 0, info: ['Another target', 'An executable: a program that you can start.'] }],
      dep: ['t_container', { x: 4.6, z: 0.4, s: 1.25, tint: 'plum', vis: 0, info: ['A dependency', 'Somebody else’s package. It comes from the internet.'] }],
      test: ['t_container', { x: -2.1, z: 1.9, s: 0.9, tint: 'moss', vis: 0, info: ['A test target', 'It checks HarbourKit and is never shipped.'] }],
      paper: ['paper', { x: 3.6, y: 0.1, z: 2.1, s: 0.9, vis: 0, info: ['Package.resolved', 'The exact versions. Everybody in the team gets the same ones.'] }]
    },
    scenes: [
      { tab: 'Build a package', loose: true, code: sw`
let package = Package(
    name: "harbour",
    products: [
        .library(name: "HarbourKit", targets: ["HarbourKit"]),
    ],
    dependencies: [
        .package(url: "…/swift-argument-parser", from: "1.8.0"),
    ],
    targets: [
        .target(name: "HarbourKit"),
        .executableTarget(name: "harbour", dependencies: [
            "HarbourKit", .product(name: "ArgumentParser",
                                   package: "swift-argument-parser")]),
        .testTarget(name: "KitTests", dependencies: ["HarbourKit"]),
    ])`, start: ['A plan on the board', 'The manifest says which containers there are, and which one stands on which.'], steps: [
        { t: 'Fetch what is missing', p: '<code>swift build</code> first gets the packages of others: at least 1.8.0, but below 2.0.0.', line: [6, 7], do: { dep: { vis: 1, x: 3.2, hop: 0.6, tag: 'ArgumentParser 1.8', tone: 'plum' }, plan: { idle: 'glow' } } },
        { t: 'Write down the version', p: '<code>Package.resolved</code> remembers exactly which one it was. For an app, put this file into git.', line: [7], do: { paper: { vis: 1, hop: 0.5, tag: 'Package.resolved', tone: 'dark' }, plan: { idle: '' } } },
        { t: 'First whatever needs nobody', p: 'The target <code>HarbourKit</code> becomes a module.', line: [10], do: { kit: { vis: 1, hop: 0.8, tag: 'HarbourKit', tone: 'teal' } } },
        { t: 'Then what stands on it', p: 'The program needs both: its own kit and the product <code>ArgumentParser</code>.', line: [11, 12, 13], do: { app: { vis: 1, hop: 0.9, tag: 'harbour (program)', tone: 'persimmon' }, dep: { x: 2.4 } } },
        { t: 'The tests stand beside it', p: '<code>swift test</code> builds and runs them.', line: [14], do: { test: { vis: 1, hop: 0.5, tag: 'KitTests', tone: 'moss' } } },
        { t: 'What others may use', p: 'Only the <b>product</b> leaves the yard. The program and the tests stay here.', line: [3, 4], do: { kit: { idle: 'glow', tag: 'product: HarbourKit' } } }
      ] },
      { tab: 'Two that do not agree', loose: true, code: sw`
dependencies: [
    .package(url: "…/ropes", from: "2.0.0"),
    .package(url: "…/sails", from: "1.0.0"),
]
// sails itself needs: ropes, from "1.4.0"`, set: { kit: { vis: 1, x: -0.4, tint: 'teal', tag: 'ropes 2.x', tone: 'teal' }, app: { vis: 0 }, dep: { vis: 1, x: 2.4, tag: 'sails 1.x', tone: 'plum' } }, start: ['One yard, one version', 'Of each package there can only be one version in a program.'], steps: [
        { t: 'You want 2.x, sails wants 1.x', p: 'Both cannot be had at the same time. A new first number means: something may be different.', line: [2, 5], do: { kit: { idle: 'shake', tone: 'red' }, dep: { idle: 'shake', tone: 'red', tag: 'sails needs ropes 1.x' } }, pop: ['red', 'Dependencies could not be resolved', 'Look for a newer version of <code>sails</code>, or stay with <code>ropes</code> 1.x for now.', 0, 'Back to the plan'] }
      ] }
    ]
  });

  /* 15.3: pack and unpack */
  KT3D.lab('codable-pack-3d', {
    set: 'boathouse', view: { dist: 10.4, y: 1.0, z: 0.5, pitch: 0.3 },
    actors: {
      boat: ['t_boat', { x: -3.0, z: 0.8, s: 0.95, tint: 'persimmon', vis: 0, info: ['A Swift value', 'It has types, and the compiler knows them.'] }],
      mach: ['machine', { x: 0, z: -0.2, s: 1, tag: 'JSONEncoder', tone: 'dark', info: ['Encoder and decoder', 'They know JSON. Your type only knows its own parts.'] }],
      env: ['paper', { x: 0, y: 0.7, z: 0.8, s: 1.3, vis: 0, info: ['JSON', 'Text. It can be saved, sent and read by any language.'] }],
      copy: ['t_boat', { x: 0, z: 0.8, s: 0.95, tint: 'persimmon', vis: 0 }],
      hole: ['t_star', { x: 3.0, y: 1.6, z: 0.8, s: 0.9, tint: 'red', vis: 0 }]
    },
    scenes: [
      { tab: 'There and back', code: sw`
import Foundation
struct Boat: Codable, Equatable {
    var name: String
    var seats: Int
}
let boat = Boat(name: "Heron", seats: 4)
let encoder = JSONEncoder()
encoder.outputFormatting = .sortedKeys
let data = try encoder.encode(boat)
print(String(decoding: data, as: UTF8.self))
let back = try JSONDecoder().decode(Boat.self, from: data)
print(back == boat)`, start: ['A boat has to go by post', 'It does not fit into an envelope. A text does.'], steps: [
        { t: 'A value in your program', p: '<code>Codable</code> is enough: the compiler writes both directions.', line: [2, 6], do: { boat: { vis: 1, tag: 'Boat', tone: 'persimmon' } } },
        { t: 'Take it apart', p: 'The encoder asks for every property and writes name and value side by side.', line: [7, 8, 9], do: { boat: { x: 0, vis: 0, hop: 0.6 }, mach: { idle: 'shake' } } },
        { t: 'A text comes out', p: 'It can go into a file or over the network.', line: [10], out: '{"name":"Heron","seats":4}', do: { mach: { idle: '' }, env: { vis: 1, x: 1.9, y: 0.05, z: 1.5, hop: 0.8, tag: 'JSON', tone: 'mustard' } } },
        { t: 'Put it together again', p: 'You say which type it should become. The decoder looks for every property.', line: [11], do: { mach: { tag: 'JSONDecoder', idle: 'shake' }, env: { x: 0, y: 0.8, z: 0.8, vis: 0, hop: 0.6 } } },
        { t: 'The same boat', p: 'Equal, but another value. That is all there is to saving.', line: [12], out: 'true', do: { mach: { idle: '' }, copy: { vis: 1, x: 3.0, hop: 0.7, tag: 'back', tone: 'persimmon' } } }
      ] },
      { tab: 'Something is missing', code: sw`
import Foundation
struct Boat: Codable { var name: String; var seats: Int }
let json = #"{"name": "Tern", "colour": "red"}"#
do {
    let boat = try JSONDecoder().decode(Boat.self, from: Data(json.utf8))
    print(boat.name)
} catch let DecodingError.keyNotFound(key, _) {
    print("missing:", key.stringValue)
}`, set: { mach: { tag: 'JSONDecoder' }, env: { vis: 1, x: -2.4, y: 0.05, z: 1.4, tag: 'JSON from outside', tone: 'mustard' } }, start: ['A letter from somebody else', 'They sent a colour, but no seats.'], steps: [
        { t: 'In it goes', p: 'The key <code>colour</code> is unknown. That does not matter, it is ignored.', line: [3, 5], do: { env: { x: 0, y: 0.8, z: 0.8, vis: 0, hop: 0.7 }, mach: { idle: 'shake' } } },
        { t: 'A boat with a hole', p: 'For <code>seats</code> there is nothing, and it is not optional. Half a boat is never made.', line: [7, 8], out: 'missing: seats', do: { mach: { idle: '' }, copy: { vis: 1, x: 2.8, tint: 'grey', tag: 'seats: ?', tone: 'red', idle: 'shake' }, hole: { vis: 1, x: 2.8 } }, pop: ['red', 'keyNotFound: seats', 'May it be missing? Then write <code>var seats: Int?</code>. Otherwise tell whoever sent it.', 0, 'See a good one'] }
      ] }
    ]
  });

  KTINFO.sheet('foundation-kit', {
    title: 'The Foundation toolbox', c: 'lake', sub: 'What nearly every program needs and the language itself does not have.',
    blocks: [
      { cards: [
        { op: 'Date', c: 'persimmon', title: 'A point in time', text: 'The same moment all over the world. It has no day and no hour until you ask a calendar.', res: '`Date.now`' },
        { op: 'Calendar', c: 'teal', title: 'Days and months', text: 'Knows leap years and the change of clocks. Always calculate days with it.', res: '`date(byAdding: .day, value: 1, to: d)`' },
        { op: 'formatted()', c: 'plum', title: 'For people', text: 'Dates, prices and lists in the way of the user’s country.', res: '`price.formatted(.currency(code: "NOK"))`' },
        { op: 'URL', c: 'lake', title: 'Addresses', text: 'Web pages and files. Put parts on with `appending(path:)`, never with `+`.', res: '`url.host()`, `url.path()`' },
        { op: 'Data', c: 'mustard', title: 'Bytes', text: 'What comes from a file or the network, before anybody has understood it.', res: '`Data(text.utf8)`' },
        { op: 'UUID', c: 'moss', title: 'A number of its own', text: 'So long that nobody else ever gets the same one.', res: '`UUID()`' }
      ] },
      { table: [['Price, date for the user', '`formatted(…)`', '`"\\(price) kr"`'], ['Date in a file or for a server', '`ISO8601Format()`', '`formatted()`'], ['Tomorrow, same time', '`calendar.date(byAdding:…)`', '`+ 86_400`'], ['A path from parts', '`url.appending(path:)`', '`a + "/" + b`'], ['Spaces at the ends', '`trimmingCharacters(in:)`', 'cutting by hand']], head: ['You want', 'Take', 'Not'], title: 'The right tool', c: 'teal' },
      { cols: [
        { strip: [['Why is a day not 86,400 seconds?', 'In spring one has 23 hours, in autumn one has 25.'], ['What is 31 January plus a month?', 'The calendar says 28 February. A sum of seconds does not know that.'], ['What time is it in Tokyo?', 'The same `Date`, another `TimeZone`.']], title: 'Time is harder than it looks', c: 'rose' },
        { table: [['`import Foundation`', 'everything'], ['`import Foundation​Essentials`', 'without languages and countries: a much smaller program'], ['on Apple devices', 'always there, costs nothing']], head: ['Import', 'What you get'], title: 'How much of it?', c: 'mustard' }
      ] },
      { note: 'Keep a `Date` as long as you calculate. Make text of it only at the very end, where somebody reads it.' }
    ]
  });

  /* 15.5: make it green */
  KTLAB.custom('make-it-green', function (box) {
    var B = [['guard age >= 0 else { return nil }', 'if age < 6 { return 0 }', 'return age < 16 ? 30 : 60'], ['', 'if age <= 6 { return 0 }', 'return age <= 16 ? 30 : 60']], s = [1, 1, 1];
    var T = [['a grown-up pays 60', 40, 60], ['a child pays half', 10, 30], ['16 is grown up', 16, 60], ['6 already pays', 6, 30], ['5 travels free', 5, 0], ['a negative age is nil', -1, null]];
    var pre = el('div', { style: 'display:grid;gap:7px' }), rep = el('div', { style: 'display:grid;gap:7px' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Run the tests and read the red ones', 'Make all six green']), ran = false;
    function price(a) { if (!s[0] && a < 0) return null; if (s[1] ? a <= 6 : a < 6) return 0; return (s[2] ? a <= 16 : a < 16) ? 30 : 60; }
    function f(x) { return x === null ? 'nil' : String(x); }
    function show() {
      pre.innerHTML = ''; pre.appendChild(KTLAB.code('func price(age: Int) -> Int? {'));
      B[0].forEach(function (_, i) { pre.appendChild(el('button', { type: 'button', class: 'kl-pick mono', style: 'text-align:left', text: '⇄  ' + (B[s[i]][i] || '(nothing here)'), onclick: function () { s[i] = 1 - s[i]; ran = false; show(); } })); });
      pre.appendChild(KTLAB.code('}')); rep.innerHTML = ''; var red = 0;
      T.forEach(function (t) { var got = price(t[1]), ok = got === t[2]; if (!ok) red++; rep.appendChild(el('div', { class: 'kl-pick' + (ran ? ok ? ' good' : ' wrong' : ''), style: 'cursor:default;text-align:left;display:grid;gap:2px' }, [el('span', { text: (ran ? ok ? '✓ ' : '✗ ' : '○ ') + t[0] }), ran && !ok ? el('small', { class: 'mono', text: '#expect(price(age: ' + t[1] + ') == ' + f(t[2]) + ')  →  ' + f(got) + ' == ' + f(t[2]) }) : null].filter(Boolean))); });
      note.innerHTML = '<p>' + (!ran ? 'Somebody has written this in a hurry. Run the tests, and then change the lines by clicking them.' : red ? '<b>' + red + ' of 6 are red.</b> Read the message: on the left is what came out, on the right what was expected. Look at the borders: 6 and 16.' : '<b>All green.</b> The mistakes were at the borders, as so often. The two tests in the middle, with 10 and 40, had been green all the time.') + '</p>';
      if (ran) { if (red) goals.done(0); else goals.done(1); }
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, el('div', { class: 'kl-row' }, [KTLAB.btn('Run the tests', function () { ran = true; show(); }, 'run')]), note]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [rep, goals])])); show();
  });

  /* 15.6: test the ferry timetable */
  KTLAB.custom('test-timetable', function (box) {
    var S = { net: 0, clock: 0 }, runs = [], pre = el('div'), log = el('div', { style: 'display:grid;gap:7px' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['See the test fail although the code is fine', 'Get five green runs in a row']), n = 0, RESULT = [[0, 'the ferry is late today'], [1, ''], [0, 'no network'], [1, ''], [0, 'it is 23:30, no more ferries']];
    var net = KTLAB.seg(['The real server', 'A stand-in'], function (i) { S.net = i; runs = []; show(); }), clk = KTLAB.seg(['The real clock', 'A fixed time'], function (i) { S.clock = i; runs = []; show(); });
    function show() {
      net.set(S.net); clk.set(S.clock); pre.innerHTML = '';
      pre.appendChild(KTLAB.code('@Test func nextFerry() async throws {\n    let table = Timetable(\n        load: ' + (S.net ? '{ ["08:15", "09:40"] }' : '{ try await server.times() }') + ',\n        now: ' + (S.clock ? '{ "08:00" }' : '{ Date.now.formatted(…) }') + ')\n    let next = try await table.next()\n    #expect(next == "08:15")\n}'));
      log.innerHTML = ''; runs.slice(-5).forEach(function (r) { log.appendChild(el('div', { class: 'kl-pick ' + (r[0] ? 'good' : 'wrong'), style: 'cursor:default', text: (r[0] ? '✓ passed' : '✗ failed: ' + r[1]) + '  (' + r[2] + ')' })); });
      if (!runs.length) log.appendChild(el('div', { class: 'kl-pick', style: 'cursor:default', text: '○ not run yet' }));
      var last = runs[runs.length - 1], safe = S.net && S.clock;
      note.innerHTML = '<p>' + (!last ? 'This test looks up the next ferry. Choose where the times and the clock come from, and run it a few times.' : safe ? 'The same answer every time, in a few milliseconds. The test now checks <b>your</b> code and nothing else.' : last[0] ? 'Green this time. Run it again. Nothing in the code has changed…' : 'Red, and your code is not to blame. Tests like this are called flaky. After a week, nobody looks at them any more.') + '</p>';
    }
    function run() {
      var r = RESULT[n++ % 5].slice(); if (S.net && !/23:30/.test(r[1])) r = [1, '']; if (S.clock && /23:30/.test(r[1])) r = [1, '']; r[2] = S.net ? '3 ms' : (800 + n * 137 % 900) + ' ms'; runs.push(r);
      if (!r[0]) goals.done(0); if (S.net && S.clock && runs.length >= 5) goals.done(1); show();
    }
    box.appendChild(el('div', { class: 'kl-row' }, [el('b', { text: 'Times from:' }), net])); box.appendChild(el('div', { class: 'kl-row' }, [el('b', { text: 'Clock:' }), clk]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [pre, el('div', { class: 'kl-row' }, [KTLAB.btn('Run the test', run, 'run')])]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [log, note, goals])])); show();
  });

  /* 15.7: a terminal */
  KTLAB.custom('terminal-lab', function (box) {
    var hist = [], screen = el('pre', { class: 'kl-out', style: 'min-height:190px;max-height:300px;overflow:auto' }), input = el('input', { type: 'text', class: 'kl-pick mono', 'aria-label': 'Command', style: 'flex:1 1 200px;min-width:0;text-align:left', spellcheck: 'false', value: 'repeat Ahoy' }), note = el('div', { class: 'kl-card' });
    var goals = KTLAB.goals(['Say Ahoy three times', 'With numbers in front', 'Ask for help', 'Make a mistake and read the message']), tries = el('div', { class: 'kl-row' });
    var USE = 'Usage: repeat [--count <count>] [--numbered] <phrase>';
    function run() {
      var line = input.value.trim(), w = (line.match(/"[^"]*"|\S+/g) || []).map(function (x) { return x.replace(/^"|"$/g, ''); }), out, count = 2, num = false, phrase, err;
      if (!line) return;
      if (w[0] !== 'repeat') out = 'zsh: command not found: ' + w[0];
      else {
        for (var i = 1; i < w.length && !out; i++) {
          if (w[i] === '--help' || w[i] === '-h') out = 'OVERVIEW: Says something several times.\n\nUSAGE: repeat [--count <count>] [--numbered] <phrase>\n\nARGUMENTS:\n  <phrase>              What to say.\n\nOPTIONS:\n  -c, --count <count>   How many times? (default: 2)\n  --numbered            Number the lines.\n  -h, --help            Show help information.';
          else if (w[i] === '--numbered') num = true;
          else if (w[i] === '--count' || w[i] === '-c') { var v = w[++i]; if (v === undefined) err = "Error: Missing value for '--count <count>'"; else if (!/^-?\d+$/.test(v)) err = "Error: The value '" + v + "' is invalid for '--count <count>'"; else count = +v; }
          else if (w[i][0] === '-') err = "Error: Unknown option '" + w[i] + "'";
          else if (phrase === undefined) phrase = w[i]; else err = err || "Error: Unexpected argument '" + w[i] + "'";
        }
        if (!out) { if (!err && phrase === undefined) err = "Error: Missing expected argument '<phrase>'"; if (!err && count < 1) err = 'Error: count must be at least 1.'; if (!err && count > 20) count = 20;
          if (err) { out = err + '\n' + USE; goals.done(3); } else { out = []; for (var k = 1; k <= count; k++) out.push((num ? k + ': ' : '') + phrase); out = out.join('\n'); if (count === 3 && /ahoy/i.test(phrase)) { goals.done(0); if (num) goals.done(1); } } } else goals.done(2);
        note.innerHTML = '<p>' + (err ? 'You did not write any of this message. The package checks the input, and your <code>run()</code> never starts. The exit code is not 0, so a script notices it too.' : /^OVERVIEW/.test(out) ? 'The help is built from your struct: names, types, defaults and the <code>help:</code> texts.' : num ? '<code>@Flag</code>: a Bool that is true when the word is there.' : count !== 2 ? '<code>@Option</code>: a name with a value behind it, already turned into an <code>Int</code>.' : '<code>@Argument</code>: a value without a name. <code>count</code> keeps its default.') + '</p>';
      }
      hist.push('$ ' + line + '\n' + out); screen.textContent = hist.slice(-6).join('\n'); screen.scrollTop = 1e6;
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    ['repeat Ahoy --count 3', 'repeat Ahoy --count 3 --numbered', 'repeat --help', 'repeat Ahoy --count many', 'repeat --loud Ahoy'].forEach(function (c) { tries.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: c, onclick: function () { input.value = c; run(); } })); });
    note.innerHTML = '<p>This is the tool from the lesson. Type a command, or press one of the examples.</p>'; screen.textContent = '$ ';
    box.appendChild(tries); box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px;align-content:start' }, [screen, el('div', { class: 'kl-row' }, [input, KTLAB.btn('Enter', run, 'run')])]), el('div', { style: 'display:grid;gap:10px;align-content:start' }, [note, goals])]));
  });

  KTINFO.sheet('server-map', {
    title: 'Swift away from the iPhone', c: 'teal', sub: 'A server is a function: a request goes in, a response comes out. Everything around it is packaging.',
    blocks: [
      { flow: [['Request', '`GET /ferries/Heron`', null, 'teal'], ['Middleware: log', 'Writes down who asks, and how long it takes.', null, 'mustard'], ['Middleware: sign-in', 'No token? Then it turns back here with 401.', null, 'rose'], ['Your handler', 'Works out the answer.', null, 'persimmon'], ['Response', '`200`, and back through all layers.', null, 'moss']], title: 'The way of a request', c: 'teal' },
      { cards: [
        { op: 'Hummingbird', c: 'persimmon', title: 'Small and modern', text: 'Built around `async` and structured concurrency. Take only what you need.', res: 'Version 2' },
        { op: 'Vapor', c: 'plum', title: 'Everything in one', text: 'Databases, templates, sign-in. The largest community. Version 5 is on its way.', res: 'Version 4' },
        { op: 'SwiftNIO', c: 'lake', title: 'The base below both', text: 'Fast network connections from Apple. You rarely use it directly.', res: 'You get it with the others' }
      ] },
      { table: [['Linux', '`swift build`', 'servers, in a small `swift:slim` image'], ['Any Linux, one file', '`--swift-sdk …-musl`', 'no installation needed'], ['Windows', '`swift build`', 'tools and apps'], ['Android', 'the official SDK', 'logic in Swift, screens in Kotlin'], ['The web', 'the Wasm SDK', 'this page'], ['Small chips', 'Embedded Swift', 'a few kilobytes, without `any`']], head: ['Where', 'How', 'What for'], title: 'One language, many places', c: 'lake' },
      { strip: [['The standard library and Foundation', 'are nearly everywhere.'], ['SwiftUI and UIKit', 'exist only on Apple’s systems.'], ['So: keep your logic in a package of its own', 'without a screen. Then it can move anywhere.'], ['Test on Linux too', 'Differences show up early.']], title: 'What to watch out for', c: 'rose' },
      { note: 'You already know most of it: `async`, `Codable`, actors and errors work on a server exactly as in an app.' }
    ]
  });

  KTINFO.sheet('language-bridges', {
    title: 'Neighbours of Swift', c: 'moss', sub: 'You do not have to write everything anew. Swift talks to other languages, some more easily than others.',
    blocks: [
      { cards: [
        { op: 'C', c: 'moss', title: 'Simply import it', text: 'No layer in between, no loss of speed. Pointers and `free` are your job.', res: '`import CSensor`, back with `@c`' },
        { op: 'C++', c: 'teal', title: 'One switch', text: 'Classes, methods and many templates can be used directly.', res: '`.interoperabilityMode(.Cxx)`' },
        { op: 'Objective-C', c: 'plum', title: 'The older sister', text: 'Side by side in one app. A bridging header shows it to Swift.', res: '`@objc` for the way back' },
        { op: 'Java, Kotlin', c: 'persimmon', title: 'swift-java', text: 'Writes the code in between for you. Still young.', res: 'For Android and the JVM' }
      ] },
      { cols: [
        { table: [['`int`', '`CInt` (`Int32`)', '`Int` is larger: convert it'], ['`double`', '`Double`', 'the same'], ['`char *`', '`UnsafeMutable​Pointer<CChar>`', '`String(cString:)`'], ['`struct point`', '`point`', 'all fields are there'], ['a result that may be NULL', 'an optional', 'check it first']], head: ['In C', 'In Swift', 'Remember'], title: 'Names and types', c: 'lake' },
        { code: sw`
func copy(_ text: String) -> String? {
    guard let p = strdup(text) else { return nil }
    defer { free(p) }
    return String(cString: p)
}`, title: 'A thin layer in Swift', marks: [[2, 'C gives you a pointer, or nothing.'], [3, 'What C asked for, you give back. ARC knows nothing about it.'], [4, 'Only Swift values leave this function.']] }
      ] },
      { strip: [['Structs', 'C++ sees them, Objective-C does not.'], ['Enums with values, generics, actors', 'stay in Swift. Offer a simple class or function instead.'], ['Errors', '`throws` becomes an `NSError` in Objective-C. For C, return a number.']], title: 'What does not cross the border', c: 'rose' },
      { note: 'Write one thin layer around foreign code, with good names, optionals and errors. The rest of the program should not see any pointers.' }
    ]
  });

  KTINFO.sheet('style-map', {
    title: 'Good style, and the way to Swift 6', c: 'persimmon', sub: 'Code is read far more often than it is written. Most rules follow from that.',
    blocks: [
      { table: [['`fleet.remove(boat)`', '`fleet.remove​Boat(boat)`', 'the type already says it'], ['`list.insert(x, at: 3)`', '`list.insert(x, 3)`', 'reads like a sentence'], ['`isEmpty`, `canSail`', '`empty`, `sailCheck`', 'a Bool is a statement'], ['`sort()` and `sorted()`', '`doSort()`', 'does it, or gives you a new one'], ['`Ferry`, `seatCount`', '`ferry_type`, `SeatCnt`', 'types large, everything else small']], head: ['✓ Like this', 'Not like this', 'Why'], title: 'Names', c: 'teal' },
      { flow: [['1. Build it', 'New compiler, but Swift 5 mode. Everything still runs.', null, 'teal'], ['2. Warnings on', 'Complete checking, one target after another.', null, 'mustard'], ['3. From the outside in', 'First the modules that nobody depends on.', null, 'plum'], ['4. Mode 6', 'When a target has no warnings left.', null, 'persimmon']], title: 'Moving to Swift 6', c: 'plum' },
      { cols: [
        { path: [['A global `var`?', 'Make it a `let`', 'or put it on an actor', 'teal'], ['A class on its way to another task?', 'Can it be a struct?', 'usually yes', 'mustard'], ['“Not Sendable”?', 'Send only what is needed', 'the number, not the whole object', 'lake'], ['A foreign package that is not ready?', '`@preconcurrency import`', 'and an update later', 'plum'], ['`@unchecked Sendable`?', 'Only with a lock and a comment', 'nobody checks it any more', 'red']], title: 'What to do with the warnings' },
        { code: sw`
/// Works out the price for a crossing.
///
/// Children under 16 pay half.
/// - Parameter age: The age in years.
/// - Returns: The price in kroner.
/// - Throws: ''PriceError'' if nothing fits.`.replace(/''/g, '``'), title: 'Documentation', marks: [[1, 'One sentence: what it does.'], [3, 'Then why, and what is special.'], [6, 'Two backticks make a link in DocC.']] }
      ] },
      { note: '`swift format` settles all arguments about spaces. Let it run before every commit and never talk about it again.' }
    ]
  });
})();
