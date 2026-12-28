/* Tools inside the lessons of chapter 13 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('choose-relational', {
    kind: 'stack',
    crits: [['safe', 'Keeps data right', 'Rules and transactions'], ['more', 'Can do more', 'Loose data, search, maps, vectors'], ['host', 'Run by others', 'Do many hosts offer it, with backups?'], ['cost', 'Cheap', 'Licence and running'], ['known', 'Known by many', 'People and answers']],
options: [
  { id: 'pg', n: 'PostgreSQL', note: 'Open source, very complete', s: { safe: 5, more: 5, host: 5, cost: 5, known: 5 } },
  { id: 'mysql', n: 'MySQL', note: 'Open source, everywhere', s: { safe: 5, more: 3, host: 5, cost: 5, known: 5 } },
  { id: 'mssql', n: 'SQL Server', note: 'Microsoft, licences', s: { safe: 5, more: 4, host: 3, cost: 1, known: 4 } },
  { id: 'sqlite', n: 'SQLite', note: 'One file, inside the program', s: { safe: 5, more: 3, host: 2, cost: 5, known: 4 } }
],
needs: [
  { id: 'many', t: 'The web server and the worker write at the same time, later perhaps on two machines', no: { sqlite: 'It\'s one file on one machine. Only one can write at a time, and a second machine can\'t reach it well.' }, yes: { mysql: 'A server that several can talk to.' } },
  { id: 'money', t: 'All running costs together stay under $150 a month', no: { mssql: 'The licence alone, or the managed version, uses up most of the budget.' }, yes: { pg: 'Free, and offered by many hosts for $15 to $50 for this size.' } }
],
weights: { safe: 0, more: 0, host: 0, cost: 0, known: 0 }, can: ['out', 'weight', 'pick'], why: 'Why this one? What would make MySQL the better choice?',
    goals: [
      { t: 'Two fall out because of a need', f: function (s, h) { return (h.needsDone); } },
      { t: 'The weight "Keeps data right" is 4 or 5', f: function (s, h) { return (h.weight('safe') >= 4); } },
      { t: 'One of the other two is chosen, with a reason of at least twelve words', f: function (s, h) { return (h.pick && h.left.includes(h.pick) && h.why >= 12); } }
    ],
    ask: [
      { q: 'And Paul\'s front desk program, which has to go on without internet?', options: [['An Excel file', 'Without rules, and closed as soon as somebody else has it open.'], ['Also PostgreSQL, on his computer', 'A server program that somebody has to look after, for one user.'], ['SQLite: one file inside the program, without a server', 'Exactly what it\'s made for. The changes are sent later.']], answer: 2 }
    ],
    hint: 'SQLite fails because two programs write at the same time. SQL Server fails because of the money.',
    solution: `out sqlite many
out mssql money
weight safe 5
weight more 3
weight host 4
weight cost 4
weight known 3
pick pg
why text It keeps the rule of one booking per slot itself and can search in text later. If our host only offered MySQL, that would be just as good.`
  });

  DESK.lab('decision-three', {
    kind: 'doc',
    title: 'Decision 9: where the data live',
facts: '<b>What you know</b><ul><li>60 visits and 300 photos a week. Rows: tiny. Photos: about <b>62 GB a year</b>.</li><li>Never two bookings for one slot. Kofi looks after it alone. EU. Photos gone after <b>12 months</b>.</li><li>Managed PostgreSQL: about <b>$30 a month</b>. Object storage: about <b>$2</b>.</li><li>Looked at: MySQL (just as possible), MongoDB (weaker for links and rules), photos in the database (backups would get huge).</li><li>Desk: SQLite, today and tomorrow. Three times a day only for the desk. If both have changed the same visit, Paul decides.</li><li>At most <b>one hour</b> of data may get lost. Restoring is tried out every quarter.</li></ul>',
parts: [
  { id: 'ctx', label: 'Situation', rows: 3, need: [[{ number: true }, 'How much is it?'], [['never', 'must not', 'at most one'], 'What may never go wrong']] },
  { id: 'dec', label: 'Decision', rows: 3, need: [[{ all: [['postgresql', 'postgres'], ['object storage', 'file storage'], ['sqlite']] }, 'All three storages'], [['truth', 'counts'], 'Which one has the truth']] },
  { id: 'off', label: 'Without internet', hint: 'What happens at the desk, and when both have changed something?', rows: 3, need: [[['three', '3'], 'The times kept for the desk'], [['paul'], 'Who decides if both have changed it']] },
  { id: 'back', label: 'Getting it back', rows: 2, need: [[['hour'], 'How much may get lost'], [['quarter', 'three months', 'every'], 'How often it\'s tried out']] },
  { id: 'alt', label: 'Also looked at', rows: 2, need: [[['mysql', 'mongo'], 'At least one other database'], [['but', 'because', 'weaker', 'possible'], 'With a reason']] }
],
check: ['Paul would agree to the part without internet', 'There\'s exactly one place with the truth'],
    solution: `ctx: 60 visits and 300 photos a week, that's few rows and about 62 GB of photos a year. There may never be two bookings for one slot.
dec: Managed PostgreSQL in the EU holds the truth. Photos are in an object storage and are deleted after 12 months. The desk has a small copy in SQLite.
off: Three times a day are given away only by the desk. If both sides have changed the same visit, Paul sees both and decides.
back: At most one hour may get lost. We try out the restore every quarter.
alt: MySQL would have been just as possible. MongoDB is weaker with links and rules between tables.`
  });
})();
