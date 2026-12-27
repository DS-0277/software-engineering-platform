/* Tools inside the lessons of chapter 16 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('given-when-then', {
    kind: 'doc',
    title: 'Cancel an order: three examples',
facts: '<b>What Ida told you</b><ul><li>You can cancel until the order has been packed.</li><li>After that, please call: the plant is already standing at the till.</li><li>The shop has to see at once that nobody needs to pack it.</li><li>On the old tablet, people often press twice by accident.</li></ul>',
parts: [
  { id: 'n', label: 'The normal case', hint: 'Given ... when ... then ...', rows: 3, need: [[['given'], 'Given: the situation'], [['when'], 'When: what somebody does'], [['then'], 'Then: what you can see afterwards'], [['shop', 'ida', 'list'], 'The shop finds out about it']] },
  { id: 'e', label: 'The edge: too late', rows: 3, need: [[{ all: ['given', 'when', 'then'] }, 'All three parts'], [['packed'], 'The order is already packed'], [['call', 'phone', 'number'], 'The person learns what they can do']] },
  { id: 'x', label: 'What goes wrong: pressed twice', rows: 3, need: [[{ all: ['given', 'when', 'then'] }, 'All three parts'], [['twice', 'two times', 'double', 'again'], 'Pressed twice'], [['once', 'one', 'only', 'single'], 'It is cancelled only once']] }
],
check: ['Could somebody test it without asking me?', 'Is there anything about how it looks or is built that doesn\'t belong here?'],
    solution: `n: Given Mrs Dahl has ordered a fern and nobody has packed it, when she presses "Cancel", then she sees "Cancelled", and the order disappears from the shop's list.
e: Given the fern is already packed, when she opens her order, then there is no button, but the sentence "Already packed, please call us" with the phone number.
x: Given an open order, when she presses "Cancel" twice in a row, then it is cancelled only once and she sees one message.`
  });

  DESK.lab('order-the-backlog', {
    kind: 'sheet',
    sheet: `Job | Cost per week of waiting | Weeks | WSJF
Cancelling orders | 60 | 2 | .
Statistics | 90 | 6 | .
Message "ready" | 120 | 1 | .
Choosing the shop | 100 | 4 | .
.
Order | Weeks until finished | Cost of waiting
.
.
.
.
Total | . | .
!format B2:B5 $0
!format C8:C12 $0
!format D2:D5 0.0
!width A 210
!width B 200
!width C 150
!input D2:D5 A8:C12`,
    goals: [
      { t: 'Column D: cost per week divided by weeks', f: function (s, h) { return ([2,3,4,5].every(r => h.is('D' + r, '=B' + r + '/C' + r))); } },
      { t: 'A8:A11: the four jobs, the highest WSJF first', f: function (s, h) { return (['Message "ready"','Cancelling orders','Choosing the shop','Statistics'].every((t, i) => h.v('A' + (8 + i)) === t)); } },
      { t: 'B8:B11: the week in which each is finished (they come one after the other)', f: function (s, h) { return ([1,3,7,13].every((t, i) => h.v('B' + (8 + i)) === t)); } },
      { t: 'C8:C11: this week times the cost per week. C12: the total', f: function (s, h) { return (Math.abs(h.v('C12') - 2170) < 0.5); } }
    ],
    ask: [
      { q: 'In the order of the list (cancelling, statistics, message, shop), waiting would have cost $3,220. What do you learn from it?', options: [['That you should do everything at the same time', 'Then everything is finished late (Chapter 17).'], ['That the statistics are worthless', 'At $90 a week they\'re worth more than cancelling. They only take longest.'], ['That the order alone saves $1,050, without anybody working faster', 'Small things with a high cost of delay first. It\'s the cheapest lever there is.']], answer: 2 }
    ],
    hint: 'For B: 1, then 1 + 2, then 3 + 4, then 7 + 6. For the total: <code>=SUM(C8:C11)</code>.',
    solution: `D2: =B2/C2
fill D2 to D3:D5
A8: Message "ready"
A9: Cancelling orders
A10: Choosing the shop
A11: Statistics
B8: 1
B9: 3
B10: 7
B11: 13
C8: =B8*120
C9: =B9*60
C10: =B10*100
C11: =B11*90
C12: =SUM(C8:C11)`
  });

  DESK.lab('tidy-the-backlog', {
    kind: 'board',
    cards: `G1 | Newsletter for Christmas 2025 | story | 5 | Backlog | | since=Nov 2025
G2 | Cancel an order | story | 3 | Backlog | | since=Mar 2026
G3 | Dark colours | story | 2 | Backlog | | since=Feb 2026
G4 | Customer can take back an order | story | - | Backlog | | since=Apr 2026
G5 | Statistics | epic | - | Backlog | | since=Jan 2026
G6 | Price is shown wrongly for pots in size L | bug | - | Backlog | | since=today
G7 | Choose the shop | story | - | Backlog | | since=Apr 2026
G8 | Test entry please ignore | task | - | Backlog | | since=Jan 2026`,
    view: 'backlog', columns: 'Backlog | Doing | Done', can: ['order', 'points', 'remove', 'edit'], extra: ['since'],
    goals: [
      { t: 'The outdated and the double items are gone (three of them)', f: function (s, h) { return (['G1','G4','G8'].every(i => !h.in('Backlog').includes(i))); } },
      { t: 'The bug with the price is at the very top', f: function (s, h) { return (h.order[0] === 'G6'); } },
      { t: 'The first three all have points', f: function (s, h) { return (h.order[0] === 'G6' && h.order.slice(0, 3).every(i => h.card(i).points > 0)); } },
      { t: 'Cancelling, dark colours, statistics and choosing the shop are still there', f: function (s, h) { return (['G2','G3','G5','G7'].every(i => h.in('Backlog').includes(i))); }, keep: true }
    ],
    ask: [
      { q: 'More than a third of the list was rubbish. How does this happen?', options: [['There\'s no better tool', 'The same would happen on paper.'], ['People write badly', 'They write quite well. Only nobody looks.'], ['Adding costs nothing, and nobody feels free to delete', 'Once a month: what\'s older than half a year goes. What\'s important comes back by itself.']], answer: 2 }
    ],
    hint: '"Take back an order" and "Cancel an order" are the same thing.',
    solution: `remove G1
remove G4
remove G8
top G6
points G6 1
points G2 3
points G7 5
before G7 G3`
  });
})();
