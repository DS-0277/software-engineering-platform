/* Chapter 7: Power Query. */
(function () {
  'use strict';
  var G = GREENHOUSE, W = G.names('w', 6), DIRT = ['', 'mustard', '', 'red', 'mustard', ''], X0 = -4.7;
  function drops(x, fn) { return G.set('w', 6, function (i) { return Object.assign({ x: x + (i % 2) * 0.42, z: -0.55 + Math.floor(i / 2) * 0.55 }, fn ? fn(i) : {}); }); }
  KT3D.lab('watering-line-3d', {
    set: 'pottingshed', view: { dist: 13.4, pitch: 0.5, y: 0.7, z: 0.2 },
    actors: G.mix(G.each(W, function (n, i) { return ['t_dot', { x: X0 + (i % 2) * 0.42, z: -0.55 + Math.floor(i / 2) * 0.55, tint: DIRT[i] || 'lake', s: 1.1, info: ['A row of the file', i === 3 ? 'A test order that doesn\'t belong here.' : DIRT[i] ? 'The shop is written wrong.' : 'A good row.'] }]; }), {
      pipe: ['t_line', { x: -5.2, y: 0.12, z: 0, sx: 10.4, sy: 3, sz: 3, tint: 'oak' }],
      src: G.at('t_tank', -4.6, -2.1, 'lake', 'file: June', ['Source', 'The file as the till wrote it. The query only reads it.'], { s: 0.85 }),
      s1: G.at('t_gate', -1.9, 0, 'persimmon', 'no tests', ['Step 1', 'Lets everything through except test orders.'], { s: 0.95, ry: 1.57 }),
      s2: G.at('t_sieve', 0.8, 0, 'teal', 'right names', ['Step 2', 'Corrects the names of the shops.'], { s: 0.95 }),
      bed: G.at('t_bed', 4.1, 0, 'moss', 'report', ['Load', 'The clean table that the report reads.'], { s: 0.95 }),
      you: ['bot', { x: 1.6, z: 2.5, s: 0.62, ry: 3.4, tag: 'you' }]
    }),
    scenes: [
      { tab: 'June', start: ['The pipe is laid once', 'On the left stands the file of June. Yellow drops have a wrong shop name, the red one is a test order.'], steps: [
        { t: 'Step 1: no tests', p: 'The gate knows one rule: test orders stay outside. The red drop is held back.', do: G.mix(drops(-0.9, function (i) { return i === 3 ? { x: -2.7, z: 1.5, tag: 'test', tone: 'red' } : {}; }), { s1: { idle: 'glow' } }) },
        { t: 'Step 2: right names', p: 'The sieve corrects "Harbor Str." to "Harbour Street". The yellow drops come out blue.', do: G.mix(drops(1.9, function (i) { return i === 3 ? { x: -2.7, z: 1.5 } : { tint: 'lake' }; }), { s1: { idle: '' }, s2: { idle: 'glow' } }) },
        { t: 'Load', p: 'Five clean rows arrive in the report. The tank with the original is still as full as before.', do: G.mix(drops(3.7, function (i) { return i === 3 ? { x: -2.7, z: 1.5 } : { y: 0.3 }; }), { s2: { idle: '' }, bed: { idle: 'glow' }, src: { tag: 'file: unchanged' } }) }
      ] },
      { tab: 'July', set: { src: { tag: 'file: July', tint: 'teal' } }, start: ['One month later', 'New water in the same pipe. You do nothing but click <b>Refresh</b>.'], steps: [
        { t: 'Refresh', p: 'The new rows run through the same two stations. Nobody has to remember what was done in June.', do: G.mix(drops(1.9, function (i) { return i === 3 ? { x: -2.7, z: 1.5, tag: 'test', tone: 'red' } : { tint: 'lake' }; }), { you: { arm: [0, 1.4], tag: 'refresh' } }) },
        { t: 'Done in seconds', p: 'The report shows July. By hand it would have been two hours again.', do: G.mix(drops(3.7, function (i) { return i === 3 ? { x: -2.7, z: 1.5 } : { y: 0.3 }; }), { bed: { tag: 'report: July', idle: 'glow' } }) }
      ] },
      { tab: 'By hand', set: { s1: { vis: 0, tag: '' }, s2: { vis: 0, tag: '' }, pipe: { vis: 0 } }, start: ['Without a pipe', 'You carry the water in a bucket and pick out the dirt by hand.'], steps: [
        { t: 'It works, once', p: 'You remove the test and correct two names. The report is right.', do: drops(3.7, function (i) { return i === 3 ? { x: -2.7, z: 1.5, tag: 'test', tone: 'red' } : { tint: 'lake', y: 0.3 }; }) },
        { t: 'In July you are on holiday', p: 'Milo does it. He knows nothing of the test order.', do: G.mix(drops(3.7, function (i) { return i === 3 ? { x: 4.12, z: 0, y: 0.3, tag: 'test' } : { y: 0.3, tint: DIRT[i] || 'lake' }; }), { you: { vis: 0, tag: '' }, bed: { idle: 'shake' } }), pop: ['red', 'Flow broken: the steps were only in your head', 'What isn\'t written down can\'t be repeated, checked or handed over.', 0, 'Lay the pipe'] }
      ] }
    ]
  });
  KTLAB.clinic('refresh-detective', [
    { code: 'The column \u2018amount\u2019 of the table wasn\'t found.', error: 'Expression.Error', options: ['The file is damaged', 'Click the step before: is the column missing, or has it got another name?', 'Delete the step'], answer: 1, fixed: 'Table.RenameColumns(Source, {{"total", "amount"}}, MissingField.Ignore)', why: 'By far the most common message. Somebody renamed a column at the source or in an earlier step.' },
    { code: 'We couldn\'t convert to Number.\nValue: n/a', error: 'DataFormat.Error', options: ['Decide what "n/a" means, then turn it into null', 'Delete the column', 'Change the type back to text'], answer: 0, fixed: 'Table.ReplaceErrorValues(Typed, {{"amount", null}})', why: 'The message names the value. With text, nobody could calculate any more.' },
    { code: 'Could not find file \u2018C:\\Users\\milo\\Desktop\\sales.csv\u2019.', error: 'DataSource.Error', options: ['Save the file on your own desktop', 'Write the data into the query', 'Put the file in a shared place, and the path into a parameter'], answer: 2, fixed: 'File.Contents(folder & "sales.csv")', why: 'The query looks on the desktop of Milo. Everyone else gets this message.' },
    { code: 'We cannot apply operator & to types Text and Number.', error: 'Expression.Error', options: ['Turn the number into a text: Text.From([line])', 'Use + instead', 'Put the number in quotation marks'], answer: 0, fixed: '"A-" & Text.From([line])', why: 'M never converts by itself. You have to say it.' },
    { code: 'Token Comma expected.', error: 'Expression.SyntaxError', options: ['The file has a wrong separator', 'A comma is missing between two steps of the code', 'Too many columns'], answer: 1, fixed: 'Source = ...,\nTyped = ...', why: 'After every step stands a comma, except after the last one before "in".' },
    { code: 'The refresh worked. 1,300 rows.\nLast month: 650 rows.', error: 'no message', options: ['Sales have doubled', 'Refresh again', 'Look for a file or a key that is there twice'], answer: 2, fixed: 'Check: one row per file, with rows and total', why: 'No message doesn\'t mean no mistake. Exactly twice as many rows is hardly ever a good month.' }
  ]);
})();
