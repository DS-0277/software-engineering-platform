/* Chapter 25: closing a project. */
(function () {
  'use strict';
  var S = SITE, j = function (q, a, o, more) { var r = { q: q, options: o, answer: a }; Object.keys(more || {}).forEach(function (k) { r[k] = more[k]; }); return r; };
  KT3D.lab('handing-over-the-keys-3d', {
    set: 'cafesite', view: { dist: 14.4, pitch: 0.46, y: 0.9, z: 0.6 }, actors: S.mix(S.cafe(-1.2, -0.7, 0.92, 7), {
      tom: ['ben', { x: -4.7, z: 1.6, s: 0.8, ry: 0.7, tag: 'Tom', tone: 'mustard', info: ['Tom', 'Has built the café. On Monday, he begins at the next site.'] }], ida: ['cleo', { x: 1.7, z: 1.0, s: 0.8, ry: -0.5, tag: 'Ida', tone: 'teal', info: ['Ida', 'Will run the café.'] }],
      oven: ['oven', { x: 3.6, z: 0.4, s: 1.1, tag: 'oven', tone: 'persimmon', info: ['The oven', 'The filter has to be cleaned every week.'] }], doc: ['t_letter', { x: -2.4, z: 2.6, s: 1.0, tint: 'mustard', tag: 'papers', tone: 'mustard', info: ['The papers', 'Guarantees, instructions, plans, emergency numbers.'] }],
      seal: ['t_seal', { x: 0.2, z: 3.1, s: 1.0, tint: 'moss', vis: 0, info: ['Acceptance', 'Date, signature, three things that are still open.'] }], phone: ['t_phone', { x: 4.6, z: 2.7, s: 1.0, tint: 'lake', tag: 'phone', tone: 'lake', info: ['The phone', 'Whom does Ida ring on Saturday at eight?'] }] }),
    scenes: [
      { tab: 'Handed over', start: ['Thursday, the day before the last', 'The café\'s built. Now it has to become Ida\'s.'], steps: [
        { t: 'Ida does it', p: 'She switches the oven on, cleans the filter, switches it off. Tom stands beside her, and says <b>nothing</b>. That\'s the hard part.', do: { tom: { x: 2.7, z: 1.9, ry: 0.4 }, oven: { tint: 'moss', hop: 0.3, tag: 'Ida can do it', tone: 'moss' } } },
        { t: 'Everything in one place', p: 'Guarantees, plans, emergency numbers: one folder beside the fuse box. Milo has to find the water tap with it. 40 seconds.', do: { doc: { x: 0.9, z: 2.3, tint: 'moss', tag: 'one folder', tone: 'moss' }, oven: { tag: '' } } },
        { t: 'Accepted, with a list', p: 'Rosa signs. On it: the hood by 20 May, the lamp in the toilet, the plans. Nobody\'s pretending.', do: { seal: { vis: 1, x: -1.4, hop: 0.4, tag: 'accepted, 3 open', tone: 'moss' }, doc: { tag: '' } } },
        { t: 'Help with an end', p: '"Until 11 June, ring me at any time. After that, Ida decides whom to ring." On Saturday at eight, it rings. A fuse. Two minutes.', do: { phone: { tint: 'moss', hop: 0.3, tag: 'help until 11 June', tone: 'moss' }, ida: { idle: 'nod' } } }
      ] },
      { tab: 'Only built', start: ['The same Thursday', 'The café\'s built. Tom\'s in a hurry, the next site is waiting.'], steps: [
        { t: 'The key on the table', p: '"It\'s all finished, it\'s all simple. All the best!" The papers are still in Tom\'s van.', do: { doc: { vis: 0 }, tom: { x: -5.4, z: 2.6, tag: '' }, ida: { idle: 'bob' } } },
        { t: 'Saturday, 8:00', p: 'The oven beeps, and stays cold. On the display: F07. 14 guests are waiting for their croissants.', do: { oven: { tint: 'red', tag: 'F07?', tone: 'red', idle: 'shake' } } },
        { t: 'Nobody answers', p: 'Tom\'s number is switched off at the weekend. Nobody knows where the instructions are.', do: { phone: { tint: 'red', tag: 'nobody answers', tone: 'red', idle: 'shake' }, ida: { idle: 'shake', tag: '' } }, pop: ['red', 'Flow broken: built, but never handed over', 'F07 means "clean the filter". That takes three minutes, if somebody has shown you once.', 0, 'Hand it over properly'] }
      ] }
    ]
  });
  BENCH.judge('notes-into-action', { word: 'Note', items: [
    j('"The wood came a week late."', 1, [['Omar has to be more careful', 'That\'s blame with a friendly face.'], ['Line in the ordering template: "Ask for confirmation 10 days beforehand"', 'The next person will come across it, whether they were there or not.'], ['Mention it in the final report', 'Page 14. Good night.']]),
    j('"The trial opening saved us!"', 2, [['Be glad', 'Do that too. But what about next time?'], ['Praise Milo', 'Yes. And?'], ['Put it into the template: trial opening two weeks before every opening', 'Good things have to be kept, too. They get lost just as easily.']]),
    j('"We should communicate better."', 0, [['Ask: "When exactly did somebody not know something?"', 'It turns out: about the wind on Thursday, nobody told the crane. Now you can change something.'], ['Write it down like that', 'It\'s been on every list since 1974.'], ['More meetings', 'You don\'t even know yet what was missing.']]),
    j('"The neighbours complained twice about noise."', 1, [['Unavoidable', 'The first time, perhaps.'], ['Template letter to the neighbours, sent a week before noisy work. Ida keeps it', 'Ready to use, with a name on it.'], ['Build more quietly', 'With a circular saw?']]),
    j('"Our estimates were 15% too low on average."', 2, [['Everybody adds 15% in secret from now on', 'And then the project manager adds 15%, and Rosa takes 20% off.'], ['Estimate more exactly', 'Nobody estimates inexactly on purpose.'], ['Put the real durations into the table that the next estimate starts from', 'Then next time you\'ll have facts instead of a feeling.']]),
    j('32 more notes are on the wall. What now?', 0, [['Choose three, with a name and a date. Photograph the rest', 'Three changes that happen beat 38 that don\'t.'], ['Assign all of them', 'And in two weeks, not one has been done.'], ['Vote on which is the nicest', 'Voting is good. For the most important, though.']])
  ], end: 'Who changes what, where, by when? If the "where" is missing, it\'s only a note.' });
})();
