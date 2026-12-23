/* Chapter 3: Null Safety */
(function () {
  'use strict';
  KTINFO.sheet('null-safety-sheet', {
    title: 'Null safety', c: 'teal', pic: 'null-hero', sub: 'A value can be missing. Kotlin puts that in the type, so you decide what happens before the program runs.',
    blocks: [
      { pair: [
        { title: '`String` always holds a value', c: 'teal', text: 'Use it straight away. No checks.', rows: [['val name: String = "Mia"', 'fine'], ['val name: String = null', 'does not compile', true]] },
        { title: '`String?` holds a value or `null`', c: 'persimmon', text: 'Open the crate with care.', rows: [['val name: String? = null', 'fine'], ['name.length', 'does not compile', true]] }
      ] },
      { title: 'Six ways to use a `String?`', cards: [
        { op: '?.', c: 'teal', pic: 'null-safe', title: 'Safe call', text: 'Go on only if there is a value.', code: 'name?.length', res: '`"Mia"` gives 3, `null` gives `null`' },
        { op: '?:', c: 'lake', pic: 'null-elvis', title: 'Elvis', text: 'Keep a spare for when it is empty.', code: 'name?.length ?: 0', res: '`"Mia"` gives 3, `null` gives 0' },
        { op: '!= null', c: 'plum', pic: 'null-check', title: 'Smart cast', text: 'Check once. Kotlin then treats it as a `String`.', code: 'if (name != null) name.length', res: 'For `null` the branch is skipped' },
        { op: '?.let', c: 'moss', pic: 'null-let', title: 'Run a block', text: 'Hand the value over as `it`.', code: 'name?.let { greet(it) }', res: 'For `null` nothing runs' },
        { op: '?: return', c: 'mustard', pic: 'null-guard', title: 'Leave early', text: 'Stop here if it is missing.', code: 'val n = name ?: return', res: 'For `null` the function ends' },
        { op: '!!', c: 'red', pic: 'null-bang', title: 'Not-null assertion', text: 'A promise that it is never null. Last resort.', code: 'name!!.length', res: 'For `null` the program crashes', bad: true }
      ] },
      { note: 'Let the compiler find the empty crate before your users do.' }
    ]
  });

  KT3D.lab('parcel-gate-3d', {
    set: 'post', view: { dist: 13, y: 1.4, z: 0.2, pitch: 0.24 },
    actors: {
      belt1: ['belt', { x: -3.4, z: 0.5 }], belt2: ['belt', { x: 0.1, z: 0.5 }], belt3: ['belt', { x: 3.6, z: 0.5 }],
      gate1: ['gate', { x: -1.65, z: 0.5, tag: '?.', tone: 'teal', info: ['A safe call', 'If there is a value, the gate opens and the call is made. For null, the gate stays shut and the answer is null.'] }],
      gate2: ['gate', { x: 1.85, z: 0.5, tag: '?.', tone: 'teal' }],
      arm1: ['t_arm', { x: -1.65, y: 1.05, z: 0.5, tint: 'red', vis: 0 }],
      box: ['t_parcel', { x: -4.9, y: 0.68, z: 0.5, s: 0.8, tint: 'teal', info: ['The value', 'A customer, then an address, then a city: each safe call unpacks one step further.'] }],
      rib: ['ribbon', { x: -4.9, y: 0.68, z: 0.5, s: 0.8 }],
      empty: ['crate', { x: -4.9, y: 0.68, z: 0.5, s: 0.6, vis: 0, info: ['An empty crate', 'null: there is no value in here.'] }],
      spare: ['t_parcel', { x: 4.9, y: 0, z: 2.2, s: 0.8, tint: 'mustard', tag: 'the spare', tone: 'mustard', info: ['The right side of ?:', 'It is only used when the left side is null.'] }],
      bot: ['bot', { x: 5.1, z: -0.8, s: 0.85, ry: -0.4 }]
    },
    scenes: [
      { tab: 'All there', code: kt`
val city = customer?.address?.city ?: "unknown"`, start: ['Two gates and a spare', 'A customer arrives with an address, and the address has a city.'], steps: [
        { t: 'The customer exists', p: 'The first gate checks: is <code>customer</code> null? No. It opens, and we get the address.', line: [1], do: { box: { x: -1.2, tag: 'address', tone: 'teal' }, rib: { x: -1.2 }, gate1: { tone: 'green' } } },
        { t: 'The address exists', p: 'The second gate opens too. Out comes the city.', do: { box: { x: 2.4, tag: '"London"', tone: 'teal' }, rib: { x: 2.4 }, gate2: { tone: 'green' } } },
        { t: 'The spare is not needed', p: 'There is a value on the left of <code>?:</code>, so the right side is not even looked at.', out: 'London', do: { box: { x: 4.6 }, rib: { x: 4.6 }, bot: { arm: [2.3, 2.3], eye: 'green' } } }
      ] },
      { tab: 'No address', code: kt`
val city = customer?.address?.city ?: "unknown"`, start: ['Something is missing', 'This customer has no address.'], steps: [
        { t: 'The customer exists', p: 'The first gate opens. But what comes out is <code>null</code>: an empty crate.', do: { box: { vis: 0 }, rib: { vis: 0 }, empty: { vis: 1, x: 0.1, tag: 'null', tone: 'mustard' }, gate1: { tone: 'green' } } },
        { t: 'The second gate stays shut', p: 'There is nothing to ask for a city. <code>.city</code> is never called, and the whole chain gives <code>null</code>.', do: { empty: { x: 1.0, idle: 'nod' }, gate2: { tone: 'red' }, bot: { look: -0.5 } } },
        { t: 'Elvis brings the spare', p: 'Left of <code>?:</code> is null, so the right side is used.', out: 'unknown', do: { empty: { idle: '' }, spare: { x: 4.6, y: 0.68, z: 0.5, hop: 1.2, tag: '"unknown"' }, bot: { arm: [0, 1.6], look: 0 } } }
      ] },
      { tab: 'With !! instead', code: kt`
val city = customer!!.address!!.city!!`, set: { gate1: { tag: '!!', tone: 'red' }, gate2: { tag: '!!', tone: 'red' }, spare: { vis: 0 } }, start: ['No gates, just promises', '<code>!!</code> says: trust me, there is always something.'], steps: [
        { t: 'The first promise holds', p: 'The customer exists.', do: { box: { vis: 0 }, rib: { vis: 0 }, empty: { vis: 1, x: 0.1, tag: 'null', tone: 'mustard' } } },
        { t: 'The second does not', p: 'The address is null, and the program stops here. The message does not say which of the three was missing.', do: { empty: { x: 1.8, idle: 'shake', rz: 0.5, y: 1.0 }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['red', 'NullPointerException', 'With <code>?.</code> and <code>?:</code> you would have decided what happens.', 1, 'With safe calls'] }
      ] }
    ]
  });

  KTLAB.trace('smart-cast-tracker', {
    code: 'fun describe(value: Any?): String {\n    if (value == null) return "nothing"\n    if (value is Int && value > 9) {\n        return "big number"\n    }\n    if (value !is String) return "other"\n    val short = value.take(3)\n    return short.uppercase()\n}',
    steps: [
      { line: 1, vars: { 'value is': 'Any?' }, note: 'At the start the compiler knows nothing: anything, or null.' },
      { line: 2, vars: { 'value is': 'Any' }, note: 'Null has left the function here. From this line on the question mark is gone.' },
      { line: 3, vars: { 'left of &&': 'Any', 'right of &&': 'Int' }, note: 'The right side only runs when <code>value is Int</code> was true, so <code>value > 9</code> is allowed.' },
      { line: 4, vars: { 'value is': 'Int' }, note: 'Inside the braces, <code>value</code> is an <code>Int</code>.' },
      { line: 6, vars: { 'value is': 'Any' }, note: 'After the braces that knowledge is gone: a small <code>Int</code> gets here too. Now a check with <code>!is</code> and <code>return</code>.' },
      { line: 7, vars: { 'value is': 'String' }, note: 'Everything that is not a <code>String</code> has left. <code>take</code> works without a cast.' },
      { line: 8, vars: { 'value is': 'String', short: 'String' }, note: 'Two checks, no casts, and nothing that can fail.' }
    ]
  });

  KTINFO.sheet('null-chooser', {
    title: 'Which tool for a missing value?', c: 'plum', sub: 'Ask one question: what should happen when it is null?',
    blocks: [
      { path: [
        ['Use something else instead', '`?:` with a default', 'name ?: "Guest"', 'lake'],
        ['Stop this function', '`?: return`', 'val n = name ?: return', 'mustard'],
        ['Pass the null on', '`?.`', 'name?.length', 'teal'],
        ['Skip one step', '`?.let { }` or `if`', 'name?.let { greet(it) }', 'moss'],
        ['Report a mistake', '`requireNotNull()`', 'with a message that says what is missing', 'persimmon'],
        ['It is set a moment later', '`lateinit var`', 'for setup code and frameworks', 'plum'],
        ['I am absolutely sure', '`!!`', 'think again, then add a comment', 'red']
      ], title: 'When it is null, I want to…' },
      { cols: [
        { table: [['`?:` default', 'carries on', 'no'], ['`requireNotNull`', 'stops', 'yes, yours'], ['`!!`', 'stops', 'no'], ['`lateinit`', 'stops', 'yes, the property name']], head: ['Tool', 'On null', 'Says why?'], title: 'How they fail', c: 'red' },
        { list: [['`orEmpty()`', 'turns a null list or text into an empty one'], ['`filterNotNull()`', 'removes the holes from a list'], ['`firstOrNull()`', 'an empty list is no crash'], ['`toIntOrNull()`', 'bad input is no crash']], title: 'Helpers worth knowing', c: 'moss' }
      ] },
      { note: 'If you write `!!`, you owe the reader a reason. If you have no reason, use another tool.' }
    ]
  });

  KT3D.lab('customs-desk-3d', {
    set: 'post', view: { dist: 13, y: 1.3, z: 0.3, pitch: 0.24 },
    actors: {
      desk: ['desk', { x: 0, z: 0.1, tag: 'the border', tone: 'moss', info: ['The customs desk', 'One function that turns what arrives into something you trust.'] }],
      bot: ['bot', { x: 0, z: -1.3, s: 0.95, info: ['parse()', 'Checks every parcel once. Behind the desk nobody has to check again.'] }],
      p1: ['t_parcel', { x: -4.6, z: 1.6, s: 0.85, tint: 'clay', tag: 'name: "Ada"', tone: 'grey' }],
      p2: ['crate', { x: -3.2, z: 2.6, s: 0.65, tag: 'name: null', tone: 'grey', info: ['A parcel without a name', 'It arrived empty. This happens every day.'] }],
      p3: ['t_parcel', { x: -5.0, z: 3.0, s: 0.85, tint: 'clay', tag: 'age: "old"', tone: 'grey' }],
      bin: ['bucket', { x: 1.9, z: 2.4, s: 0.95, tag: 'null', tone: 'red', info: ['Not usable', 'parse() returns null for these, and mapNotNull drops them.'] }],
      shelf: ['cabinet', { x: 4.5, z: -0.6, s: 0.95, tag: 'List<User>', tone: 'teal', info: ['The clean side', 'Types without question marks, so the code behind is short.'] }],
      stamp: ['stamp', { x: 0.7, y: 1.05, z: 0.2, s: 0.9, vis: 1 }]
    },
    scenes: [
      { tab: 'With a border', code: kt`
fun parse(data: Map<String, String?>): User? {
    val name = data["name"] ?: return null
    val age = data["age"]?.toIntOrNull()
    return User(name, age)
}
val users = arrived.mapNotNull { parse(it) }`, start: ['Parcels from outside', 'They may be fine, empty or damaged. Nothing about them is certain.'], steps: [
        { t: 'Everything stops at one desk', p: 'The rough data has nullable types. Only <code>parse</code> works with them.', line: [1], do: { p1: { x: -0.6, y: 1.05, z: 0.3, hop: 1 }, bot: { look: -0.4 } } },
        { t: 'Checked and stamped', p: 'The name is there. What leaves the desk is a <code>User</code>, with types you can rely on.', line: [2, 4], do: { p1: { tint: 'teal', tag: 'User', tone: 'teal' }, stamp: { x: -0.6, y: 1.75, z: 0.3, idle: 'bob' }, bot: { arm: [1.4, 0] } } },
        { t: 'No name, no entry', p: 'Without a name a <code>User</code> makes no sense, so <code>parse</code> returns null.', line: [2], do: { stamp: { x: 0.7, y: 1.05, z: 0.2, idle: '' }, p1: { x: 3.4, y: 0, z: 1.0, hop: 1 }, p2: { x: 1.9, y: 1.0, z: 2.4, s: 0.45, hop: 1.4, tag: '' }, bot: { arm: [0, 0], look: 0.5 } } },
        { t: 'A broken age is no reason to refuse', p: '"old" is not a number, so the age becomes null. That is allowed: the property is an <code>Int?</code>.', line: [3], do: { p3: { x: 4.8, y: 0, z: 1.2, hop: 2.2, tint: 'teal', tag: 'User, age null', tone: 'teal' } } },
        { t: 'The clean side', p: 'Behind the desk there is a <code>List&lt;User&gt;</code>. No question marks, no further checks.', line: [6], do: { shelf: { idle: 'glow' }, bot: { arm: [2.2, 2.2], eye: 'green', look: 0 } } }
      ] },
      { tab: 'Without a border', code: kt`
val name = data["name"]!!
println(name.uppercase())
// ... and the same again in 40 other places`, set: { desk: { vis: 0 }, stamp: { vis: 0 }, bin: { vis: 0 }, bot: { x: 2.6, z: 0.4 } }, start: ['The desk is closed', 'Rough data goes straight to the shelf.'], steps: [
        { t: 'It works for a while', p: 'The first parcels are fine, and nobody notices anything.', line: [1, 2], do: { p1: { x: 3.4, z: 1.4, hop: 0.6 } } },
        { t: 'Then the empty one', p: 'Somewhere deep in the program a value is missing. The crash is far away from where the data came in.', line: [1], do: { p2: { x: 1.2, y: 0.4, z: 1.2, idle: 'shake', tone: 'red' }, bot: { arm: [2.6, 2.6], eye: 'red' } }, pop: ['red', 'NullPointerException', 'Which record was it, and who sent it? By now nobody knows.', 0, 'Open the desk'] }
      ] }
    ]
  });
})();
