// 25.10 · who gets told
FW3D.labs.push({
  id: 'fl-notify-3d', lesson: 'fl-provider', kicker: '3D lab · ChangeNotifier and provider', title: 'Who gets told?',
  brief: 'A bun goes into the basket. See which widgets hear about it. Then forget one line of code.',
  stats: ['Event', 'Now at', 'Rebuilt'],
  stations: [
    { id: 'row', name: 'ProductRow', sub: 'read: no listening', color: FW3D.C.sand, model: 'press', x: -12, z: 3 },
    { id: 'basket', name: 'Basket', sub: 'ChangeNotifier', color: FW3D.C.plum, model: 'crate', x: -5, z: 0 },
    { id: 'prov', name: 'Provider', sub: 'the notice board', color: FW3D.C.mustard, model: 'tower', x: 1, z: 0 },
    { id: 'badge', name: 'BasketBadge', sub: 'watch', color: FW3D.C.teal, model: 'sign', x: 8, z: -6 },
    { id: 'total', name: 'TotalBar', sub: 'select total', color: FW3D.C.lake, model: 'scale', x: 11, z: 0 },
    { id: 'page', name: 'MenuPage', sub: 'does not listen', color: FW3D.C.walnut, model: 'phone', x: 8, z: 6 }
  ],
  tracks: [['row', 'basket'], ['basket', 'prov'], ['prov', 'badge'], ['prov', 'total'], ['prov', 'page']],
  code: [
    { f: 'basket.dart' },
    { id: 'r', t: 'onPressed: () => context.read<Basket>().add(bun)' },
    { id: 'a', t: 'void add(Product p) {' },
    { id: 'i', t: '  _items.add(p);' },
    { id: 'n', t: '  notifyListeners();' },
    { id: 'e', t: '}' },
    { id: 'w', t: 'final count = context.watch<Basket>().count;' },
    { id: 's', t: 'final total = context.select((Basket b) => b.total);' }
  ],
  scenarios: [
    { key: 'ok', label: 'Add a bun', tone: 'ok', item: 'bun, €2.40', steps: [
      { at: 'row', pk: 'req', tag: 'add(bun)', result: 'nothing yet', title: 'A tap', text: 'The row uses read: it needs the basket once, and does not want to hear about changes.', lines: ['r'] },
      { at: 'basket', pk: 'req', tag: 'notifyListeners', result: 'nothing yet', title: 'The basket changes and says so', text: 'First the data, then the message.', lines: ['a', 'i', 'n', 'e'] },
      { at: 'prov', pk: 'req', tag: 'who listens?', result: 'nothing yet', title: 'Provider knows the subscribers', text: 'Everybody who called watch or select in build.' },
      { at: 'badge', pk: 'res', tag: 'count: 1', result: 'badge', title: 'watch: always', text: 'The badge is rebuilt at every change of the basket.', lines: ['w'] },
      { at: 'total', pk: 'res', tag: '€2.40', result: 'badge, total', title: 'select: only when the value changed', text: 'The total went from 0 to 2.40, so the bar is rebuilt. After a free sample it would not be.', lines: ['s'] },
      { at: 'page', pk: 'none', tag: '', result: 'badge, total', title: 'The page sleeps on', text: 'MenuPage never asked for the basket. It is not rebuilt, and neither are its rows.' }
    ] },
    { key: 'silent', label: 'Without notifyListeners', tone: 'bad', item: 'bun, €2.40', bad: ['n'], steps: [
      { at: 'row', pk: 'req', tag: 'add(bun)', result: 'nothing yet', title: 'The same tap', text: 'Nothing looks wrong here.', lines: ['r'] },
      { at: 'basket', pk: 'stuck', tag: 'silence', result: 'nobody', title: 'The data changes in silence', text: 'The bun is in the list. The line notifyListeners() is missing.', lines: ['a', 'i', 'e'],
        pop: { kind: 'red', t: 'Flow broken: nobody was told', p: 'The basket contains 1 item and the badge still says 0. It will jump later, when something else causes a rebuild. Call notifyListeners() after every change.', fix: 'ok', fixStep: 1 } }
    ] }
  ]
});
