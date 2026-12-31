/* Tools inside the lessons of chapter 30 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('poster-path', {
    kind: 'flow',
    flow: `start start "Picture made with AI"
person ask "Real person recognisable?"
style ask "In the style of a living artist?"
tool ask "Does the tool's licence allow it?"
stop end "Don't use it"
label screen "Label it as made with AI"
ok end "Hang it up"
start > person
person > stop "yes, without consent"
style > stop "yes"
tool > stop "no"
label > ok`,
    add: false,
    goals: [
      { t: 'Without a recognisable person, it goes on to the question about the style', f: function (s, h) { return (h.link('person', 'style')); } },
      { t: 'If it\'s not in the style of an artist, it goes on to the licence', f: function (s, h) { return (h.link('style', 'tool')); } },
      { t: 'If the licence allows it, it\'s labelled before it\'s hung up', f: function (s, h) { return (h.link('tool', 'label') && !h.link('tool', 'ok')); } },
      { t: 'Every way ends somewhere', f: function (s, h) { return (h.dead.length === 0 && h.reach('start', 'ok') && h.reach('start', 'stop')); } }
    ],
    solution: `person > style "no"
style > tool "no"
tool > label "yes"`
  });
})();
