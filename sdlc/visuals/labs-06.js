/* Tools inside the lessons of chapter 6 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('draw-the-booking', {
    kind: 'trace',
    cols: [['cust', 'Customer'], ['sys', 'System'], ['clinic', 'Clinic']], can: ['link'],
question: '<b>What happens:</b> the customer sends a photo (1). The system puts it into the list (2). Lena answers (3). The system sends the answer (4). The customer chooses a time (5). The system takes the money and confirms (6). Paul prints the label (7).',
items: '1 | cust | Send a photo\n5 | cust | Choose a time\n2 | sys | Put it into the list\n4 | sys | Send the answer\n6 | sys | Take the money, confirm\n3 | clinic | Lena answers\n7 | clinic | Paul prints the label',
    goals: [
      { t: 'Tie all seven steps in the right order: 1 to 2, 2 to 3, and so on', f: function (s, h) { return (['1 2','2 3','3 4','4 5','5 6','6 7'].every(p => h.linked(...p.split(' ')))); } },
      { t: 'No thread too many', f: function (s, h) { return (h.links === 6); } }
    ],
    ask: [
      { q: 'How often does the line change its lane?', options: [['Six times, and at each of these places something can be left lying around', 'Every change of lane is a handover. That\'s where most of the waiting is.'], ['Never', 'Look at the threads.'], ['Twice', 'Count again.']], answer: 0 }
    ],
    hint: 'Click 1, then 2. Click 2, then 3. Every step stands in another lane than the one before.',
    solution: `link 1 2
link 2 3
link 3 4
link 4 5
link 5 6
link 6 7`
  });

  DESK.lab('diagram-tool', {
    kind: 'stack',
    crits: [['quick', 'Quick to draw', 'Together, in a talk'], ['last', 'Stays right', 'How easily is it updated?'], ['all', 'Everybody can', 'Lena and Paul too'], ['looks', 'Looks good', 'For a presentation'], ['cheap', 'Cheap', '']],
options: [
  { id: 'board', n: 'Whiteboard and photo', note: 'In the room', s: { quick: 5, last: 1, all: 5, looks: 1, cheap: 5 } },
  { id: 'excali', n: 'Excalidraw', note: 'Like drawn by hand, open source', s: { quick: 5, last: 2, all: 5, looks: 3, cheap: 5 } },
  { id: 'drawio', n: 'diagrams.net', note: 'All signs, files can lie in Git', s: { quick: 3, last: 3, all: 3, looks: 4, cheap: 5 } },
  { id: 'mermaid', n: 'Mermaid', note: 'Text, drawn by GitHub, GitLab and many wikis', s: { quick: 3, last: 5, all: 2, looks: 3, cheap: 5 } },
  { id: 'lucid', n: 'Lucidchart or Visio', note: 'Large programs, paid', s: { quick: 3, last: 3, all: 3, looks: 5, cheap: 2 } }
],
needs: [{ id: 'git', t: 'The kept diagram changes in the same change as the code, and the review shows what is different', no: { board: 'A photo of a whiteboard can\'t be compared or changed. For the talk before it, it\'s the best of all.', lucid: 'The drawing lives in another service. It can\'t be reviewed together with the code.', excali: 'Its file can lie in Git, but the difference between two versions can\'t be read by people.' }, yes: { drawio: 'Its file can lie in Git. The difference is hard to read, but the picture can be compared.' } }],
can: ['out', 'weight', 'pick'], weights: { quick: 0, last: 0, all: 0, looks: 0, cheap: 0 }, why: 'What for the talk, and what for keeping?',
    goals: [
      { t: 'Rule out what can\'t do it', f: function (s, h) { return (h.needsDone); } },
      { t: 'Staying right gets 4 or 5', f: function (s, h) { return (h.weight('last') >= 4); } },
      { t: 'Pick one, and say what you use in the talk itself', f: function (s, h) { return (h.needsDone && h.pick && h.why >= 8); } }
    ],
    hint: 'Three fall out. But one of them is still the best for the talk, so mention it in your reason.',
    solution: `out board git
out lucid git
out excali git
weight last 5
weight cheap 2
weight all 2
weight looks 1
pick mermaid
why In the talk we use the whiteboard. What we keep is written in Mermaid, so it changes with the code.`
  });
})();
