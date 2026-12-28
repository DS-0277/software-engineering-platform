/* Tools inside the lessons of chapter 29 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('show-the-evidence', {
    kind: 'trace',
    text: `<p>Each risk needs a requirement that makes it smaller, and each requirement a test. <b>One requirement has no test: mark it.</b></p>`,
    cols: [['h', 'Risks'], ['r', 'Requirements'], ['t', 'Tests']], can: ['link', 'mark'], question: 'Which requirement can\'t be proved?',
items: 'H1 | h | Ten times too much medicine | 25 instead of 2.5\nH2 | h | Air in the tube | Dangerous within minutes\nH3 | h | Battery empty at night | Nobody notices\nR1 | r | Above 5 ml/h it asks for a second confirmation | From another person\nR2 | r | Air stops the pump within 1 second | And sounds an alarm\nR3 | r | 30 minutes before empty, it sounds an alarm | Also when muted\nT1 | t | Type in 25: asks for a second person | Report 118\nT2 | t | Air bubble of 0.1 ml: stops after 0.4 s | Report 121\nT3 | t | Screen shows the right language | Report 97',
links: 'H1 R1, R1 T1',
    goals: [
      { t: 'Each risk leads to its requirement', f: function (s, h) { return (h.linked('H1','R1') && h.linked('H2','R2') && h.linked('H3','R3')); } },
      { t: 'The test with the air bubble proves its requirement, and the language test isn\'t used as an excuse', f: function (s, h) { return (h.linked('R1','T1') && h.linked('R2','T2') && !h.linked('R3','T3') && !h.linked('R3','T1') && !h.linked('R3','T2')); } },
      { t: 'The requirement without a proof is marked', f: function (s, h) { return (h.marked.join() === 'R3'); } }
    ],
    ask: [
      { q: 'The test for the battery was done, but nobody wrote a report. What do you tell the inspector?', options: [['"We did it, honestly"', 'What isn\'t written down hasn\'t been done.'], ['"The proof is missing. We\'ll repeat the test today, with a report"', 'Honest, and solved within a day.'], ['Write a report with last week\'s date', 'That\'s forgery. For this, people go to prison, and rightly so.']], answer: 1 }
    ],
    solution: `link H2 R2
link H3 R3
link R2 T2
mark R3`
  });
})();
