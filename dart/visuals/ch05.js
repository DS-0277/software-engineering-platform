/* Chapter 5: Mixins, Modifiers and Extensions */
(function () {
  'use strict';
  /* 5.1 */
  KT3D.lab('clip-on-3d', {
    set: 'yard', view: { dist: 13, y: 1.25, z: 0.6, pitch: 0.28 },
    actors: {
      t1: ['track', { x: -3.8, z: 0 }], t2: ['track', { x: -1.8, z: 0 }], t3: ['track', { x: 0.2, z: 0 }],
      car: ['t_coach', { x: -2.0, z: 0, s: 1.15, tint: 'plum', tag: 'DiningCar', tone: 'plum', info: ['class DiningCar extends Coach', 'It already has a parent. A second one is not allowed.'] }],
      office: ['house', { x: 3.6, z: -0.3, s: 1.0, tag: 'TicketOffice', tone: 'mustard', info: ['class TicketOffice', 'Not a coach at all, and still it gets cold in winter.'] }], roof: ['t_roof', { x: 3.6, y: 1.2, z: -0.3, tint: 'mustard' }],
      heat: ['t_cube', { x: -0.6, z: 2.8, s: 1.2, tint: 'persimmon', tag: 'mixin Heating', tone: 'persimmon', idle: 'glow', info: ['A mixin', 'degrees and warmer(), packed so that they can be clipped on anywhere.'] }],
      heatA: ['t_cube', { x: -0.6, z: 2.8, s: 1.2, tint: 'persimmon', vis: 0 }], heatB: ['t_cube', { x: -0.6, z: 2.8, s: 1.2, tint: 'persimmon', vis: 0 }],
      radio: ['bell', { x: 1.2, z: 2.9, s: 1.6, tag: 'mixin Radio', tone: 'teal' }], radioA: ['bell', { x: 1.2, z: 2.9, s: 1.6, vis: 0 }],
      bench: ['t_seat', { x: 3.4, z: 1.6, s: 1.0, tint: 'grey', vis: 0, tag: 'class Bench', tone: 'grey' }],
      bot: ['bot', { x: -4.3, z: 2.0, s: 0.85, ry: 0.4 }]
    },
    scenes: [
      { tab: 'with', code: dt`
mixin Heating {
  int degrees = 18;
  void warmer() => degrees++;
}
mixin Radio {
  String play(String song) => 'playing $song';
}

class Coach {}
class DiningCar extends Coach with Heating, Radio {}
class TicketOffice with Heating {}

void main() {
  final car = DiningCar()..warmer()..warmer();
  final office = TicketOffice()..warmer();
  print('\${car.degrees} \${office.degrees}');
  print(car.play('jazz'));
}`, start: ['Two cold places', 'A dining car and a ticket office. They are not related, but both need heating.'], steps: [
        { t: 'Clip it onto the car', p: '<code>with Heating</code>: the fields and methods are now part of the dining car.', line: [10], do: { heatA: { vis: 1, x: -2.0, y: 1.75, z: 0, s: 0.75, hop: 1.4 }, bot: { arm: [0, 1.8] } } },
        { t: 'And onto the office', p: 'The mixin is not used up. It does not ask who your parent is.', line: [11], do: { heatB: { vis: 1, x: 3.6, y: 1.95, z: -0.2, s: 0.7, hop: 1.4 } } },
        { t: 'A second one for the car', p: 'As many as you like, separated by commas.', line: [10], do: { radioA: { vis: 1, x: -1.2, y: 1.78, z: 0, s: 1.3, hop: 1.4 } } },
        { t: 'Each has its own degrees', p: 'The field belongs to the object. The office does not get warmer when the car does.', line: [14, 15, 16], out: '20 19', do: { heatA: { idle: 'glow', tag: '20', tone: 'red' }, heatB: { idle: 'glow', tag: '19', tone: 'persimmon' }, bot: { arm: [0, 0] } } },
        { t: 'Used like its own methods', p: 'From outside nobody sees that <code>play</code> came from a mixin.', line: [17], out: 'playing jazz', do: { radioA: { idle: 'shake' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] },
      { tab: 'on Coach', code: dt`
class Coach {
  final seats = 60;
}

mixin Reservations on Coach {
  int taken = 0;
  int get free => seats - taken;
}

class SeatCoach extends Coach with Reservations {}
class Bench with Reservations {}`, set: { heat: { tag: 'Reservations on Coach', tint: 'lake', tone: 'lake', idle: '' }, heatA: { tint: 'lake' }, heatB: { tint: 'lake' }, radio: { vis: 0 }, office: { vis: 0 }, roof: { vis: 0 }, bench: { vis: 1 }, car: { tag: 'SeatCoach', tint: 'teal', tone: 'teal' } }, start: ['Equipment with a condition', 'This one uses <code>seats</code>. So it only fits where there are seats: on a <code>Coach</code>.'], steps: [
        { t: 'It fits the coach', p: 'SeatCoach extends Coach. The clip finds what it needs.', line: [5, 10], do: { heatA: { vis: 1, x: -2.0, y: 1.75, z: 0, s: 0.75, hop: 1.4 }, bot: { arm: [0, 1.8] } } },
        { t: 'It does not fit the bench', p: 'A bench is no coach and has no <code>seats</code> field. The compiler refuses.', line: [11], do: { heatB: { vis: 1, x: 3.4, y: 1.7, z: 1.6, s: 0.7, hop: 1.2, idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "'Object' doesn't implement 'Coach' so it can't be used with 'Reservations'", '<code>on</code> is a condition. In return the mixin may use everything a Coach has.', 0, 'A mixin without a condition'] }
      ] }
    ]
  });

  /* 5.2 */
  KTLAB.custom('mixin-stacker', function (box) {
    var M = { Discount: ['~/ 2', function (n) { return Math.floor(n / 2); }, '#146b66'], Fee: ['+ 10', function (n) { return n + 10; }, '#8f6207'], Tax: ['* 2', function (n) { return n * 2; }, '#5c3559'] };
    var stack = ['Discount', 'Fee'], pre = el('pre', { class: 'kl-code' }), layers = el('div', { style: 'display:grid;gap:6px' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), row = el('div', { class: 'kl-row' });
    var goals = KTLAB.goals(['Get 60', 'Get 55, with the same two mixins', 'Get 420', 'Get exactly 100']);
    Object.keys(M).forEach(function (k) { row.appendChild(KTLAB.btn('+ ' + k, function () { if (stack.indexOf(k) < 0) { stack.push(k); run(); } })); });
    function run() {
      [].forEach.call(row.children, function (b, i) { b.disabled = stack.indexOf(Object.keys(M)[i]) >= 0; });
      pre.innerHTML = window.highlightCode('class Ticket { int price() => 100; }\n' + Object.keys(M).map(function (k) { return 'mixin ' + k + ' on Ticket {\n  int price() => super.price() ' + M[k][0] + ';\n}'; }).join('\n') + '\n\nclass T extends Ticket' + (stack.length ? '\n    with ' + stack.join(', ') : '') + ' {}', 'dart');
      layers.innerHTML = ''; var n = 100, at = [100];
      stack.forEach(function (k) { n = M[k][1](n); at.push(n); });
      function layer(name, text, val, c, i) {
        var kids = [el('b', { text: name }), el('span', { text: text, style: 'flex:1 1 120px' }), el('b', { text: String(val) })];
        if (i !== undefined) { kids.push(KTLAB.btn('↑', function () { if (i < stack.length - 1) { var x = stack[i]; stack[i] = stack[i + 1]; stack[i + 1] = x; run(); } })); kids.push(KTLAB.btn('✕', function () { stack.splice(i, 1); run(); })); }
        return el('div', { class: 'kl-card', style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;border-left:6px solid ' + c }, kids);
      }
      for (var i = stack.length - 1; i >= 0; i--) layers.appendChild(layer(stack[i], 'asks the layer below, then ' + M[stack[i]][0], at[i + 1], M[stack[i]][2], i));
      layers.appendChild(layer('Ticket', 'the bottom: asks nobody', 100, '#5a3b25'));
      out.textContent = 'T().price() → ' + n;
      note.innerHTML = '<p>The call comes in at the top and goes down, layer by layer. On the way back up, each layer changes the number.' + (stack.length > 1 ? ' The last mixin, <code>' + stack[stack.length - 1] + '</code>, is asked first and finishes last.' : '') + '</p>';
      if (n === 60 && stack.length === 2) goals.done(0); if (n === 55 && stack.length === 2) goals.done(1); if (n === 420) goals.done(2); if (n === 100) goals.done(3);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, goals]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [row, layers, out, note])]));
    run();
  });

  KTINFO.sheet('modifier-table', {
    title: 'Class modifiers', c: 'mustard', sub: 'What may code in another file do with your class?',
    blocks: [
      { table: [['`class`', '✓', '✓', '✓', 'open to everybody'], ['`abstract class`', '✕', '✓', '✓', 'a half-finished parent'], ['`interface class`', '✓', '✕', '✓', 'a promise to imitate'], ['`base class`', '✓', '✓', '✕', 'your code always runs'], ['`final class`', '✓', '✕', '✕', 'only to be used'], ['`sealed class`', '✕', '✕', '✕', 'a closed family, good for `switch`']], head: ['You write', 'create', 'extend', 'implement', 'In short'], title: 'From another file', c: 'mustard' },
      { title: 'Combinations people really use', cards: [
        { op: 'abstract interface', c: 'plum', title: 'A pure promise', text: 'Nobody creates it, nobody inherits code from it.', code: 'abstract interface class Payment {\n  bool pay(int cents);\n}' },
        { op: 'abstract base', c: 'teal', title: 'A protected parent', text: 'Others complete it, but your code in it always runs.', code: 'abstract base class Plugin {\n  void start();\n}' },
        { op: 'mixin class', c: 'moss', title: 'Both at once', text: 'After `extends` and after `with`.', code: 'mixin class Counter {\n  int count = 0;\n}' }
      ] },
      { cols: [
        { path: [['A closed set of kinds?', '`sealed`', 'you will use this often', 'plum'], ['Only a promise?', '`abstract interface`', 'for tests and exchange', 'lake'], ['A package others use?', '`final` first', 'open it when somebody asks', 'mustard'], ['Your own app?', 'nothing', 'a plain class is fine', 'teal']], title: 'Do I need one?' },
        { strip: [['Inside your own file', 'none of these limits apply'], ['Children of `base` and `final`', 'must be `base`, `final` or `sealed` too'], ['Opening later', 'breaks nothing'], ['Closing later', 'breaks other people\'s code']], title: 'Good to know', c: 'lake' }
      ] },
      { note: 'Modifiers are promises you do not make, so you never have to break them.' }
    ]
  });

  /* 5.4 */
  KTLAB.custom('signal-switchboard', function (box) {
    var ALL = [['stop', 0, 'red', '#a83422'], ['slow', 40, 'yellow', '#b7861a'], ['go', 160, 'green', '#5f9a3c'], ['reverse', 20, 'white', '#cbb78f']], count = 3, at = 0, catchAll = false;
    var pre = el('pre', { class: 'kl-code' }), sw = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), lamps = el('div', { class: 'kl-row', style: 'justify-content:center' }), note = el('div', { class: 'kl-card' }), info = KTLAB.vars({});
    var infoBox = el('div'); infoBox.appendChild(info);
    var goals = KTLAB.goals(['Go once around with <code>next</code>', 'Add <code>reverse</code> and see who complains', 'Silence the compiler with <code>_</code>, and find out what that costs']);
    var seen = 0;
    var more = KTLAB.btn('Add reverse to the enum', function () { count = count === 3 ? 4 : 3; if (at >= count) at = 0; run(); }), wild = KTLAB.btn('', function () { catchAll = !catchAll; run(); }), next = KTLAB.btn('signal = signal.next', function () { at = (at + 1) % count; seen++; if (seen >= 3) goals.done(0); run(); }, 'run');
    function run() {
      var list = ALL.slice(0, count), s = list[at], missing = count === 4 && !catchAll;
      pre.innerHTML = window.highlightCode('enum Signal {\n' + list.map(function (x, i) { return '  ' + x[0] + '(' + x[1] + ", '" + x[2] + "')" + (i === list.length - 1 ? ';' : ','); }).join('\n') + '\n\n  final int speed;\n  final String colour;\n  const Signal(this.speed, this.colour);\n  Signal get next =>\n      values[(index + 1) % values.length];\n}', 'dart');
      sw.innerHTML = window.highlightCode("String advice(Signal s) => switch (s) {\n  .stop => 'wait',\n  .slow => 'careful',\n  .go => 'drive',\n" + (catchAll ? "  _ => 'drive',\n" : '') + '};', 'dart');
      lamps.innerHTML = '';
      list.forEach(function (x, i) { lamps.appendChild(el('span', { title: x[0], style: 'width:44px;height:44px;border-radius:50%;border:4px solid #4a3d34;background:' + (i === at ? x[3] : '#6b5d50') + ';box-shadow:' + (i === at ? '0 0 18px ' + x[3] : 'none') })); });
      infoBox.innerHTML = ''; infoBox.appendChild(KTLAB.vars({ name: s[0], index: String(at), speed: String(s[1]), colour: s[2] }));
      out.classList.toggle('bad', missing);
      out.textContent = missing ? "Error: The type 'Signal' is not exhaustively matched by the switch cases since it doesn't match 'Signal.reverse'." : 'advice(.' + s[0] + ') → ' + (['wait', 'careful', 'drive', 'drive'][at]);
      note.innerHTML = '<p>' + (missing ? 'The new value is one line. The compiler now leads you to every <code>switch</code> that has not thought about it.' : catchAll && count === 4 ? '<b>It compiles, and it is wrong.</b> Somebody drives forward while the signal says reverse. <code>_</code> has swallowed the question.' : catchAll ? 'With <code>_</code> the switch is complete for ever, also for values that do not exist yet.' : 'All three values are covered, so there is nothing to complain about.') + '</p>';
      more.textContent = count === 3 ? 'Add reverse to the enum' : 'Take reverse out again'; wild.textContent = catchAll ? 'Remove the _ case' : 'Add a _ case';
      if (count === 4 && missing) goals.done(1); if (count === 4 && catchAll) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-row' }, [next, more, wild]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [pre, lamps]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [infoBox, sw, out, note, goals])]));
    run();
  });

  /* 5.5 */
  KTLAB.custom('shorten-it', function (box) {
    var L = [
      ['Signal s = Signal.go;', 'Signal s = .go;', 1, 'The type stands on the left.'], ['var s = Signal.go;', '', 0, '<code>var</code> takes its type from the right side. Without the name, nobody knows it.'],
      ['if (s == Signal.stop) wait();', 'if (s == .stop) wait();', 1, 'The right side of <code>==</code> looks at the type on the left.'], ['paint(Colour.red);', 'paint(.red);', 1, 'The parameter says that a <code>Colour</code> is wanted.'],
      ['print(Signal.go);', '', 0, '<code>print</code> takes anything, so the type is not known.'], ['Duration d = Duration(minutes: 5);', 'Duration d = .new(minutes: 5);', 1, 'The unnamed constructor is called <code>.new</code>.'],
      ['List<Signal> plan = [Signal.go, Signal.stop];', 'List<Signal> plan = [.go, .stop];', 1, 'The list type is passed on to the elements.'], ['final plan = [Signal.go, Signal.stop];', '', 0, 'Here the elements decide about the type of the list, not the other way round.'],
      ['int n = int.parse(text);', 'int n = .parse(text);', 1, 'Static methods work too.'], ['Coach c = SleepingCoach(2);', '', 0, 'The dot looks in <code>Coach</code>, not in its children. <code>.new(2)</code> would build a plain Coach.']
    ], state = {}, saved = 0, score = el('div', { class: 'kl-card' }), list = el('div', { style: 'display:grid;gap:10px' });
    function run() {
      list.innerHTML = '';
      L.forEach(function (x, i) {
        var pre = el('pre', { class: 'kl-code', style: 'margin:0' }), row = el('div', { class: 'kl-row' }), note = el('p', { style: 'margin:0' });
        pre.innerHTML = window.highlightCode(state[i] && x[2] ? x[1] : x[0], 'dart');
        if (state[i]) note.innerHTML = '<b>' + (state[i] === 'ok' ? 'Right. ' : 'Not quite. ') + '</b>' + x[3];
        else { row.appendChild(KTLAB.btn('Can be shortened', function () { tap(i, 1); }, 'run')); row.appendChild(KTLAB.btn('Must stay', function () { tap(i, 0); })); }
        list.appendChild(el('div', { class: 'kl-card', style: 'display:grid;gap:8px' }, [pre, state[i] ? note : row]));
      });
      var n = Object.keys(state).length, ok = Object.keys(state).filter(function (k) { return state[k] === 'ok'; }).length;
      score.innerHTML = '<p><b>' + ok + ' of ' + n + ' right, ' + saved + ' characters saved.</b> ' + (n === L.length ? 'The rule behind all ten: the type must already be known before the compiler reaches the dot.' : 'Ask yourself: does something else already say which type is wanted here?') + '</p>';
    }
    function tap(i, v) { state[i] = v === L[i][2] ? 'ok' : 'no'; if (L[i][2]) saved += L[i][0].length - L[i][1].length; run(); }
    box.appendChild(score); box.appendChild(list); run();
  });

  /* 5.6 */
  KT3D.lab('tool-belt-3d', {
    set: 'hall', view: { dist: 11.5, y: 1.25, z: 0.5, pitch: 0.28 },
    actors: {
      plinth: ['plinth', { x: 0, z: 0, s: 1.1 }], str: ['t_book', { x: 0, y: 0.75, z: 0, s: 1.3, tint: 'teal', tag: 'String', tone: 'teal', info: ["Somebody else's class", 'String belongs to Dart. You cannot open it and add something.'] }],
      own1: ['hammer', { x: -3.4, z: -0.4, s: 1.1, tag: 'toUpperCase()', tone: 'dark', info: ['The tools it came with', 'They are part of the class.'] }], own2: ['wrench', { x: -2.5, z: -0.9, s: 1.1, tag: 'trim()', tone: 'dark' }],
      belt: ['tray', { x: 2.9, y: 0, z: 0.4, s: 1.1, tag: 'extension Announcements', tone: 'mustard', info: ['The extension', 'A tool belt that hangs beside the class, not inside it.'] }],
      t1: ['screwdriver', { x: 2.6, y: 0.12, z: 0.3, s: 0.9 }], t2: ['key', { x: 3.3, y: 0.12, z: 0.3, s: 0.8 }],
      say: ['t_card', { x: 0, y: 2.1, z: 0.3, s: 1.2, tint: 'persimmon', vis: 0 }], dyn: ['crate', { x: 0, y: 0.75, z: 0, s: 0.75, vis: 0, tag: 'dynamic', tone: 'grey' }],
      bot: ['bot', { x: -4.6, z: 1.4, s: 0.85, ry: 0.4, info: ['The compiler', 'It looks at the type and knows which belt fits.'] }]
    },
    scenes: [
      { tab: 'A new tool', code: dt`
extension Announcements on String {
  String shout() => '\${toUpperCase()}!';
}

void main() {
  print('mind the gap'.trim());
  print('mind the gap'.shout());
}`, start: ['A closed class', '<code>String</code> has its own tools. <code>shout</code> is not among them.'], steps: [
        { t: 'One of its own tools', p: '<code>trim</code> is part of the class.', line: [6], out: 'mind the gap', do: { own2: { x: -0.9, y: 0.9, z: 0.3, hop: 0.8 }, bot: { look: 0.3 } } },
        { t: 'shout? The compiler looks around', p: 'The class has no such method. So the compiler looks for an extension on <code>String</code>, and finds one.', line: [1, 7], do: { own2: { x: -2.5, y: 0, z: -0.9, hop: 0.8 }, belt: { idle: 'nod' }, bot: { x: 1.6, z: -0.9, arm: [0, 1.5] } } },
        { t: 'It feels like a method', p: 'Inside the extension, <code>this</code> is the text. The result is a new string.', line: [2], out: 'MIND THE GAP!', do: { belt: { idle: '' }, t1: { x: 0.8, y: 0.9, z: 0.3, hop: 1 }, say: { vis: 1, tag: 'MIND THE GAP!', tone: 'persimmon' } } },
        { t: 'The class has not changed', p: 'The tool goes back to its belt. <code>String</code> is what it was, and files that do not import the extension never see it.', do: { t1: { x: 2.6, y: 0.12, z: 0.3, hop: 1 }, say: { vis: 0 }, bot: { arm: [0, 0] } } }
      ] },
      { tab: 'With dynamic', code: dt`
extension Announcements on String {
  String shout() => '\${toUpperCase()}!';
}

void main() {
  dynamic text = 'mind the gap';
  print(text.trim());
  print(text.shout());
}`, loose: true, set: { str: { vis: 0 }, dyn: { vis: 1 } }, start: ['A box without a label', '<code>dynamic</code> means: do not check, find out later.'], steps: [
        { t: 'Its own tool still works', p: 'While running, Dart opens the box, finds a string, and a string can <code>trim</code>.', line: [7], out: 'mind the gap', do: { own2: { x: -0.9, y: 0.9, z: 0.3, hop: 0.8 } } },
        { t: 'The belt is out of reach', p: 'Extensions are chosen by the compiler, and the compiler only saw a box. While running, nobody knows about the belt.', line: [8], do: { own2: { x: -2.5, y: 0, z: -0.9 }, dyn: { idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' } }, pop: ['red', "NoSuchMethodError: 'shout'", 'Give the variable its real type, and the extension is back.', 0, 'With a real type'] }
      ] }
    ]
  });

  KTINFO.sheet('wrapper-cost', {
    title: 'Three ways to wrap a number', c: 'teal', sub: 'A platform number is an `int`, but not every `int` is a platform. What does it cost to say so?',
    blocks: [
      { cards: [
        { op: 'int', c: 'mustard', title: 'Nothing at all', text: 'Fast, but a price fits where a platform is wanted.', code: 'void goTo(int platform)', res: '`goTo(priceInCents)` compiles', bad: true },
        { op: 'extension type', c: 'teal', title: 'A label while compiling', text: 'The mix-up is an error. When the program runs, only the `int` is left.', code: 'extension type Platform(int n) {}', res: 'safe, and it costs nothing' },
        { op: 'class', c: 'plum', title: 'A real object', text: 'Safe at run time too. `is` works, and each one is an object of its own.', code: 'class Platform(final int n);', res: 'safest, costs memory' }
      ] },
      { table: [['Mix-ups are found while compiling', '✕', '✓', '✓'], ['`is` tells it apart at run time', '✕', '✕', '✓'], ['Extra object for each value', '✓ none', '✓ none', '✕ one each'], ['Own methods', 'only by extension', '✓', '✓'], ['Several fields', '✕', '✕', '✓']], head: ['', '`int`', '`extension type`', '`class`'], title: 'Side by side', c: 'teal' },
      { cols: [
        { code: 'extension type Cents(int value)\n    implements Comparable<num> {\n  Cents.euros(int e) : this(e * 100);\n  Cents operator +(Cents o) =>\n      Cents(value + o.value);\n}', title: 'What can be inside', marks: [[1, 'The value underneath: its name and its type.'], [2, 'Which types it may also count as.'], [3, 'More constructors.'], [4, 'Methods, getters and operators. No fields.']] },
        { list: [['`extension`', 'more tools for a type you have'], ['`extension type`', 'a new type around a value'], ['`typedef`', 'a second name for the same type, no protection']], title: 'Do not mix these up', c: 'lake' }
      ] },
      { note: 'Use an extension type where a wrong number would be expensive and an extra object would be too.' }
    ]
  });
})();
