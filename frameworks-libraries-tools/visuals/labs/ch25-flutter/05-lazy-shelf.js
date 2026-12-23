// 25.5 · a lazy list as a bakery shelf
FW3D.labs.push({
  id: 'fl-lazy-3d', lesson: 'fl-lists', after: 'Under the hood', kicker: '3D lab · lazy lists', title: 'The lazy bakery shelf',
  brief: 'The shop window has room for five loaves. See how a builder bakes only what fits in the window, and what a Column does with 10,000.',
  stats: ['Wanted', 'Now at', 'Rows built'],
  stations: [
    { id: 'data', name: 'orders', sub: '10,000 in memory', color: FW3D.C.walnut, model: 'book', x: -12, z: 0 },
    { id: 'builder', name: 'itemBuilder', sub: 'the baker', color: FW3D.C.persimmon, model: 'press', x: -4, z: 0 },
    { id: 'view', name: 'Viewport', sub: 'the shop window', color: FW3D.C.teal, model: 'shelf', x: 5, z: -2 },
    { id: 'phone', name: 'Screen', sub: 'what the user sees', color: FW3D.C.lake, model: 'phone', x: 12, z: -2 },
    { id: 'bin', name: 'Scrolled away', sub: 'thrown out', color: FW3D.C.sand, model: 'crate', x: 5, z: 5.5 },
    { id: 'column', name: 'Column', sub: 'bakes everything', color: FW3D.C.rose, model: 'stack', x: -4, z: -6 }
  ],
  tracks: [['data', 'builder'], ['builder', 'view'], ['view', 'phone'], ['view', 'bin'], ['data', 'column'], ['column', 'phone']],
  code: [
    { f: 'history_page.dart' },
    { id: 'b', t: 'ListView.builder(' },
    { id: 'n', t: '  itemCount: orders.length,' },
    { id: 'i', t: '  itemBuilder: (context, i) => OrderTile(orders[i]),' },
    { id: 'e', t: ')' },
    { id: 'c', t: 'Column(children: [for (final o in orders) OrderTile(o)])' }
  ],
  scenarios: [
    { key: 'lazy', label: 'ListView.builder', tone: 'ok', item: 'rows 0 to 4', steps: [
      { at: 'view', pk: 'req', tag: 'room for 5', result: '0', title: 'The window asks', text: 'The viewport knows how many pixels it has to fill.', lines: ['b'] },
      { at: 'builder', pk: 'req', tag: 'row 0, 1, 2…', result: '5', title: 'The builder makes rows', text: 'It is called once for each row that is needed, plus a few extra.', lines: ['i'] },
      { at: 'phone', pk: 'res', tag: 'first picture', result: '8 of 10,000', title: 'On the screen at once', text: 'The length of the list does not matter.' },
      { at: 'bin', pk: 'warn', tag: 'row 0', result: '8 of 10,000', title: 'The user scrolls', text: 'Row 0 leaves the window and is thrown away, with its state. Row 8 is made.' },
      { at: 'builder', pk: 'req', tag: 'row 0 again', result: 'still about 8', title: 'Back to the top', text: 'Row 0 is built again from your data. That is why the data must remember what matters.', lines: ['i'] }
    ] },
    { key: 'column', label: 'A Column with everything', tone: 'bad', item: 'all rows', bad: ['c'], steps: [
      { at: 'data', pk: 'req', tag: '10,000 orders', result: '0', title: 'The same data', text: 'Now with a Column and a for loop.', lines: ['c'] },
      { at: 'column', pk: 'stuck', tag: 'building…', result: '10,000', title: 'Everything first', text: 'The Column builds and measures every row, also the 9,990 nobody can see. Then it finds out that they do not fit.', lines: ['c'],
        pop: { kind: 'red', t: 'Flow broken: frozen screen', p: 'The app hangs for seconds, uses a lot of memory and then shows overflow stripes. Use ListView.builder, which makes rows when they come into view.', fix: 'lazy', fixStep: 0 } }
    ] }
  ]
});
