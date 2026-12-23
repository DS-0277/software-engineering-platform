/* Chapter 8: Generics and the Type System */
(function () {
  'use strict';
  KTLAB.slots('type-machine', {
    code: 'class Box<T>(var item: T)\n\nval box = Box<{{t}}>({{v}})\nval x = box.item{{use}}\nprintln(x)',
    slots: { t: ['String', 'Int', 'Any'], v: ['"tea"', '42'], use: ['', '.length', ' + 1'] },
    labels: { t: 'The type for T', v: 'What goes in', use: 'What you do with it' },
    check: function (s) {
      var isText = s.v === '"tea"';
      if (s.t === 'String' && !isText) return { bad: true, out: "Argument type mismatch: actual type is 'Int', but 'String' was expected.", note: 'With <code>T = String</code> the constructor is <code>Box(var item: String)</code>. A number does not fit.' };
      if (s.t === 'Int' && isText) return { bad: true, out: "Argument type mismatch: actual type is 'String', but 'Int' was expected.", note: 'With <code>T = Int</code> the constructor is <code>Box(var item: Int)</code>. Text does not fit.' };
      if (s.use === '.length' && s.t !== 'String') return { bad: true, out: "Unresolved reference 'length'.", note: s.t === 'Any' ? 'There is a text in the box, but the box only knows <code>Any</code>. That is what you lose without a precise T.' : 'An Int has no length, and the compiler knows that an Int comes out.' };
      if (s.use === ' + 1' && s.t === 'Any') return { bad: true, out: "Unresolved reference 'plus' for operator '+' on receiver of type 'Any'.", note: 'An <code>Any</code> cannot be added to. The box has forgotten what it holds.' };
      var out = s.use === '' ? (isText ? 'tea' : '42') : s.use === '.length' ? '3' : isText ? 'tea1' : '43';
      return { out: out, note: s.t === 'Any' ? '<code>Any</code> accepts everything, but gives back something you know nothing about.' : 'T is <code>' + s.t + '</code> everywhere: what goes in, and what comes out.' };
    },
    goals: [['Print <code>43</code>', function (s, r) { return r.out === '43'; }], ['Print <code>3</code>', function (s, r) { return r.out === '3'; }], ['Put text into a box that then forgets it', function (s, r) { return s.t === 'Any' && s.v === '"tea"' && s.use === '.length'; }]]
  });

  KT3D.lab('trays-3d', {
    set: 'garden', view: { dist: 11.5, y: 1.25, z: 0.4, pitch: 0.24 },
    actors: {
      box: ['crate', { x: -2.6, z: 1.0, s: 1.15, tag: 'Box<Apple>', tone: 'teal', info: ['Box<T>', 'Gives and takes, so it is invariant.'] }],
      apple: ['t_ball', { x: -2.6, y: 0.75, z: 1.0, s: 0.75, tint: 'red' }],
      sign: ['signpost', { x: 3.6, z: -0.6, s: 1.0, tag: 'wanted: Box<Fruit>', tone: 'persimmon' }],
      ann: ['ann', { x: 4.2, z: 1.1, ry: -0.6, s: 0.95, tag: 'uses it', tone: 'dark', info: ['The user', 'Believes what the type says.'] }],
      banana: ['t_card', { x: 3.4, y: 0.95, z: 1.7, s: 0.8, sx: 0.55, tint: 'mustard', tag: 'Banana', tone: 'mustard', vis: 0 }],
      tree: ['tree', { x: -2.8, z: 0.2, s: 0.95, vis: 0, info: ['Source<out T>', 'Only gives. T is a result.'] }],
      a2: ['t_ball', { x: -2.4, y: 1.7, z: 0.95, s: 0.6, tint: 'red', vis: 0 }],
      machine: ['press', { x: -0.4, z: 0.6, s: 1.1, vis: 0, info: ['Juicer<in T>', 'Only takes. T is a parameter.'] }]
    },
    scenes: [
      { tab: 'Box<T>', code: kt`
class Box<T>(var item: T)

val apples = Box(Apple())
val fruit: Box<Fruit> = apples
fruit.item = Banana()`, start: ['A box of apples', 'Every apple is a fruit. So is this a box of fruit?'], steps: [
        { t: 'Hand it over', p: 'Suppose the compiler allowed it. Somebody gets the box as a <code>Box&lt;Fruit&gt;</code>.', line: [4], do: { box: { x: 1.8, tag: 'Box<Fruit>?', tone: 'persimmon' }, apple: { x: 1.8 } } },
        { t: 'They put a banana in', p: 'A banana is a fruit, so that would be fine for them.', line: [5], do: { banana: { vis: 1, x: 1.9, y: 1.15, hop: 0.8 }, apple: { vis: 0 } } },
        { t: 'And the owner?', p: 'Still believes in a <code>Box&lt;Apple&gt;</code>, and takes a banana out. That is why it is not allowed.', line: [4], do: { box: { x: -2.6, tag: 'Box<Apple>', tone: 'red', idle: 'shake' }, banana: { x: -2.6, y: 1.0, z: 1.1 } }, pop: ['red', 'Compile error', "Initializer type mismatch: expected 'Box<Fruit>', actual 'Box<Apple>'.", 1, 'Make it safe with out'] }
      ] },
      { tab: 'out', code: kt`
interface Source<out T> {
    fun next(): T
}
fun eat(source: Source<Fruit>) = source.next()

eat(AppleTree())   // a Source<Apple>`, set: { box: { vis: 0 }, apple: { vis: 0 }, tree: { vis: 1, tag: 'Source<Apple>', tone: 'teal' }, a2: { vis: 1 }, sign: { tag: 'wanted: Source<Fruit>' } }, start: ['Only out', 'An apple tree gives apples. Nobody puts anything in.'], steps: [
        { t: 'It fits', p: 'Whoever wants fruit is happy with a tree that gives apples.', line: [6, 4], do: { tree: { tag: 'Source<Fruit>', tone: 'persimmon', idle: 'glow' } } },
        { t: 'Something comes out', p: 'It is an apple, and that is surely a fruit. Nothing can go wrong.', line: [2], do: { tree: { idle: '' }, a2: { x: 3.5, y: 1.0, z: 1.6, hop: 1.2 }, ann: { idle: 'bob' } } },
        { t: 'The price', p: 'With <code>out T</code>, no function may take a T as a parameter. The compiler checks your promise.', line: [1], do: { ann: { idle: '' } } }
      ] },
      { tab: 'in', code: kt`
interface Juicer<in T> {
    fun press(item: T)
}
fun appleBar(juicer: Juicer<Apple>) = juicer.press(Apple())

appleBar(AnyFruit())   // a Juicer<Fruit>`, set: { box: { vis: 0 }, apple: { vis: 0 }, machine: { vis: 1, tag: 'Juicer<Fruit>', tone: 'persimmon' }, sign: { tag: 'wanted: Juicer<Apple>', tone: 'teal' }, a2: { vis: 1, x: 3.6, y: 1.0, z: 1.6 } }, start: ['Only in', 'A juicer for any fruit. The apple bar needs a juicer for apples.'], steps: [
        { t: 'It fits, the other way round', p: 'A machine that handles all fruit surely handles apples.', line: [6, 4], do: { machine: { tag: 'Juicer<Apple>', tone: 'teal', idle: 'glow' } } },
        { t: 'Something goes in', p: 'An apple, and the juicer is ready for more than that.', line: [2], do: { machine: { idle: 'shake' }, a2: { x: -0.4, y: 1.0, z: 0.8, hop: 1.0 } } },
        { t: 'Remember', p: '<b>out</b>: gives, and the arrow keeps its direction. <b>in</b>: takes, and the arrow turns around.', line: [1], do: { machine: { idle: '' } } }
      ] }
    ]
  });

  KTINFO.sheet('projection-sheet', {
    title: 'What may I do with this list?', c: 'mustard', sub: 'The same MutableList, promised in four ways.',
    blocks: [
      { cards: [
        { op: 'MutableList<Number>', c: 'teal', title: 'Exactly this', text: 'Read and write. Only a list declared for Number fits.', res: 'Reads Number, takes Number' },
        { op: 'MutableList<out Number>', c: 'moss', title: 'I only read', text: 'A list of Int or Double fits as well.', code: 'numbers.sumOf { it.toDouble() }', res: 'Reads Number, takes nothing' },
        { op: 'MutableList<in Int>', c: 'persimmon', title: 'I only write', text: 'A list of Number or Any fits as well.', code: 'target.add(3)', res: 'Reads Any?, takes Int' },
        { op: 'MutableList<*>', c: 'plum', title: 'I do not care', text: 'Any list fits.', code: 'list.size', res: 'Reads Any?, takes nothing' }
      ] },
      { cols: [
        { table: [['`<Number>`', '✗', '✓', '✗'], ['`<out Number>`', '✓', '✓', '✗'], ['`<in Int>`', '✓', '✓', '✓'], ['`<*>`', '✓', '✓', '✓']], head: ['You pass a list of', 'Int', 'Number', 'Any'], title: 'Who fits?' },
        { path: [['Your class only gives T?', 'out at the class', 'interface Source<out T>', 'moss'], ['Your class only takes T?', 'in at the class', 'interface Juicer<in T>', 'persimmon'], ['It does both, you use one side?', 'at the parameter', 'MutableList<out T>', 'mustard'], ['The type does not matter?', 'the star', 'List<*>', 'plum']], title: 'Where do I write it?' }
      ] },
      { pair: [
        { title: 'List<*>', c: 'plum', text: 'One certain type, and nobody told you which.', rows: [['list.add(1)', 'no', true], ['list[0]', 'Any?']] },
        { title: 'MutableList<Any?>', c: 'teal', text: 'Known to take everything.', rows: [['list.add(1)', 'yes'], ['list[0]', 'Any?']] }
      ] },
      { note: 'From Java? `out T` is `? extends T`, `in T` is `? super T`, and `*` is `?`.' }
    ]
  });

  KT3D.lab('label-3d', {
    set: 'post', view: { dist: 11.5, y: 1.3, z: 0.4, pitch: 0.24 },
    actors: {
      p1: ['t_parcel', { x: -4.0, z: 1.0, s: 1.1, tint: 'mustard', tag: 'List<String>', tone: 'teal', info: ['The type argument', 'A label for the compiler.'] }],
      gate: ['gate', { x: -1.3, z: 1.0, s: 1.15, tag: 'compiler', tone: 'plum', info: ['The compiler', 'Checks the labels, then takes them off.'] }],
      bot: ['bot', { x: 3.6, z: 0.6, ry: -0.5, s: 1.0, tag: 'the running program', tone: 'dark', tagY: 0.3 }],
      p2: ['t_parcel', { x: 1.9, z: 1.7, s: 0.9, tint: 'teal', tag: 'List', tone: 'grey', vis: 0 }],
      st: ['stamp', { x: -1.3, y: 1.9, z: 1.2, s: 0.8, vis: 0, info: ['inline', 'The code is copied to the call. There the real type is known.'] }]
    },
    scenes: [
      { tab: 'Erased', code: kt`
fun <T> isA(x: Any): Boolean = x is T

isA<String>("tea")`, start: ['A parcel with a label', 'While the code is compiled, every list knows what it holds.'], steps: [
        { t: 'The compiler reads it', p: 'It checks that only text goes in and that you use what comes out as text.', line: [3], do: { p1: { x: -1.3 }, gate: { idle: 'glow' } } },
        { t: 'Then it takes the label off', p: 'After the check it has done its job. The running program only gets a <code>List</code>.', line: [1], do: { gate: { idle: '' }, p1: { x: 1.1, tag: 'List', tone: 'grey' } } },
        { t: 'Is it a list of String?', p: 'Nobody can tell any more. A list of Int would look exactly the same. So the question is not allowed.', line: [1], do: { p2: { vis: 1 }, bot: { idle: 'shake', eye: 'amber' } }, pop: ['red', 'Compile error', "Cannot check for instance of erased type 'T (of fun <T> isA)'.", 1, 'Keep the label'] }
      ] },
      { tab: 'Reified', code: kt`
inline fun <reified T> isA(x: Any): Boolean = x is T

isA<String>("tea")
// becomes: "tea" is String`, set: { p1: { tag: '"tea"' } }, start: ['A label that stays', 'The function is now <code>inline</code>, and T is <code>reified</code>.'], steps: [
        { t: 'The body is copied', p: 'There is no call any more. The code stands where you called it.', line: [1, 3], do: { p1: { x: -1.3 }, st: { vis: 1, y: 1.4 } } },
        { t: 'T is filled in', p: 'At this place the type is known: <code>String</code>. So it is written into the copy.', line: [4], do: { st: { y: 2.1, idle: 'glow' }, p1: { tag: 'is String', tone: 'teal' } } },
        { t: 'It survives', p: 'The running program sees an ordinary question about a real type.', line: [4], out: 'true', do: { st: { idle: '' }, p1: { x: 1.4, idle: 'nod' }, bot: { arm: [2.2, 2.2], eye: 'green' } } }
      ] }
    ]
  });

  KTINFO.sheet('type-tree', {
    title: 'The type tree', c: 'plum', sub: 'Everything hangs between two ends: `Any?` at the top, `Nothing` at the bottom.',
    blocks: [
      { tree: ['`Any?`', 'every value, null included', [['`Any`', 'every value except null', [['`String`', 'text', [['`Nothing`', 'no value at all']]], ['`Number`', 'Int, Double and others', [['`Nothing`', 'no value at all']]], ['`Unit`', 'one value: Unit', [['`Nothing`', 'no value at all']]]]], ['`String?`', 'text or null', [['`Nothing?`', 'only null']]]]], title: 'From everything to nothing' },
      { cards: [
        { op: 'Any', c: 'teal', title: 'The parent of all', text: 'Has only equals, hashCode and toString.', code: 'fun log(x: Any?)', res: 'Accepts everything' },
        { op: 'Unit', c: 'mustard', title: 'Nothing worth telling', text: 'The result of a function that only does something.', code: 'fun hi() { println("hi") }', res: 'One value, so it works with generics' },
        { op: 'Nothing', c: 'rose', title: 'Never comes back', text: 'The function always throws or runs forever.', code: 'fun fail(): Nothing =\n    throw Exception()', res: 'Fits every type' }
      ] },
      { cols: [
        { table: [['`throw x`', '`Nothing`'], ['`return x`', '`Nothing`'], ['`TODO()`', '`Nothing`'], ['`null`', '`Nothing?`'], ['`emptyList()`', '`List<Nothing>` inside'], ['`println()`', '`Unit`']], head: ['Expression', 'Its type'], title: 'Where you meet them' },
        { list: [['Java `void`', '`Unit`, but a real type'], ['Java `Void`', '`Nothing?`, more or less'], ['Java `Object`', '`Any`'], ['TypeScript `never`', '`Nothing`'], ['Python `None`', '`Unit` as a result, `null` as a value']], title: 'If you know other languages' }
      ] },
      { note: 'Because Nothing is a subtype of everything, `val n: Int = x ?: return` has a clear type: Int.' }
    ]
  });
})();
