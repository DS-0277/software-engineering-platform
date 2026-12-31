/* Tools inside the lessons of chapter 28 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('button-wall', {
    kind: 'wall',
    notes: `a | Continue | mint | website, teal, corners 4
b | CONTINUE | mint | app, teal, corners 0
c | Next > | sky | machine, blue
d | Go on | mint | booking, green
e | Cancel | butter | website, grey text
f | Abort | butter | app, grey frame
g | Never mind | butter | machine, white
h | Delete account | blush | app, red
i | Remove trip | blush | website, orange
j | Void ticket | blush | staff, red
k | More info | peach | website, underlined
l | Details | peach | app, with an arrow`,
    max: 5,
    goals: [
      { t: '"Going forward" is together: four buttons with one job', f: function (s, h) { return (h.same('a b c d') && h.apart('a e')); } },
      { t: '"Not going on" is together', f: function (s, h) { return (h.same('e f g') && h.apart('e h')); } },
      { t: '"Destroying something" is together', f: function (s, h) { return (h.same('h i j') && h.apart('h k')); } },
      { t: '"Reading more" is together', f: function (s, h) { return (h.same('k l')); } }
    ],
    done: 'Twelve buttons, four jobs. So you need four variants, not twelve, and certainly not 23.',
    solution: `a b c d -> Go on
e f g -> Not now
h i j -> Destroy
k l -> Read more`
  });
})();
