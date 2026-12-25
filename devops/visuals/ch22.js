/* Chapter 22: observability. */
(function () {
  'use strict';
  KT3D.lab('lighthouse-3d', {
    set: 'bay', view: { pitch: 0.4 },
    actors: {
      ship: ['t_ship', { x: 2.9, z: -0.6, s: 1.1, tint: 'persimmon', tag: 'website', info: ['The website', 'Far out. From the shore, nobody can see whether everything is all right on board.'] }],
      raft: ['t_raft', { x: -3.4, z: 0.7, s: 2, tint: 'oak' }],
      ann: ['ann', { x: -3.5, y: 0.25, z: 1.9, ry: 0.7, tag: 'Ann, on duty' }],
      met: ['gauge', { x: -5.2, y: 0.25, z: 0.3, s: 0.7, tag: 'metrics', info: ['Metrics', 'Numbers over time. Cheap, always there: 40 requests per second, 2 % errors.'] }],
      log: ['ledger', { x: -3.6, y: 0.25, z: 0.1, s: 1.15, tag: 'logs', info: ['Logs', 'The logbook: one line for each event.'] }],
      tr: ['signpost', { x: -1.9, y: 0.25, z: 0.3, s: 0.75, tag: 'traces', info: ['Traces', 'The way of one request, with a time for each station.'] }],
      guest: ['cleo', { x: 0.4, z: 1.6, s: 0.9, ry: 0.5, vis: 0, tag: 'guest' }], fog: ['t_cloud', { x: 2.9, y: 1.5, z: 0.3, s: 1.7, tint: 'grey', vis: 0 }],
      a: ['envelope', { x: 1.6, y: 1.3, z: 0, s: 0.9, tint: 'mustard', vis: 0, tag: '37 % errors' }]
    },
    scenes: [
      { tab: 'Without signals', set: { met: { vis: 0 }, log: { vis: 0 }, tr: { vis: 0 } }, start: ['A ship in the distance', 'Ann is on duty. From here, everything looks peaceful.'], steps: [
        { t: 'Fog', p: 'What is happening on board? Nobody knows.', do: { fog: { vis: 1 } } },
        { t: 'A guest calls', p: '"I have been trying to order for half an hour!"', do: { guest: { vis: 1, idle: 'shake' }, ann: { idle: 'shake' } }, pop: ['red', 'The guests noticed it first', 'Since when? How many? Where? Ann can only guess, and restart something.', 1, 'With three signals'] }
      ] },
      { tab: 'With three signals', start: ['Three instruments', 'The ship keeps sending: numbers, a logbook, tracks.'], steps: [
        { t: 'The metric reports', p: 'Errors have risen from 0.2 % to 37 %, for four minutes. The guests have only just noticed.', do: { a: { vis: 1, x: -3.4, y: 2.4, hop: 0.6 }, met: { idle: 'shake', tone: 'red' }, ann: { idle: 'nod' } } },
        { t: 'The trace shows where', p: 'One order, five stations. It gets stuck at the payment.', do: { met: { idle: '' }, tr: { idle: 'glow', tone: 'amber' }, a: { vis: 0 } } },
        { t: 'The log says why', p: '"certificate has expired". One line, and everything is clear.', do: { tr: { idle: '' }, log: { idle: 'glow', tone: 'green' } } },
        { t: 'Repaired', p: 'Seven minutes. And tomorrow there will be an alarm 20 days before it runs out.', do: { log: { idle: '' }, met: { tone: 'green' }, ship: { idle: 'nod', tone: 'green' } } }
      ] },
      { tab: 'Too many signals', start: ['More instruments!', 'Somebody has switched on everything there is.'], steps: [
        { t: 'It rings all the time', p: 'CPU 81 %. A pod restarted. Disk 60 % full. CPU 82 %.', do: { met: { idle: 'shake', tone: 'amber' }, log: { idle: 'shake' }, tr: { idle: 'shake' }, ann: { idle: 'shake' } } },
        { t: 'Ann switches the phone off', p: 'And at 3:40, the real alarm comes.', do: { ann: { idle: '', x: -4.6 }, ship: { idle: 'shake', tone: 'red' } }, pop: ['amber', 'Alarm fatigue', 'Whoever is woken five times for nothing no longer hears the sixth.', 1, 'With three signals'] }
      ] }
    ]
  });

  KT3D.lab('parcel-trace-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      web: ['cabinet', { x: -4.5, z: -0.8, s: 0.5, tint: 'teal', tag: 'website' }], api: ['cabinet', { x: -1.6, z: -0.8, s: 0.5, tint: 'mustard', tag: 'API' }], st: ['cabinet', { x: 1.4, z: -0.8, s: 0.5, tint: 'plum', tag: 'stock' }], pay: ['cabinet', { x: 4.3, z: -0.8, s: 0.5, tint: 'persimmon', tag: 'payment' }],
      box: ['t_box', { x: -4.5, z: 1.1, s: 0.8, tint: 'cream', tag: 'order' }], tag: ['t_flag', { x: -4.5, y: 0.55, z: 1.1, s: 0.55, tint: 'red', vis: 0, tag: 'a81f' }],
      s1: ['t_plank', { x: -4.5, y: 0.05, z: 2.1, s: 1, vis: 0, tag: '8 ms' }], s2: ['t_plank', { x: -1.6, y: 0.05, z: 2.1, s: 1, vis: 0, tag: '20 ms' }], s3: ['t_plank', { x: 1.4, y: 0.05, z: 2.1, s: 1, vis: 0, tag: '1840 ms' }], s4: ['t_plank', { x: 4.3, y: 0.05, z: 2.1, s: 1, vis: 0, tag: '110 ms' }]
    },
    scenes: [
      { tab: 'Without a tag', start: ['One order, four stations', 'It arrived. But it took two seconds.'], steps: [
        { t: 'On its way', p: 'Website, API, stock, payment. Each one writes its own logbook.', do: { box: { x: -1.6, hop: 0.4 } } },
        { t: 'Finished, but slow', p: 'Everybody says: "It was quick with me."', do: { box: { x: 4.3, hop: 0.4 }, web: { idle: 'shake' }, api: { idle: 'shake' }, st: { idle: 'shake' }, pay: { idle: 'shake' } }, pop: ['amber', 'Four logbooks, no connection', 'Which line in "stock" belongs to this order? Nobody can tell.', 1, 'With a tag'] }
      ] },
      { tab: 'With a tag', set: { tag: { vis: 1 } }, start: ['Every order gets a tag', 'The first station invents a number: a81f.'], steps: [
        { t: 'Website: 8 ms', p: 'It notes the time under a81f, and passes the tag on.', do: { s1: { vis: 1 }, box: { x: -1.6, hop: 0.4 }, tag: { x: -1.6, hop: 0.4 } } },
        { t: 'API: 20 ms', p: 'The same number, its own time.', do: { s2: { vis: 1 }, box: { x: 1.4, hop: 0.4 }, tag: { x: 1.4, hop: 0.4 } } },
        { t: 'Stock: 1840 ms!', p: 'Here it was lying about. It was waiting for a lock.', do: { s3: { vis: 1, tone: 'red', idle: 'shake' }, st: { tone: 'red' }, box: { idle: 'shake' } } },
        { t: 'Payment: 110 ms', p: 'Put together, the four times give the whole story. Now it is clear where to look.', do: { s3: { idle: '' }, box: { x: 4.3, hop: 0.4, idle: '' }, tag: { x: 4.3, hop: 0.4 }, s4: { vis: 1 } } }
      ] },
      { tab: 'A torn tag', set: { tag: { vis: 1 }, s1: { vis: 1 }, box: { x: -1.6 } }, start: ['One station forgets to pass it on', 'The API is old and does not know the header traceparent.'], steps: [
        { t: 'The tag stays behind', p: 'The order travels on without a number.', do: { tag: { x: -2.4, tone: 'red', idle: 'shake' }, box: { x: 1.4, hop: 0.4 } } },
        { t: 'Stock invents a new one', p: 'Now there are two half traces, and nobody knows that they belong together.', do: { s3: { vis: 1, tag: 'b999: 1840 ms' } }, pop: ['red', 'The trace is torn', 'Every service has to pass the header on, even one that does not measure anything itself.', 1, 'With a tag'] }
      ] }
    ]
  });
})();
