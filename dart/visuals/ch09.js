/* Chapter 9: Generics */
(function () {
  'use strict';
  KTLAB.slots('type-slots', {
    code: 'class Box<T>(var T content);\n\nvoid main() {\n  final box = Box<{{t}}>({{v}});\n  {{then}}\n}',
    slots: { t: ['int', 'String', 'Object', 'dynamic'], v: ['12', "'Ada'"], then: ['print(box.content);', 'print(box.content + 1);', 'print(box.content.length);', "box.content = 'new';"] },
    check: function (v) {
      var text = v.v !== '12', t = v.t, err = function (m, n) { return { bad: true, out: m, note: n }; };
      if (t === 'int' && text) return err("Error: The argument type 'String' can't be assigned to the parameter type 'int'.", 'You promised a box for numbers. A text does not go in.');
      if (t === 'String' && !text) return err("Error: The argument type 'int' can't be assigned to the parameter type 'String'.", 'You promised a box for texts.');
      if (v.then === 'print(box.content);') return { out: text ? 'Ada' : '12', note: 'Printing works for every type.' };
      if (v.then === 'print(box.content + 1);') {
        if (t === 'int') return { out: '13', note: 'The compiler knows that an <code>int</code> comes out, so <code>+</code> is fine.' };
        if (t === 'String') return err("Error: A value of type 'int' can't be assigned to a variable of type 'String'.", 'Texts do have <code>+</code>, but only for other texts.');
        if (t === 'Object') return err("Error: The operator '+' isn't defined for the type 'Object'.", 'The box has forgotten what is inside. This is the price of <code>Object</code>.');
        return text ? err("Unhandled exception: type 'int' is not a subtype of type 'String'", 'With <code>dynamic</code> nobody warned you. The program starts, and then it stops.') : { out: '13', note: 'It works, but by luck. Nobody has checked it.' };
      }
      if (v.then === 'print(box.content.length);') {
        if (t === 'String') return { out: '3', note: 'Texts have a length, and the compiler knows that it is a text.' };
        if (t !== 'dynamic') return err("Error: The getter 'length' isn't defined for the type '" + t + "'.", t === 'int' ? 'Numbers have no length.' : 'Even if a text is inside: the box only knows <code>Object</code>.');
        return text ? { out: '3', note: 'It works, but by luck. Try the number.' } : err("Unhandled exception: NoSuchMethodError: 'length'", 'The mistake is found while running, perhaps at the customer.');
      }
      if (t === 'int') return err("Error: A value of type 'String' can't be assigned to a variable of type 'int'.", 'The promise also counts later on.');
      return { out: '', note: t === 'String' ? 'Text for text. That fits.' : 'This box takes everything. Whoever reads it must be prepared for everything.' };
    },
    goals: [['Calculate with the content, checked by the compiler', function (v, r) { return !r.bad && v.t === 'int' && /\+ 1/.test(v.then); }], ['Make <code>Object</code> forget the type', function (v, r) { return r.bad && v.t === 'Object'; }], ['Let <code>dynamic</code> crash while running', function (v, r) { return r.bad && v.t === 'dynamic'; }]]
  });

  KTINFO.sheet('bounds-sheet', {
    title: 'How much may T be?', c: 'moss', sub: 'The more you ask of T, the more you may do with it, and the fewer types fit.',
    blocks: [
      { table: [['`<T>`', 'everything, also `int?`', 'print, compare'], ['`<T extends Object>`', 'everything but null', 'also `hashCode` without `?.`'], ['`<T extends num>`', '`int`, `double`, `num`', '`+`, `>`, `round()`'], ['`<T extends Comparable<T>>`', '`String`, `Duration`, your own', '`compareTo`'], ['`<T extends Named>`', 'whatever implements `Named`', '`name`']], head: ['You write', 'Fits', 'What you may do'], title: 'From loose to strict', c: 'moss' },
      { pair: [{ title: 'With num as the result', text: 'It works, but the caller gets less back than they put in.', rows: [['num largest(List<num> l) => …;'], ['int n = largest([3, 9]);', 'does not compile', true]] }, { title: 'With T extends num', text: 'The same checks inside, and the exact type outside.', rows: [['T largest<T extends num>(List<T> l) => …;'], ['int n = largest([3, 9]);', 'an `int` comes back']] }] },
      { cols: [
        { code: 'class Register<T extends Named> {\n  final _all = <String, T>{};\n\n  void add(T item) =>\n      _all[item.name] = item;\n\n  T? find(String n) => _all[n];\n}', title: 'A bound at work', c: 'plum', marks: [[1, 'Only types with a `name`.'], [2, '`T` can be used in other types.'], [5, 'Allowed because of the bound.'], [7, 'And out comes a `T`, not just a `Named`.']] },
        { path: [['Only store it and pass it on?', 'no bound', '', 'teal'], ['Do I calculate or compare?', '`num`, `Comparable<T>`', '', 'mustard'], ['Do I need my own members?', 'your interface', '', 'plum'], ['Must it not be null?', '`Object`', '', 'persimmon']], title: 'Which bound?' }
      ] },
      { note: 'The weakest bound that is enough is the best one.' }
    ]
  });

  /* 9.3 */
  KT3D.lab('wrong-cargo-3d', {
    set: 'yard', view: { dist: 13, y: 1.3, z: 0.6, pitch: 0.28 },
    actors: {
      t1: ['track', { x: -3.0, z: 0 }], t2: ['track', { x: -1.0, z: 0 }], t3: ['track', { x: 1.0, z: 0 }], t4: ['track', { x: 3.0, z: 0 }],
      w: ['t_hopper', { x: 0, z: 0, s: 1.15, tint: 'teal', tag: 'seats: List<int>', tone: 'teal', info: ['A wagon for whole numbers', 'It knows this itself, no matter what anyone calls it.'] }],
      a: ['t_cube', { x: -3.4, z: 2.2, s: 0.7, tint: 'mustard', tag: '12', tone: 'mustard' }], b: ['t_ball', { x: -2.0, z: 2.4, s: 0.7, tint: 'persimmon', tag: '2.5', tone: 'persimmon' }],
      nw: ['t_hopper', { x: 3.0, z: 0, s: 1.15, tint: 'plum', vis: 0, tag: '<num>[...seats]', tone: 'plum' }],
      sign: ['signpost', { x: 2.0, z: -0.9, s: 1.1, vis: 0, tag: 'numbers: List<num>', tone: 'plum' }], crane: ['crane', { x: 4.8, z: -0.4, s: 0.9 }], bot: ['bot', { x: -4.6, z: 1.2, s: 0.85, ry: 0.4 }]
    },
    scenes: [
      { tab: 'Through another name', code: dt`
void main() {
  final List<int> seats = [];
  seats.add(12);
  final List<num> numbers = seats;
  print(numbers.first);
  numbers.add(2.5);
}`, loose: true, start: ['A wagon for whole numbers', 'Cubes stand for <code>int</code>, the ball for a <code>double</code>.'], steps: [
        { t: 'A whole number', p: 'Fits. The compiler has checked it.', line: [3], do: { a: { x: -0.4, y: 1.15, z: 0, s: 0.5, hop: 1.4 }, bot: { arm: [0, 1.4] } } },
        { t: 'A more general name', p: 'Every <code>int</code> is a <code>num</code>, so a wagon of <code>int</code> also passes as a wagon of <code>num</code>. It is the same wagon.', line: [4], do: { sign: { vis: 1 }, bot: { arm: [0, 0] } } },
        { t: 'Reading is safe', p: 'Whatever comes out is a <code>num</code> for sure.', line: [5], out: '12', do: { a: { y: 2.0, hop: 0.4 }, bot: { eye: 'green' } } },
        { t: 'Writing is not', p: 'By its new name, the wagon should accept 2.5. The compiler agrees. The wagon does not.', line: [6], do: { a: { y: 1.15 }, b: { x: 0.4, y: 2.0, z: 0, hop: 1.2, idle: 'shake' }, bot: { arm: [2.4, 2.4], eye: 'red' }, w: { idle: 'shake' } }, pop: ['red', "type 'double' is not a subtype of type 'int'", 'Every write is checked while the program runs. If you want to add other numbers, you need a new list.', 1, 'Load a new wagon'] }
      ] },
      { tab: 'A new wagon', code: dt`
void main() {
  final List<int> seats = [12];
  final numbers = <num>[...seats];
  numbers.add(2.5);
  print(numbers);
  print(seats);
}`, set: { a: { x: -0.4, y: 1.15, z: 0, s: 0.5 } }, start: ['The same wagon', 'This time it keeps its cargo and its name.'], steps: [
        { t: 'Copy it', p: 'A second wagon, built for <code>num</code> from the start. The numbers are copied over.', line: [3], do: { nw: { vis: 1 }, bot: { arm: [0, 1.4] } } },
        { t: 'Now 2.5 fits', p: 'This wagon has room for both kinds.', line: [4, 5], out: '[12, 2.5]', do: { b: { x: 3.3, y: 1.2, z: 0, s: 0.5, hop: 1.4 } } },
        { t: 'And the old one', p: 'Has noticed nothing.', line: [6], out: '[12]', do: { w: { idle: 'nod' }, bot: { eye: 'green', arm: [2.2, 2.2] } } }
      ] }
    ]
  });

  /* 9.4 */
  KT3D.lab('label-survives-3d', {
    set: 'yard', view: { dist: 13, y: 1.3, z: 0.6, pitch: 0.28 },
    actors: {
      cr: ['crane', { x: -4.4, z: -0.6, s: 0.95, tag: 'the compiler', tone: 'dark' }],
      a: ['t_container', { x: -2.2, z: 0, s: 1.0, tint: 'teal', tag: 'List<String>', tone: 'teal', info: ['The label', 'It is part of the object, not only of the source code.'] }], b: ['t_container', { x: 1.0, z: 0, s: 1.0, tint: 'grey', tag: 'List<dynamic>', tone: 'grey', info: ['Loaded with texts', 'But the label does not say so.'] }],
      c: ['t_container', { x: 4.0, z: 0, s: 1.0, tint: 'teal', vis: 0, tag: 'List<String>', tone: 'teal' }],
      g: ['guard', { x: -0.6, z: 2.0, s: 0.95, ry: 0.2, tag: 'is List<String>?', tone: 'plum', info: ['While the program runs', 'The guard reads the label. The container stays shut.'] }], flag: ['t_flag', { x: -2.2, y: 1.15, z: 0, s: 0.9, tint: 'moss', vis: 0 }], no: ['t_flag', { x: 1.0, y: 1.15, z: 0, s: 0.9, tint: 'red', vis: 0 }]
    },
    scenes: [
      { tab: 'Ask the label', code: dt`
void main() {
  final Object a = <String>['tea', 'cake'];
  final Object b = <dynamic>['tea', 'cake'];
  print(a is List<String>);
  print(b is List<String>);
  final c = List<String>.from(b as List);
  print(c is List<String>);
}`, start: ['Two containers', 'The same cargo in both: tea and cake. Only the labels differ.'], steps: [
        { t: 'The program runs', p: 'In many languages the labels would now fall off. In Dart they stay on.', line: [2, 3], do: { a: { idle: 'nod' }, b: { idle: 'nod' }, cr: { vis: 0 } } },
        { t: 'The first one', p: 'The guard reads the label. That is enough.', line: [4], out: 'true', do: { a: { idle: '' }, b: { idle: '' }, g: { x: -0.8, z: 1.6 }, flag: { vis: 1, tag: 'true', tone: 'moss' } } },
        { t: 'The second one', p: 'Only texts inside. But the label says <code>dynamic</code>, and the label counts.', line: [5], out: 'false', do: { g: { x: -0.4, z: 1.6 }, no: { vis: 1, tag: 'false', tone: 'red' } } },
        { t: 'Repack it', p: '<code>List&lt;String&gt;.from</code> looks at each piece and puts it into a new container with the right label.', line: [6, 7], out: 'true', do: { c: { vis: 1, hop: 0.5 }, g: { x: 2.6, z: 1.7, arm: [2.2, 0] } } }
      ] },
      { tab: 'Just claim it', code: dt`
void main() {
  final List<dynamic> json = ['tea', 'cake'];
  final names = json as List<String>;
  print(names);
}`, loose: true, set: { a: { vis: 0 }, cr: { vis: 0 } }, start: ['Data from outside', 'JSON always arrives as <code>List&lt;dynamic&gt;</code>.'], steps: [
        { t: 'as does not repack', p: 'It only insists: this is a <code>List&lt;String&gt;</code>. The guard reads the label.', line: [3], do: { g: { x: 2.7, z: 1.4, arm: [2.4, 2.4] }, b: { idle: 'shake' }, no: { vis: 1 } }, pop: ['red', "type 'List<dynamic>' is not a subtype of type 'List<String>'", 'Make a new list with List.from, or look through a window with cast.', 0, 'Repack it'] }
      ] }
    ]
  });

  KTINFO.sheet('type-tree', {
    title: 'The family of all types', c: 'plum', sub: 'Whoever stands higher accepts more and can do less.',
    blocks: [
      { tree: ['`Object?`', 'takes everything', [['`Null`', 'only the value `null`', [], 'grey'], ['`Object`', 'everything but null', [['`num`', '', [['`int`', '', []], ['`double`', '', []]]], ['`String`, `bool`, …', '', []], ['`Function`', 'all functions', []], ['`Record`', 'all records', []], ['your classes', 'without `extends`, `Object` is the parent', []]]]]], title: 'From top to bottom', c: 'plum' },
      { note: 'Below all of them stands `Never`: no value has this type, so it fits everywhere.' },
      { title: 'Four special ones', cards: [
        { op: 'Object?', c: 'teal', title: 'Could be anything', text: 'You must check before you use it.', code: 'if (x is String) x.length', res: 'mistakes: while compiling' },
        { op: 'dynamic', c: 'persimmon', title: 'Do not check', text: 'Every call compiles.', code: 'x.anything()', res: 'mistakes: while running', bad: true },
        { op: 'void', c: 'mustard', title: 'Do not look', text: 'A result that nobody may use.', code: 'void ring() => print(1);', res: '`final x = ring();` is refused' },
        { op: 'Never', c: 'plum', title: 'Does not come back', text: 'Throws, or runs for ever.', code: 'Never fail() => throw …;', res: 'code behind it is dead' }
      ] },
      { cols: [
        { table: [['`String?`', '`String` or `Null`'], ['`FutureOr<int>`', '`int` or `Future<int>`']], head: ['Type', 'Made of'], title: 'Two in one', c: 'lake' },
        { strip: [['Any JSON', '`Object?`, then a pattern'], ['Callback without a result', '`void Function()`'], ['A helper that always throws', '`Never`'], ['Just to get it to compile', 'not `dynamic`, please']], title: 'When to use which' }
      ] }
    ]
  });
})();
