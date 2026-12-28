/* Tools inside the lessons of chapter 2 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('model-for-the-clinic', {
    kind: 'stack',
    from: 'model', can: ['weight', 'pick'], weights: { early: 0, change: 0, proof: 0, plan: 0, light: 0 },
why: 'Why this one, and what will be harder because of it?',
    goals: [
      { t: 'Being useful early and taking change both count 4 or 5', f: function (s, h) { return (h.weight('early') >= 4 && h.weight('change') >= 4); } },
      { t: 'Proof on paper counts less than both of them', f: function (s, h) { return (h.weight('proof') < h.weight('early') && h.weight('proof') < h.weight('change') && !!h.top); } },
      { t: 'You\'ve picked one and given a reason of at least eight words', f: function (s, h) { return (h.pick && h.why >= 8); } }
    ],
    hint: 'Rosa must be able to use something early, and nobody knows whether photos help. No authority wants to see papers.',
    solution: `weight early 5
weight change 5
weight proof 1
weight plan 2
weight light 4
pick agile
why Short rounds, because nobody knows yet whether photos help. It will be harder to promise the whole scope to Rosa.`
  });
})();
