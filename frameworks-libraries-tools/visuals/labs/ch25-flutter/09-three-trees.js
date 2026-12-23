// 25.9 · three trees
FW3D.labs.push({
  id: 'fl-trees-3d', lesson: 'fl-inside', kicker: '3D lab · widgets, elements, render objects', title: 'Three trees behind one screen',
  brief: 'A tap changes a number. Follow the new description through the three trees to the screen. Then remove a row from a list that has no keys.',
  stats: ['Change', 'Now at', 'Result'],
  stations: [
    { id: 'tap', name: 'setState', sub: 'something changed', color: FW3D.C.persimmon, model: 'press', x: -12, z: 4 },
    { id: 'wold', name: 'Old widgets', sub: 'the last description', color: FW3D.C.sand, model: 'book', x: -5, z: -6 },
    { id: 'wnew', name: 'New widgets', sub: 'fresh from build()', color: FW3D.C.mustard, model: 'book', x: -5, z: 4 },
    { id: 'el', name: 'Elements', sub: 'keep place and State', color: FW3D.C.teal, model: 'node', x: 1, z: -1 },
    { id: 'state', name: 'State', sub: 'your fields', color: FW3D.C.plum, model: 'drum', x: 1, z: -6.5 },
    { id: 'ro', name: 'Render objects', sub: 'measure and paint', color: FW3D.C.lake, model: 'gears', x: 7, z: -1 },
    { id: 'screen', name: 'Screen', sub: 'pixels', color: FW3D.C.walnut, model: 'phone', x: 12, z: 4 }
  ],
  tracks: [['tap', 'wnew'], ['wnew', 'el'], ['wold', 'el'], ['el', 'state'], ['el', 'ro'], ['ro', 'screen']],
  code: [
    { f: 'basket.dart' },
    { id: 's', t: 'setState(() => count++);' },
    { id: 't', t: 'Text(\'$count\')' },
    { id: 'n', t: 'for (final b in breads) BreadRow(bread: b)' },
    { id: 'k', t: 'for (final b in breads) BreadRow(key: ValueKey(b.id), bread: b)' }
  ],
  scenarios: [
    { key: 'text', label: 'A number changes', tone: 'ok', item: '2 becomes 3', steps: [
      { at: 'tap', pk: 'req', tag: 'dirty', result: '…', title: 'setState', text: 'The element is marked as out of date. Nothing is drawn yet.', lines: ['s'] },
      { at: 'wnew', pk: 'req', tag: 'Text(\'3\')', result: 'new description', title: 'build makes new widgets', text: 'Cheap little objects. The old ones are still there to compare with.', lines: ['t'] },
      { at: 'el', pk: 'res', tag: 'same type?', result: 'element kept', title: 'The element compares', text: 'Old: Text. New: Text, without a key. So the element stays and takes the new widget.' },
      { at: 'ro', pk: 'res', tag: 'new text', result: 'one repaint', title: 'The render object updates', text: 'It gets the text "3", measures it and paints it again. Everything else is left alone.' },
      { at: 'screen', pk: 'res', tag: '3', result: '3 on the screen', title: 'Within one frame', text: 'All of this takes less than 16 milliseconds.' }
    ] },
    { key: 'nokey', label: 'Remove a row, no keys', tone: 'bad', item: 'row "Rye" removed', bad: ['n'], steps: [
      { at: 'wnew', pk: 'req', tag: '[Spelt, Wheat]', result: '…', title: 'The new list is shorter', text: 'There were three rows: Rye (ticked), Spelt and Wheat. Now Rye is gone.', lines: ['n'] },
      { at: 'el', pk: 'req', tag: 'place 0', result: '…', title: 'Compare by position', text: 'Place 0 had a BreadRow and gets a BreadRow. Same type, no key: keep the element.' },
      { at: 'state', pk: 'stuck', tag: 'ticked: true', result: 'Spelt is ticked', title: 'The State stays at its place', text: 'Place 0 still has the tick that belonged to Rye. It now stands next to Spelt.', lines: ['n'],
        pop: { kind: 'red', t: 'Flow broken: state at the wrong row', p: 'Without keys, Flutter only sees "the last row is gone". Give each row a ValueKey with its id, and the State moves with the row.', fix: 'key', fixStep: 0 } }
    ] },
    { key: 'key', label: 'Remove a row, with keys', tone: 'ok', item: 'row "Rye" removed', steps: [
      { at: 'wnew', pk: 'req', tag: 'keys 2, 3', result: '…', title: 'Rows with a name tag', text: 'Each widget says which bread it belongs to.', lines: ['k'] },
      { at: 'el', pk: 'req', tag: 'find key 2', result: '…', title: 'Compare by key', text: 'Key 1 is gone, so that element is thrown away. The element with key 2 moves to place 0.' },
      { at: 'state', pk: 'res', tag: 'ticked: false', result: 'correct', title: 'The State moves along', text: 'Spelt keeps its own State. The tick of Rye is gone together with Rye.' },
      { at: 'screen', pk: 'res', tag: 'Spelt, Wheat', result: 'correct', title: 'What the user expected', text: 'One word of code made the difference.' }
    ] }
  ]
});
