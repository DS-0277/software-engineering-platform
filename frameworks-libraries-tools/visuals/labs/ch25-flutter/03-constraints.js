// 25.3 · boxes inside boxes: constraints down, sizes up
FW3D.labs.push({
  id: 'fl-constraints-3d', lesson: 'fl-layout', kicker: '3D lab · how layout works', title: 'Boxes inside boxes',
  brief: 'A parent hands its child a note with the largest allowed size. The child answers with the size it wants. Follow the notes, then see what happens when a list without a limit asks for "the rest".',
  stats: ['Message', 'Now at', 'Result'],
  stations: [
    { id: 'page', name: 'Scaffold', sub: '360 × 660', color: FW3D.C.walnut, model: 'phone', x: -12, z: 0 },
    { id: 'col', name: 'Column', sub: 'shares the height', color: FW3D.C.lake, model: 'stack', x: -5, z: 0 },
    { id: 'head', name: 'Text', sub: 'the title', color: FW3D.C.mustard, model: 'sign', x: 3, z: -5.5 },
    { id: 'exp', name: 'Expanded', sub: 'takes the rest', color: FW3D.C.teal, model: 'crate', x: 3, z: 0.5 },
    { id: 'list', name: 'ListView', sub: 'scrolls', color: FW3D.C.plum, model: 'shelf', x: 10, z: 0.5 },
    { id: 'btn', name: 'Button', sub: '56 high', color: FW3D.C.persimmon, model: 'box', x: 3, z: 6 }
  ],
  tracks: [['page', 'col'], ['col', 'head'], ['col', 'exp'], ['exp', 'list'], ['col', 'btn'], ['col', 'list']],
  code: [
    { f: 'order_page.dart' },
    { id: 'c', t: 'Column(children: [' },
    { id: 't', t: '  Text(\'Your order\'),' },
    { id: 'ok', t: '  Expanded(child: ListView(...)),' },
    { id: 'bad', t: '  ListView(...),            // no Expanded' },
    { id: 'b', t: '  FilledButton(...),' },
    { id: 'e', t: '])' }
  ],
  scenarios: [
    { key: 'ok', label: 'List in an Expanded', tone: 'ok', item: 'order page', steps: [
      { at: 'page', pk: 'req', tag: 'exactly 360 × 660', result: '…', title: 'The page has a fixed size', text: 'The phone decides this, so these constraints are tight.' },
      { at: 'col', pk: 'req', tag: 'at most 660 high', result: '…', title: 'The Column has 660 to share', text: 'Round one: ask the normal children how tall they want to be.', lines: ['c'] },
      { at: 'head', pk: 'res', tag: '32 high', result: '32 used', title: 'The title needs 32', text: 'It reports its size back up.', lines: ['t'] },
      { at: 'btn', pk: 'res', tag: '56 high', result: '88 used', title: 'The button needs 56', text: 'Also a normal child, so it is measured in the first round.', lines: ['b'] },
      { at: 'exp', pk: 'req', tag: '572 left', result: '572 for the rest', title: 'Round two: the rest', text: '660 minus 88 is 572. Expanded gets exactly that.', lines: ['ok'] },
      { at: 'list', pk: 'res', tag: '572 high', result: 'fits', title: 'The list has a limit', text: 'It is 572 high and scrolls inside that space.' }
    ] },
    { key: 'bad', label: 'List without Expanded', tone: 'bad', item: 'order page', bad: ['bad'], steps: [
      { at: 'col', pk: 'req', tag: 'at most 660 high', result: '…', title: 'The Column starts round one', text: 'Now the list is a normal child, like the title.', lines: ['c', 'bad'] },
      { at: 'list', pk: 'stuck', tag: 'height: endless', result: 'no height', title: 'The list wants to be as big as allowed', text: 'A Column gives normal children no limit in height. A list always takes all it can get, and here that is endless.', lines: ['bad'],
        pop: { kind: 'red', t: 'Flow broken: unbounded height', p: 'Vertical viewport was given unbounded height. The list has no idea how tall it should be. Put it in an Expanded, so that it gets the height that is left.', fix: 'ok', fixStep: 4 } }
    ] }
  ]
});
