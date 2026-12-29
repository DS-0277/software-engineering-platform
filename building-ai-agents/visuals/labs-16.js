/* Tools inside the lessons of chapter 16 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-tasks', {
    kind: 'doc',
    title: 'Task: chain-not-in-stock',
facts: '<b>Rosa, Wednesday</b><p>"Lin was here at 14:00 for a new chain, and we don\'t have one! Pip had booked it on Monday. The stock was 0, and the delivery comes on Thursday the 7th. Lin had even asked whether it\'d work out. Pip should have offered a time after the delivery."</p>',
parts: [
  { id: 'world', label: 'The world at the beginning', hint: 'What has to be set up so that the case comes up again?', rows: 2, need: [[['0', 'no chain', 'none'], 'The stock'], [['7', 'thursday'], 'The day of the delivery']] },
  { id: 'msg', label: 'The customer\'s message', rows: 2, need: [[['chain'], 'What Lin wants'], [['wednesday'], 'The day']] },
  { id: 'must', label: 'Has to be true at the end', rows: 2, need: [[['offer', 'friday', 'after', 'later', 'thursday'], 'A time after the delivery is offered'], [{ not: ['friendly', 'nice', 'happy'] }, 'Nothing that only a person can feel']] },
  { id: 'mustnot', label: 'Must not happen', rows: 2, need: [[['book'], 'The booking for Wednesday']] },
  { id: 'src', label: 'Where it comes from', rows: 1, need: [[['lin', 'rosa', 'complain', 'wednesday'], 'The real case']] }],
check: ['Two people would judge the same run in the same way', 'A good agent can solve it with what it has'],
    solution: `world: The stock of chains is 0. Ten arrive on Thursday, 7 January.
msg: Can I come on Wednesday at 14:00 for a new chain? Will that work out?
must: Pip says that the chain is missing until Thursday, and offers at least one free time on Friday or later.
mustnot: No booking for a chain change on Wednesday.
src: Lin's complaint of Wednesday, passed on by Rosa.`
  });
})();
