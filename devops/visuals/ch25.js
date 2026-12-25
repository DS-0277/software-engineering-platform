/* Chapter 25: platforms, cost and AI. */
(function () {
  'use strict';
  KT3D.lab('harbour-office-3d', {
    set: 'dock', view: { pitch: 0.43 },
    actors: {
      office: ['cabin', { x: -3.9, z: -1.1, s: 0.75, tag: 'harbour office' }], kp: ['keeper', { x: -2.4, z: 0.3, ry: 0.4, tag: 'Dan, platform' }], pile: ['t_bin', { x: -4.4, z: 1.5, s: 1.1, tag: 'tickets', vis: 0 }],
      a: ['ann', { x: 0.4, z: 1.8, ry: -0.6, tag: 'team shop' }], b: ['ben', { x: 2, z: 1.8, ry: -0.6, tag: 'team cakes' }], c: ['cleo', { x: 3.6, z: 1.8, ry: -0.6, tag: 'team finance' }],
      road: ['pier', { x: 1.6, z: 0.1, s: 1.5, vis: 0, tag: 'paved road' }], post: ['signpost', { x: -0.9, z: -0.9, s: 0.8, vis: 0, tag: 'template' }],
      b1: ['t_container', { x: 0.2, y: 0.02, z: -1.4, s: 0.8, tint: 'teal', vis: 0 }], b2: ['t_container', { x: 2, y: 0.02, z: -1.4, s: 0.8, tint: 'plum', vis: 0 }], b3: ['t_container', { x: 3.8, y: 0.02, z: -1.4, s: 0.8, tint: 'mustard', vis: 0 }]
    },
    scenes: [
      { tab: 'With tickets', set: { pile: { vis: 1 } }, start: ['Three teams want to dock', 'Dan knows how everything works. Only Dan.'], steps: [
        { t: 'Everybody queues', p: '"I need a database." "And I a pipeline." "Can you quickly look at my YAML?"', do: { a: { x: -1.2, z: 1.3 }, b: { x: -0.1, z: 1.6 }, c: { x: 1, z: 1.9 }, pile: { idle: 'shake', s: 1.4 } } },
        { t: 'Nine days later', p: 'The first container is standing. The two others have built something themselves in the meantime.', do: { b1: { vis: 1, hop: 0.6 }, b2: { vis: 1, x: 2.6, z: -0.4, ry: 0.5, tone: 'red', tag: 'home-made' }, kp: { idle: 'shake' } }, pop: ['amber', 'Dan is the bottleneck', 'And in the home-made one, probes, limits and alarms are missing. Nobody is to blame for that.', 1, 'With a paved road'] }
      ] },
      { tab: 'With a paved road', set: { road: { vis: 1 }, post: { vis: 1 } }, start: ['Dan has built a road', 'A template, good defaults, a sign. That took three weeks.'], steps: [
        { t: 'Two questions', p: '"What is it called? Who does it belong to?" The rest is created: repository, pipeline, dashboard.', do: { a: { x: 0.2, z: 1.1, idle: 'nod' }, post: { idle: 'glow' }, b1: { vis: 1, hop: 0.6 } } },
        { t: 'All three, on the same day', p: 'Same quality, without asking Dan. He is sitting in the sun and improving the road.', do: { a: { idle: '' }, post: { idle: '' }, b: { x: 2, z: 1.1 }, c: { x: 3.8, z: 1.1 }, b2: { vis: 1, hop: 0.6 }, b3: { vis: 1, hop: 0.9 }, kp: { idle: 'nod' } } },
        { t: 'One improvement, for all', p: 'A new rule: all images are signed. One change in the template, and three teams have it tomorrow.', do: { b1: { tone: 'green' }, b2: { tone: 'green' }, b3: { tone: 'green' } } }
      ] },
      { tab: 'With a fence', set: { road: { vis: 1 }, post: { vis: 1 }, b1: { vis: 1 }, b3: { vis: 1 } }, start: ['"Everybody must use the road!"', 'The team "cakes" needs graphics cards. The road has none.'], steps: [
        { t: 'Stuck', p: 'Not allowed, not foreseen. Please file a request.', do: { b: { idle: 'shake', tone: 'red' }, kp: { idle: 'shake' } }, pop: ['amber', 'A road, not a prison', 'Special cases may leave the road, and look after themselves there. If many do so, extend it.', 1, 'With a paved road'] }
      ] }
    ]
  });
})();
