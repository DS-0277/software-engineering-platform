/* Tools inside the lessons of chapter 18 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('helper-brief', {
    kind: 'doc',
    title: 'Task for helper 2',
facts: '<b>What the lead knows</b><ul><li>In spring, many need a new chain. We need <b>40 chains CH-11</b> by <b>15 February</b>.</li><li>Helper 1 asks Northwheel, helper 3 looks for new suppliers. Helper 2 is supposed to look at <b>Velo Direct</b>.</li><li>Rosa pays at most <b>$26</b> each.</li><li>In 2025, Velo Direct delivered late.</li><li>Nobody may order anything. Only Rosa does that.</li><li>Rosa will compare the three in a table: price, delivery date, minimum quantity.</li></ul>',
parts: [
  { id: 'goal', label: 'What\'s to be found out', rows: 2, need: [[{ all: ['velo'] }, 'Which supplier'], [{ all: ['40'] }, 'How many'], [['ch-11', 'chain'], 'Which part']] },
  { id: 'why', label: 'What it\'s for', hint: 'So that it can judge what matters', rows: 2, need: [[['15 february', 'february'], 'The date'], [['26'], 'The upper limit']] },
  { id: 'not', label: 'What it must not do', rows: 2, need: [[['order', 'buy'], 'Order nothing'], [['northwheel', 'other suppliers', 'only velo', 'others'], 'Stay out of what the others are doing']] },
  { id: 'back', label: 'What comes back', hint: 'Fields, not prose', rows: 3, need: [[{ all: ['price'] }, 'Price'], [['delivery', 'date'], 'Delivery date'], [['minimum', 'quantity'], 'Minimum quantity'], [['source', 'where', 'link', 'page'], 'Where it found it']] },
  { id: 'gap', label: 'If it finds nothing', rows: 1, need: [[['say so', 'not found', 'unknown', 'empty', 'don\'t guess', 'do not guess'], 'Say so instead of guessing']] }],
check: ['Somebody who only reads this can begin', 'It\'s clear when the task is finished'],
    solution: `goal: Find out from the supplier Velo Direct what 40 chains CH-11 cost.
why: We need them by 15 February for the spring rush. Rosa pays at most $26 each. In 2025 they delivered late, so look for something about that.
not: Don't order anything. Don't look at Northwheel or other suppliers, somebody else is doing that.
back: Price per piece, delivery date, minimum quantity, and the source for each.
gap: Write "not found". Don't guess.`
  });

  DESK.lab('board-day', {
    kind: 'team',
    task: '<b>The board:</b> two tasks change the price list, two change the calendar. If two agents work on the same thing at the same time, one overwrites the other.',
who: [['pip', 'Pip'], ['h1', 'Helper 1'], ['h2', 'Helper 2']], brief: 4, pass: 1,
jobs: [
  { id: 'old', t: 'Read last spring\'s numbers', min: 5, tok: 25 },
  { id: 'pads', t: 'Enter new prices for brake pads', min: 6, tok: 15, on: 'price list' },
  { id: 'chain', t: 'Enter new prices for chains', min: 6, tok: 15, on: 'price list' },
  { id: 'extra', t: 'Enter extra hours in March', min: 5, tok: 12, need: ['old'], on: 'calendar' },
  { id: 'free', t: 'Mark Idris\'s holiday', min: 3, tok: 6, on: 'calendar' },
  { id: 'check', t: 'Check the price list', min: 4, tok: 14, need: ['pads', 'chain'], not: 'chain' }],
    goals: [
      { t: 'Every task has an owner, and nobody gets in anybody\'s way', f: function (s, h) { return (h.done && !h.clash.length); } },
      { t: 'Finished within 17 minutes', f: function (s, h) { return (h.done && !h.clash.length && h.end <= 17); } }
    ],
    hint: 'Two tasks that change the same thing: give them to the same agent.',
    solution: `give old pip
give extra pip
give free pip
give pads h1
give chain h1
give check pip`
  });

  DESK.lab('find-the-gap', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'The order', cause: 'lost', run: `event: Rosa to the lead: "40 chains, but only if they're here by 15 February."
event: Lead to helper: "Find the cheapest price for 40 chains." ##! The date got lost in the handover :: The helper couldn't know. It did exactly what the brief said.
event: Helper to lead: "Velo Direct, $24, delivery in March."
say: Lead to Rosa: "I recommend Velo Direct, $24."` },
  { id: 'b', t: 'The price', cause: 'trust', run: `event: Helper to lead: "A chain costs $2.80. I'm not quite sure."
event: Lead to writer: "A chain costs $2.80." ##! "Not quite sure" has turned into a fact :: On the way, the doubt gets lost. Doubt and source have to be fields of the report.
event: Writer: "New chains only $2.80!"
say: 40 customers get the newsletter.` },
  { id: 'c', t: 'The thanks', cause: 'endless', run: `event: Agent A: "Thanks for the list!"
event: Agent B: "My pleasure! Do you need anything else?" ##! Nobody has said when it's over :: Each of them answers politely, and each answer triggers the next one.
event: Agent A: "No, thank you! Have a nice day!"
event: Agent B: "Thanks, you too! By the way ..."
event: 212 messages later: limit reached` },
  { id: 'd', t: 'The appointment', cause: 'silent', run: `event: Lead to calendar helper: "Book Noor in for Friday."
event: Calendar helper finds Friday full and books Thursday ##! Decided alone and said nothing :: It should have reported "Friday is full" instead of quietly doing something else.
event: Calendar helper: "Booked."
say: Lead to Noor: "See you on Friday!"` }],
causes: { lost: 'A fact got lost on the way', trust: 'A guess was passed on as a fact', endless: 'Nobody knows when it\'s over', silent: 'Changed something and didn\'t say so' }
  });
})();
