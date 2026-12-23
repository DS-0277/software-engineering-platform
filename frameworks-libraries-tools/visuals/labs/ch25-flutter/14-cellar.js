// 25.14 · the kitchen in the basement
FW3D.labs.push({
  id: 'fl-offline-3d', lesson: 'fl-offline', kicker: '3D lab · offline first', title: 'A kitchen without a signal',
  brief: 'A baker orders flour in the cellar. First with an app that sends directly, then with one that saves first.',
  stats: ['Order', 'Now at', 'Status'],
  stations: [
    { id: 'baker', name: 'Order page', sub: 'in the cellar', color: FW3D.C.walnut, model: 'phone', x: -12, z: 0 },
    { id: 'repo', name: 'Repository', sub: 'decides', color: FW3D.C.teal, model: 'gears', x: -5, z: 0 },
    { id: 'db', name: 'Database', sub: 'on the phone', color: FW3D.C.plum, model: 'drum', x: -5, z: -6 },
    { id: 'outbox', name: 'Outbox', sub: 'waiting to be sent', color: FW3D.C.mustard, model: 'shelf', x: 1, z: 5 },
    { id: 'net', name: 'Connection', sub: 'comes and goes', color: FW3D.C.sand, model: 'gate', x: 5, z: 0 },
    { id: 'server', name: 'Server', sub: 'upstairs', color: FW3D.C.lake, model: 'server', x: 12, z: 0 }
  ],
  tracks: [['baker', 'repo'], ['repo', 'db'], ['repo', 'outbox'], ['repo', 'net'], ['outbox', 'net'], ['net', 'server']],
  code: [
    { f: 'order_repository.dart' },
    { id: 'd', t: 'await api.send(order);            // directly' },
    { id: 's', t: 'await db.saveOrder(order);        // first save' },
    { id: 'o', t: 'await db.addToOutbox(order.id);' },
    { id: 't', t: 'unawaited(sendOutbox());          // then try' }
  ],
  scenarios: [
    { key: 'first', label: 'Save first, send later', tone: 'ok', item: '20 kg of flour', steps: [
      { at: 'baker', pk: 'req', tag: 'order flour', result: '…', title: 'The baker orders', text: 'There is no signal in the cellar.' },
      { at: 'db', pk: 'res', tag: 'saved', result: 'saved', title: 'Saved on the phone', text: 'The page watches the database and shows the order at once.', lines: ['s'] },
      { at: 'outbox', pk: 'warn', tag: 'id 7f3a', result: 'waiting', title: 'Into the outbox', text: 'With an id made on the phone. The page shows a little clock.', lines: ['o'] },
      { at: 'net', pk: 'warn', tag: 'no signal', result: 'waiting', title: 'The first attempt fails', text: 'That is expected. Nothing is lost, so there is no error message.', lines: ['t'] },
      { at: 'server', pk: 'req', tag: 'id 7f3a', result: 'sending', title: 'Upstairs again', text: 'The signal is back, and the outbox is sent.' },
      { at: 'baker', pk: 'res', tag: 'sent', result: 'sent', title: 'The clock becomes a tick', text: 'Only now is the order removed from the outbox. If the answer had been lost, the server would know the id and not order twice.' }
    ] },
    { key: 'direct', label: 'Send directly', tone: 'bad', item: '20 kg of flour', bad: ['d'], steps: [
      { at: 'baker', pk: 'req', tag: 'order flour', result: '…', title: 'The same order', text: 'This version sends straight to the server.' },
      { at: 'repo', pk: 'req', tag: 'api.send', result: 'a circle turns', title: 'It waits for an answer', text: 'The baker sees a circle, and waits.', lines: ['d'] },
      { at: 'net', pk: 'stuck', tag: 'no signal', result: 'lost', title: 'There is nobody there', text: 'After thirty seconds an error appears. The baker puts the phone away. The order was never saved anywhere.', lines: ['d'],
        pop: { kind: 'red', t: 'Flow broken: the order is gone', p: 'Tomorrow there is no flour. Save on the device first, put it in an outbox, and send it when there is a connection.', fix: 'first', fixStep: 1 } }
    ] }
  ]
});
