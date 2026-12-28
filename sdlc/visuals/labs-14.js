/* Tools inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('choose-host', {
    kind: 'stack',
    from: 'host', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'night', t: 'Nobody has to install updates for the operating system or replace a broken machine', no: { vm: 'That would be exactly Kofi\'s evening job.', own: 'And he\'d have to carry it up the stairs too.', k8s: 'Even when it\'s run for you, somebody has to know it well and keep it up to date.' }, yes: { shared: 'The platform does it.', box: 'The host does it.' } },
  { id: 'worker', t: 'A worker runs all the time and takes one job after the other from the queue', no: { fn: 'Functions start for a call and stop again. A worker that runs all the time doesn\'t fit.' }, yes: { box: 'A second container from the same box.', shared: 'Most platforms offer background workers.' } }
],
weights: { ease: 3, cost: 3, big: 3, free: 0, ctrl: 3 }, why: 'What does it hang on? How would you leave again?',
    goals: [
      { t: 'Four fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Little to look after" and "Easy to leave" both count at least 4', f: function (s, h) { return (h.weight('ease') >= 4 && h.weight('free') >= 4); } },
      { t: 'One of the two that are left, with a reason of at least twelve words', f: function (s, h) { return (h.pick && h.left.includes(h.pick) && h.why >= 12); } }
    ],
    ask: [
      { q: 'What do you do in both cases so that you can leave again?', options: [['Nothing, we\'ll stay', 'Until the price is doubled.'], ['Put the program into a container, use an ordinary PostgreSQL, and write down how it\'s set up', 'Then moving takes days instead of months.'], ['Rent everything twice, with two companies', 'Twice the price and twice the work, for something that will probably never happen.']], answer: 1 }
    ],
    hint: 'Three of them give Kofi evening work. One can\'t keep a worker running.',
    solution: `out vm night
out own night
out k8s night
out fn worker
weight ease 5
weight free 4
weight big 1
weight ctrl 1
pick box
why text Kofi only has four hours a month, so others run it. We bring a container and use an ordinary PostgreSQL, so we can move to another host.`
  });

  DESK.lab('question-list', {
    kind: 'doc',
    title: 'Comparison: card payments for Plant Clinic',
facts: '<b>What we need:</b> about <b>60 payments of $25 a week</b>, money back on cancelling, on the web page, in the app and at the desk.<br><br><b>Offers</b> (invented, but typical)<ul><li><b>PayLeaf:</b> 1.5% + $0.25 for each payment. No basic price. Test system, webhooks, data in the EU. Refund free. Fault page: two faults last year, 40 minutes together.</li><li><b>CashRiver:</b> 0.9% + $0.10. Basic price <b>$79 a month</b>, contract for 24 months. Test system on request. No fault page.</li><li><b>CoinCat:</b> 3%. No basic price. Test system good, but customers are sent to another page, and data go to a country without an agreement.</li></ul><p>60 payments a week are about 260 a month, that\'s $6,500.</p>',
parts: [
  { id: 'leaf', label: 'PayLeaf costs us a month', hint: '260 payments: percent plus fixed part', rows: 1, need: [[(t) => /\b16[2-3](\.\d+)?\b/.test(t.replace(/,/g, '')), '1.5% of $6,500, plus 260 times $0.25']] },
  { id: 'river', label: 'CashRiver costs us a month', rows: 1, need: [[(t) => /\b16[3-4](\.\d+)?\b/.test(t.replace(/,/g, '')), '0.9% of $6,500, plus 260 times $0.10, plus the basic price']] },
  { id: 'cat', label: 'CoinCat falls out because ...', rows: 2, need: [[['agreement', 'data', 'country', 'eu'], 'Which need does it fail?']] },
  { id: 'rec', label: 'Recommendation', hint: 'Which one, why, and which question is still open?', rows: 3, need: [[['payleaf'], 'A name'], [['24', 'contract', 'fault', 'test'], 'A reason that isn\'t the price'], [(t) => /\?/.test(t), 'A question that\'s still open']] }
],
check: ['I\'d also tell Rosa what speaks against it'],
    solution: `leaf: $162.50 (97.50 plus 65.00)
river: $163.50 (58.50 plus 26.00 plus 79.00)
cat: The data would go to a country without an agreement, and customers would have to leave our page.
rec: PayLeaf. The price is the same, but there's no contract for 24 months, there's a good test system and an honest fault page. Against it: with more customers it gets more expensive than CashRiver. Still open: how fast does somebody answer on a Saturday?`
  });

  DESK.lab('the-integration-map', {
    kind: 'trace',
    cols: [['who', 'Partner'], ['way', 'Way'], ['net', 'Safety net']], can: ['link'],
items: 'P1 | who | Payment service | Has to tell us when money has arrived, at any time\nP2 | who | Bookkeeper | An old program that can only read files, once a month\nP3 | who | Hana\'s wish | A line in her table for each cancelled visit, until the summer\nW1 | way | Webhook | They call us\nW2 | way | File | Put down and picked up at a fixed time\nW3 | way | Ready-made connector | Clicked together in half an hour\nS1 | net | Check signature and number | Is it real, and was it here already?\nS2 | net | Compare the sum in the last line | Is the file complete?\nS3 | net | Look at it now and then | If a line is missing, nothing bad happens',
    goals: [
      { t: 'Each partner has the way that fits', f: function (s, h) { return (h.linked('P1','W1') && h.linked('P2','W2') && h.linked('P3','W3') && !h.linked('P1','W2') && !h.linked('P1','W3') && !h.linked('P2','W1') && !h.linked('P2','W3') && !h.linked('P3','W1') && !h.linked('P3','W2')); } },
      { t: 'Each way has its safety net', f: function (s, h) { return (h.linked('W1','S1') && h.linked('W2','S2') && h.linked('W3','S3')); } },
      { t: 'Nothing hangs in the air', f: function (s, h) { return (!h.gaps('who','way').length && !h.gaps('way','net').length); } }
    ],
    ask: [
      { q: 'Hana\'s little connector has become so important that three people rely on it. What now?', options: [['Leave it, it works', 'Until Hana\'s account is deleted.'], ['Now it\'s part of the product: build it properly, with tests and somebody who\'s responsible', 'What people rely on needs a home.'], ['Forbid connectors', 'For small things they\'re wonderful.']], answer: 1 }
    ],
    hint: 'The payment service can\'t wait until night. The bookkeeper only reads files. Hana needs something quick for a short time.',
    solution: `link P1 W1
link P2 W2
link P3 W3
link W1 S1
link W2 S2
link W3 S3`
  });

  DESK.lab('the-monthly-bill', {
    kind: 'sheet',
    sheet: `Item | Now | 3 times | 10 times | How it grows
Containers | 40 | . | . | 1.5 and 3 times
Database | 30 | . | . | 1 and 2 times
Photos | 2 | . | . | with the customers
Email | 15 | . | . | 1 and 4 times
Monitoring | 10 | . | . | stays
Together | . | . | . |
For each customer (260 now) | . | . | . |
!format B2:D7 $#,##0
!format B8:D8 $0.00
!width A 210
!width E 150
!input B7:D7
!input C2:D6
!input B8:D8`,
    goals: [
      { t: 'Containers: 1.5 times and 3 times the price of now', f: function (s, h) { return (h.is('C2', '=B2*1.5') && h.is('D2', '=B2*3')); } },
      { t: 'Database: the same, then twice as much', f: function (s, h) { return (h.is('C3', '=B3') && h.is('D3', '=B3*2')); } },
      { t: 'Photos grow with the customers: 3 times and 10 times. Email stays, then 4 times. Monitoring stays', f: function (s, h) { return (h.is('C4', '=B4*3') && h.is('D4', '=B4*10') && h.is('C5', '=B5') && h.is('D5', '=B5*4') && h.is('C6', '=B6') && h.is('D6', '=B6')); } },
      { t: 'Row 7: the sums', f: function (s, h) { return (['B','C','D'].every(c => h.is(c + '7', '=SUM(' + c + '2:' + c + '6)'))); } },
      { t: 'Row 8: divided by 260, 780 and 2600 customers', f: function (s, h) { return (h.is('B8', '=B7/260') && h.is('C8', '=C7/780') && h.is('D8', '=D7/2600')); } }
    ],
    ask: [
      { q: 'What do you tell Rosa?', options: [['"Don\'t worry about it."', 'It\'s her money.'], ['"It gets more expensive every month."', 'Only if more people come.'], ['"At three times as many customers we\'re still under your 150. At ten times it\'s about $270, but then each customer costs only a third of what they cost now."', 'The sum and the share, both in one sentence.']], answer: 2 }
    ],
    hint: '<code>=B2*1.5</code>, <code>=B2*3</code> and so on. Row 8: <code>=B7/260</code>, <code>=C7/780</code>, <code>=D7/2600</code>.',
    solution: `C2: =B2*1.5
D2: =B2*3
C3: =B3
D3: =B3*2
C4: =B4*3
D4: =B4*10
C5: =B5
D5: =B5*4
C6: =B6
D6: =B6
B7: =SUM(B2:B6)
C7: =SUM(C2:C6)
D7: =SUM(D2:D6)
B8: =B7/260
C8: =C7/780
D8: =D7/2600`
  });
})();
