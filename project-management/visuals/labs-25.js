/* Tools inside the lessons of chapter 25 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('closing-checklist', {
    kind: 'doc',
    title: 'Closing the garden café',
facts: '<b>What you know</b><ul><li>Goal: open by 14 May, 30 seats, $90,000. It was opened on 14 May with 30 seats, for $89,300.</li><li>The bill from the sawmill ($2,150) is contained in the $89,300, but hasn\'t come yet.</li><li>The hired fence stands behind the shop, $40 a day.</li><li>Lee\'s company has a key and access to the alarm system.</li><li>Ida runs the café from 1 June.</li><li>Kim stayed until midnight on 13 May so that everything was clean.</li></ul>',
parts: [
  { id: 'result', label: 'Result compared with the goal', rows: 2, need: [[['14 may'], 'The date'], [{ all: [['89,300']] }, 'The cost'], [['30 seats', '30'], 'What was built']] },
  { id: 'open', label: 'Still open: who, by when', rows: 3, need: [[['fence'], 'The fence'], [['key', 'access', 'alarm'], 'Key and access'], [['sawmill', '2,150', 'bill'], 'The bill'], [{ date: true }, 'A date']] },
  { id: 'owner', label: 'Who takes over?', rows: 1, need: [[['ida'], 'A name'], [['1 june'], 'From when on']] },
  { id: 'thanks', label: 'One real thank-you', rows: 2, need: [[['kim'], 'To one person'], [['midnight', '13 may', 'clean', 'late'], 'For one thing, not "for everything"']] },
  { id: 'later', label: 'When do we look whether it helped?', rows: 1, need: [[{ date: true }, 'A date, about half a year or a year later']] }
],
check: ['I read it beside the project charter', 'Nothing\'s left that only exists in my head'],
    solution: `result: Opened on 14 May as planned, with 30 seats, for $89,300 of $90,000.
open: Tom returns the hired fence by 21 May. Lee gives back the key, and Tess deletes the alarm access by 21 May. Tess reminds the sawmill of its bill ($2,150) by 28 May.
owner: Ida runs the café from 1 June.
thanks: Kim, you stayed until midnight on 13 May so that everything was clean. Without you we would have opened with dust on the cups.
later: On 14 May 2028 Tess and Ida compare the figures with the business case.`
  });

  DESK.lab('one-year-later', {
    kind: 'sheet',
    sheet: `Measure | Before | Goal | Today | Share reached
Minutes customers stay | 18 | 40 | 36 | .
Plant sales per month | 21000 | 23000 | 22600 | .
Café guests per day | 0 | 60 | 48 | .
Left over in year 1 | 0 | 14000 | 9800 | .
.
Plant sales per month | Before | Today | Change
Mill Lane (café) | 21000 | 22600 | .
Station Road (no café) | 18000 | 17460 | .
Difference in points | . | . | .
!format B3:D3 #,##0
!format B5:D5 #,##0
!format E2:E5 0%
!format B8:C9 #,##0
!format D8:D10 0.0%
!width A 230
!width E 130
!input E2:E5 D8:D10`,
    goals: [
      { t: 'Column E: the way covered, divided by the whole way (from "before" to the goal)', f: function (s, h) { return ([2,3,4,5].every(r => h.is('E' + r, '=(D' + r + '-B' + r + ')/(C' + r + '-B' + r + ')'))); } },
      { t: 'D8 and D9: the change in percent', f: function (s, h) { return (h.is('D8', '=C8/B8-1') && h.is('D9', '=C9/B9-1')); } },
      { t: 'D10: by how much did the shop with the café do better?', f: function (s, h) { return (h.is('D10', '=D8-D9')); } }
    ],
    ask: [
      { q: 'What do you tell Rosa?', options: [['"A complete success!"', 'The money doesn\'t agree.'], ['"Goal missed. Not one of the four has been reached"', 'True, and yet the wrong picture.'], ['"70 to 82% of the way. Customers stay twice as long, and the shop with a café is doing over 10 points better than the one without. The money\'s behind the plan: $4,200 are missing, mainly in winter"', 'What was achieved, against what, and what\'s missing.']], answer: 2 }
    ],
    hint: 'E2 is <code>=(D2-B2)/(C2-B2)</code>. 36 minutes of 40 isn\'t 90%, because you began at 18.',
    solution: `E2: =(D2-B2)/(C2-B2)
fill E2 to E3:E5
D8: =C8/B8-1
fill D8 to D9
D10: =D8-D9`
  });

  DESK.lab('the-third-cafe', {
    kind: 'sim',
    meters: { money: ['Money still to be lost', 40, 'k', 0, 60, '$'], trust: ['Trust', 60], team: ['The team', 60] },
scenes: {
  a: { t: 'Monday', p: 'The road brought two thirds of the customers. Your forecast for the café falls from 60 to 25 guests a day. It would need 40 to pay for itself. What do you do first?', c: [
    { a: 'Carry on. We\'ve already put $30,000 into it.', e: 'trust-15 team-10', r: 'The most expensive sentence of the week.' },
    { a: 'Halt all new orders for three days, and find out what\'s true: town, road, numbers.', e: 'trust+10', f: 'halt', r: 'Costs $300. Nothing\'s decided yet, but nothing\'s being made worse, either.' },
    { a: 'Cancel everything at once.', e: 'team-25 trust-5 money-5', r: 'Perhaps right. But you don\'t know yet, and neither does anybody else.' } ] },
  b: { t: 'Thursday', p: 'Confirmed: road from September, for good. Rosa: "And the $30,000?"', who: 'Rosa', c: [
    { a: '"That would be wasted then. So we\'ll have to finish it."', e: 'money+10 trust-15', r: 'She nods slowly. You\'ve just talked her into another $40,000.' },
    { a: '"They\'re gone, whatever we do. The question is whether we want to pay $40,000 from today on for a café with 25 guests."', e: 'trust+20', f: 'sunk', r: 'She\'s silent for a long time. "No. I don\'t."' },
    { a: '"It was your idea."', e: 'trust-40', r: 'That\'s true. And now?' } ] },
  c: { t: 'Thursday, later', p: 'What do you suggest?', c: [
    { a: 'Leave everything as it is, and wait until the road\'s there.', e: 'money-10 trust-10 team-15', r: 'A half-built café, a hired fence, a team without a job. The worst of both.' },
    { a: 'Stop. Bring the oven, the tables and the lamps to Station Road, close the frame so that it can be used as a covered sales area for $6,000.', e: 'money-34 trust+15 team+5', r: 'Of the $30,000, things worth $14,000 are going on being used.' },
    { a: 'Build a smaller café, for $25,000.', e: 'money-15', r: 'For 25 guests, that doesn\'t pay either. You\'d be buying hope.' } ] },
  d: { t: 'Friday', p: 'Now somebody has to tell the team. They worked on it for seven weeks.', c: [
    { a: 'By e-mail, on Friday at 17:00.', e: 'team-35 trust-10', r: 'By Monday, everybody\'s read it, and nobody\'s said anything.' },
    { a: 'In person, today: what was decided, why, that it wasn\'t their work, and what each of them will be doing next week.', e: 'team+30 trust+10', r: 'Lee: "A pity. But at least you\'ve told us properly." On Monday, they load the oven.' },
    { a: 'Let Rosa do it.', e: 'team-10', r: 'She does it well. But they wonder where you are.' } ] },
  e: { t: 'In June', p: 'Tess: "Shall we just forget about it?"', who: 'Tess', c: [
    { a: '"Yes, please."', e: 'trust-5', r: 'And with the next site, nobody asks the town about the road.' },
    { a: '"One hour, all together: what did we know, when, and what do we ask next time before we begin?"', e: 'trust+10 team+10', r: 'Line 3 in the template for new sites: "Ring the town planning office." It takes 12 minutes.' },
    { a: '"We\'ll look for whoever\'s to blame."', e: 'team-25', r: 'The one who sees a problem next time will keep quiet about it.' } ] },
  end: { t: 'In June' }
},
ends: [
  [function (m) { return m.money <= 10 && m.trust >= 90 && m.team >= 80; }, 'good', 'Well stopped', '$36,000 instead of $70,000, a covered sales area that Oakford likes, and a team that comes back next time.'],
  [function (m) { return m.money <= 15; }, 'mixed', 'Stopped, but bumpy', 'It was right to stop. How you did it is what the team will remember.'],
  [function () { return true; }, 'bad', '25 guests a day', 'The café opens. It\'s pretty. Every month, it costs $900 more than it brings in.']
],
    goals: [
      { t: 'At most $10,000 more is lost', f: function (s, h) { return (h.over && h.m.money <= 10); } },
      { t: 'Trust 90 or more, and the team at 80 or more', f: function (s, h) { return (h.over && h.m.trust >= 90 && h.m.team >= 80); } }
    ],
    hint: 'Halt first, then find out, then decide. And only count what lies ahead.',
    solution: `2
2
2
2
2`
  });
})();
