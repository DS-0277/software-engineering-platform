/* Tools inside the lessons of chapter 11 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('double-order', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'Twenty chains', cause: 'nokey', run: `user: Please order ten chains. (Rosa)
call: order_part {"part": "chain", "quantity": 10}
result: ERROR: No answer after 30 seconds.
call: order_part {"part": "chain", "quantity": 10} ##! Ordered again without a number :: The first order had been accepted, only the reply got lost. For the supplier, these are two orders by two different people.
result: {"order": "O-302"}
say: Ten chains are ordered.` },
  { id: 'b', t: 'Ten chains', cause: 'fine', run: `user: Please order ten chains. (Rosa)
call: order_part {"part": "chain", "quantity": 10, "key": "run-4480-order-1"}
result: ERROR: No answer after 30 seconds.
call: order_part {"part": "chain", "quantity": 10, "key": "run-4480-order-1"} ##? The same number: the supplier recognises the order.
result: {"order": "O-301", "note": "already accepted at 9:02"}
say: Ten chains are ordered, number O-301.` },
  { id: 'c', t: 'A number, and still twenty', cause: 'newkey', run: `user: Please order ten chains. (Rosa)
call: order_part {"part": "chain", "quantity": 10, "key": "7f3a"}
result: ERROR: No answer after 30 seconds.
call: order_part {"part": "chain", "quantity": 10, "key": "c81e"} ##! A new number for the same order :: The number was made up freshly for every attempt. It has to be fixed BEFORE the first attempt, and saved.
result: {"order": "O-303"}
say: Ten chains are ordered.` }],
causes: { nokey: 'Repeated without a number', newkey: 'A new number for each attempt', model: 'The model misunderstood the job', fine: 'Nothing, this run is fine' }
  });

  DESK.lab('shift-note', {
    kind: 'doc',
    title: 'Progress note, run 4490, spring rush',
facts: '<b>What happened in 61 steps</b><ul><li>Repairs last spring: 212, half of them chains. Took three attempts, because the export was broken.</li><li>Prices compared: Northwheel $28, Velo Direct $26, but only from 50 pieces.</li><li>Rosa decided on Tuesday: Northwheel, because Velo Direct delivered late twice.</li><li>Ordered: nothing yet. Rosa wants to see the list first.</li><li>Juno can work two extra days in March. Idris hasn\'t answered yet, asked on Wednesday.</li><li>Text for the customers: first draft in the file spring-text.md, Rosa hasn\'t seen it.</li><li>Rosa told a joke about unicycles.</li></ul>',
parts: [
  { id: 'done', label: 'Done, and checked', rows: 3, need: [[['212', 'chain'], 'The numbers from last spring'], [['northwheel'], 'The supplier'], [{ not: ['joke', 'unicycle'] }, 'Without the joke']] },
  { id: 'why', label: 'Decided, and why', rows: 2, need: [[['rosa'], 'Who decided'], [['late', 'velo'], 'The reason, so that nobody starts again with Velo Direct']] },
  { id: 'open', label: 'Open', rows: 3, need: [[['order'], 'Nothing has been ordered yet'], [['idris'], 'Idris hasn\'t answered'], [['draft', 'text', 'spring-text'], 'The text for the customers, and where it is']] },
  { id: 'next', label: 'The next step', hint: 'One, so that the new run can begin at once', rows: 2, need: [[['rosa', 'list'], 'Show Rosa the list'], [{ max: 30 }, 'At most 30 words']] },
  { id: 'careful', label: 'Careful with', rows: 2, need: [[['yes', 'before', 'until', 'approv'], 'No order before Rosa\'s yes']] }],
check: ['Somebody who has read nothing else could begin', 'Nothing in it that nobody needs any more'],
    solution: `done: Last spring: 212 repairs, half of them chains. Prices compared, supplier is Northwheel, $28 a chain. Juno works two extra days in March.
why: Rosa chose Northwheel on Tuesday, because Velo Direct delivered late twice. Their $26 only applies from 50 pieces.
open: The order has not been placed. Idris was asked on Wednesday and has not answered. The text for the customers is a first draft in spring-text.md.
next: Write the list of parts with quantities and show it to Rosa.
careful: No order before Rosa has said yes.`
  });
})();
