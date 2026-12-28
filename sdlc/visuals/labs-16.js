/* Tools inside the lessons of chapter 16 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('move-it-or-not', {
    kind: 'board',
    text: `<p>Work through the tickets: what's ready goes to <code>Ready</code>. What's really done goes to <code>Done</code>. What isn't stays where it is.</p>`,
    cards: `PC-31 | Email the day before the visit | story | 3 | Ideas | | text=For all customers with a visit. Accepted: goes out at 9:00 the day before, with time and address. The email service is set up.
PC-32 | Make it better | story | 5 | Ideas | | text=Rosa said in the corridor that the start page could be better.
PC-33 | Statistics | story | 13 | Ideas | | text=Omar wants all kinds of numbers. Some examples are there.
PC-34 | Label with a barcode | story | 3 | Ideas | | text=For Paul. Examples exist. We're still waiting for the printer that's to be bought.
PC-35 | Double tap on Book makes two bookings | bug | 2 | Ideas | | text=Steps, expected and actual result are written down. Happens on every phone.
PC-21 | Photo gets smaller before sending | story | 3 | In progress | Jonas | text=Tests are there, pipeline green. Review by Priya, tried with keyboard and large text. Live since yesterday, Noor has seen it.
PC-22 | Choose a time | story | 5 | In progress | Priya | text=Works on my computer. The review is still open.
PC-23 | Cancel for free until 24 hours before | story | 3 | In progress | Jonas | text=Tests green, reviewed, tried with keyboard. Behind a switch, live. Noor has seen it with her own account.
PC-24 | List for Lena | story | 5 | In progress | Priya | text=Everything finished except the tests. They'll come next week.
PC-25 | Text for the confirmation | task | 1 | In progress | You | text=Reviewed by Hana, live, Noor has seen it. No code involved, only text.`,
    columns: 'Ideas | Ready | In progress | Done', can: ['move'], fields: [],
    goals: [
      { t: 'The two tickets that are ready, and only those, are in Ready', f: function (s, h) { return (h.in('Ready').slice().sort().join() === 'PC-31,PC-35'); } },
      { t: 'The three that are really done, and only those, are in Done', f: function (s, h) { return (h.in('Done').slice().sort().join() === 'PC-21,PC-23,PC-25'); } }
    ],
    ask: [
      { q: 'Priya: "The tests for PC-24 will come next week, can\'t we count it as done?" What do you say?', options: [['Yes, it\'s nearly done', 'Nearly done is not done. Next week something else will be more important.'], ['No. We\'ve agreed: done includes the tests. Shall we write them together this afternoon?', 'The rule stays, and you help.'], ['Yes, but don\'t tell Noor', 'Then nobody can rely on the board.']], answer: 1 }
    ],
    hint: 'Ready: known person, conditions, 5 points at most, waiting for nothing. Done: every one of the four points.',
    solution: `move PC-31 to Ready
move PC-35 to Ready
move PC-21 to Done
move PC-23 to Done
move PC-25 to Done`
  });

  DESK.lab('code-home', {
    kind: 'stack',
    text: `<p><b>Little Oak:</b> four people, one repository, tickets included. Kofi has four hours a month and doesn't want another server. Two outside testers must be able to report something.</p>`,
    from: 'code', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'nosrv', t: 'Somebody else runs it: no server for Kofi', no: { forgejo: 'It\'s made for your own server. Another machine for Kofi.' } },
  { id: 'jira', t: 'Tickets are included, without buying a second program', no: { bitbucket: 'Its strength is the connection to Jira, and you\'d buy that as well.' } }
],
weights: { ease: 0, all: 0, self: 0, people: 0, fit: 0 },
    goals: [
      { t: 'Two fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Known to people" and "Easy to begin" count at least 4, "In your own building" at most 1', f: function (s, h) { return (h.weight('people') >= 4 && h.weight('ease') >= 4 && h.weight('self') <= 1); } },
      { t: 'Choose, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'github' && h.why >= 8); } }
    ],
    hint: 'For four people without a server, the last question is: which one do most people already know?',
    solution: `out forgejo nosrv
out bitbucket jira
weight people 5
weight ease 5
weight fit 4
weight all 3
weight self 0
pick github
why text Testers and new colleagues already know it, tickets and pipelines are included, and nobody needs a server.`
  });
})();
