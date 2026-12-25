/* Chapter 21: configuring machines. */
(function () {
  'use strict';
  KT3D.lab('mend-or-replace-3d', {
    set: 'bay', view: { pitch: 0.42 },
    actors: {
      b1: ['t_boat', { x: -3.6, z: -0.6, s: 1.1, tint: 'teal', tag: 'web-1' }], b2: ['t_boat', { x: -0.3, z: -0.6, s: 1.1, tint: 'teal', tag: 'web-2' }], b3: ['t_boat', { x: 3, z: -0.6, s: 1.1, tint: 'teal', tag: 'web-3' }],
      n1: ['t_boat', { x: -3.6, z: 1.3, s: 1.1, tint: 'persimmon', vis: 0, tag: 'new 1' }], n2: ['t_boat', { x: -0.3, z: 1.3, s: 1.1, tint: 'persimmon', vis: 0, tag: 'new 2' }], n3: ['t_boat', { x: 3, z: 1.3, s: 1.1, tint: 'persimmon', vis: 0, tag: 'new 3' }],
      ann: ['ann', { x: -4.8, z: 1.7, s: 0.95, ry: 0.5, tag: 'Ann' }],
      press: ['press', { x: 5.1, z: 0.4, s: 0.72, vis: 0, tag: 'Packer', info: ['The form', 'Makes an image once. All boats come out of it exactly the same.'] }],
      mould: ['t_box', { x: 5.1, y: 0.25, z: 1.5, s: 0.7, tint: 'mustard', vis: 0, tag: 'image v2' }],
      g1: ['cleo', { x: 1.4, z: 1.9, s: 0.85, vis: 0, tag: 'guest' }]
    },
    scenes: [
      { tab: 'Mending', start: ['Three boats at sea', 'All need the new engine. Ann goes from one to the next.'], steps: [
        { t: 'The first one', p: 'Works. It takes a while, but it works.', do: { ann: { x: -3.6, z: 1, idle: 'nod' }, b1: { tint: 'persimmon', hop: 0.3, tone: 'green' } } },
        { t: 'The second one', p: 'Halfway through, the package server does not answer. The boat now has half an engine.', do: { ann: { x: -0.3, z: 1, idle: 'shake' }, b2: { tint: 'mustard', tone: 'red', idle: 'shake', tag: 'web-2: halfway' } } },
        { t: 'The third one', p: 'Works, but this one has had another pump since last year. Nobody remembers why.', do: { ann: { x: 3, z: 1, idle: 'nod' }, b3: { tint: 'plum', hop: 0.3, tag: 'web-3: different' } }, pop: ['red', 'Three boats, three versions', 'The next error will be on only one of them, and hard to find.', 1, 'Replacing'] }
      ] },
      { tab: 'Replacing', set: { press: { vis: 1 }, ann: { x: 3.7, z: 1.9 } }, start: ['Nobody repairs at sea', 'In the dock stands a form. Out of it comes a finished image.'], steps: [
        { t: 'Bake an image', p: 'Engine built in, tested, saved as version 2. The boats at sea have noticed nothing yet.', do: { press: { idle: 'shake' }, mould: { vis: 1, hop: 0.5 }, ann: { idle: 'nod' } } },
        { t: 'Three new boats from it', p: 'In a minute, and all exactly the same.', do: { press: { idle: '' }, ann: { idle: '' }, n1: { vis: 1, hop: 0.4 }, n2: { vis: 1, hop: 0.5 }, n3: { vis: 1, hop: 0.6 } } },
        { t: 'They take over', p: 'When they answer, the guests change over. Then the old ones go.', do: { b1: { vis: 0 }, b2: { vis: 0 }, b3: { vis: 0 }, n1: { z: -0.6, tone: 'green', tag: 'web-1' }, n2: { z: -0.6, tone: 'green', tag: 'web-2' }, n3: { z: -0.6, tone: 'green', tag: 'web-3' } } }
      ] },
      { tab: 'Going back', set: { press: { vis: 1 }, mould: { vis: 1 }, ann: { x: 3.7, z: 1.9 }, b1: { tint: 'persimmon' }, b2: { tint: 'persimmon' }, b3: { tint: 'persimmon' }, n1: { tint: 'teal' }, n2: { tint: 'teal' }, n3: { tint: 'teal' } }, start: ['Version 2 leaks', 'It happens to everybody.'], steps: [
        { t: 'A guest complains', p: 'Water in the boat, in all three.', do: { g1: { vis: 1, idle: 'shake' }, b1: { idle: 'shake', tone: 'red' }, b2: { idle: 'shake', tone: 'red' }, b3: { idle: 'shake', tone: 'red' } } },
        { t: 'The old image is still there', p: 'Version 1 lies on the shelf. No repair, no search.', do: { mould: { tag: 'image v1', tint: 'teal', hop: 0.4 }, n1: { vis: 1, hop: 0.4 }, n2: { vis: 1, hop: 0.5 }, n3: { vis: 1, hop: 0.6 } } },
        { t: 'Exchanged again', p: 'The error is looked for in peace, on a boat in the dock.', do: { b1: { vis: 0 }, b2: { vis: 0 }, b3: { vis: 0 }, n1: { z: -0.6, tone: 'green', tag: 'web-1' }, n2: { z: -0.6, tone: 'green', tag: 'web-2' }, n3: { z: -0.6, tone: 'green', tag: 'web-3' }, g1: { idle: 'nod' } } }
      ] }
    ]
  });
})();
