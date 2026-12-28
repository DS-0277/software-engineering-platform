/* Tools inside the lessons of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('cost-over-five-years', {
    kind: 'sheet',
    sheet: `. | Ready platform | Own server
Setting up, hours | 6 | 40
Monthly price | 120 | 25
Care per month, hours | 1 | 7
Getting out, hours | 40 | 12
One hour costs | 80 | 80
Months | 60 | 60
.
Setting up, in dollars
All monthly prices
All care, in dollars
Getting out, in dollars
Total
!format B3:C3 $#,##0
!format B6:C6 $#,##0
!format B9:C13 $#,##0
!width A 220
!input B9:C13`,
    goals: [
      { t: 'Rows 9 to 12 are worked out for both', f: function (s, h) { return (['B','C'].every(c => h.is(c + '9', '=' + c + '2*' + c + '6') && h.is(c + '10', '=' + c + '3*' + c + '7') && h.is(c + '11', '=' + c + '4*' + c + '6*' + c + '7') && h.is(c + '12', '=' + c + '5*' + c + '6'))); } },
      { t: 'Row 13 is the total', f: function (s, h) { return (['B','C'].every(c => h.is(c + '13', '=SUM(' + c + '9:' + c + '12)'))); } }
    ],
    ask: [
      { q: 'What does the sum show?', options: [['The ready platform is cheaper, because the hours of care cost more than the difference in price', 'Over five years it\'s a lot of money.'], ['Both cost about the same', 'Compare row 13.'], ['The own server is cheaper, because $25 is less than $120', 'Look at the row with the care.']], answer: 0 }
    ],
    hint: 'B9 <code>=B2*B6</code>, B10 <code>=B3*B7</code>, B11 <code>=B4*B6*B7</code>, B12 <code>=B5*B6</code>, B13 <code>=SUM(B9:B12)</code>. Then the same in column C.',
    solution: `B9: =B2*B6
C9: =C2*C6
B10: =B3*B7
C10: =C3*C7
B11: =B4*B6*B7
C11: =C4*C6*C7
B12: =B5*B6
C12: =C5*C6
B13: =SUM(B9:B12)
C13: =SUM(C9:C12)`
  });

  DESK.lab('change-one-weight', {
    kind: 'stack',
    text: `<p>Theo, Priya and Hana have each set their own weights. Your job isn't to find the "right" winner but to find out how firm it is.</p>`,
    from: 'web', only: ['html', 'react', 'vue', 'svelte'], can: ['weight', 'pick'], weights: { learn: 3, hire: 3, speed: 2, app: 5, calm: 3 }, why: 'What does this decision hang on?',
    goals: [
      { t: 'Make React the winner, with weights that a real team could have', f: function (s, h) { return (h.top === 'react'); } },
      { t: 'Make plain server pages the winner', f: function (s, h) { return (h.top === 'html'); } },
      { t: 'Find a setting in which the first two are less than 0.1 apart', f: function (s, h) { return (h.gap > 0 && h.gap < 0.1); } },
      { t: 'Write in at least eight words what it hangs on', f: function (s, h) { return (h.why >= 8); } }
    ],
    hint: 'React is strong where finding people and rich screens count. Plain pages win with calm and speed. Move one slider at a time and read the line below the table.',
    solution: `weight hire 5
weight app 5
weight learn 1
weight speed 0
weight calm 0
weight app 0
weight hire 3
weight speed 4
weight calm 4
weight learn 1
weight hire 2
weight app 3
weight speed 3
weight calm 3
weight learn 3
weight hire 3
weight app 3
weight learn 0
weight hire 5
weight speed 2
weight app 4
weight calm 4
why It hangs on how rich the screens are and whether we can find people.`
  });

  DESK.lab('write-the-decision', {
    kind: 'doc',
    title: 'Decision 7: the program at the front desk',
facts: '<b>Notes from the spike, 9 to 10 February 2027</b><ul><li>Question: can Paul print labels and work on without internet?</li><li>Looked at: <b>Electron</b>, <b>Tauri</b>, a plain <b>web page</b>.</li><li>Web page: falls out. Can\'t print without a dialog, and needs the internet.</li><li>Electron: both work. The download is about 90 MB and it needs a lot of memory. The clinic\'s computer is from 2017 and has 4 GB.</li><li>Tauri: both work. About 6 MB. The part for the printer had to be written in Rust, 60 lines. Only Priya knows some Rust.</li><li>Both use our TypeScript for the screens.</li></ul>',
parts: [
  { id: 'why', label: 'Situation', hint: 'What had to be decided, and what are the limits?', rows: 3, need: [[['print', 'label'], 'Printing labels'], [['internet', 'offline'], 'Working without internet'], [['4 gb', 'old', '2017', 'memory'], 'The limit of the old computer']] },
  { id: 'what', label: 'Decision', hint: 'We ...', rows: 2, need: [[['tauri', 'electron'], 'One name'], [{ max: 40 }, 'Short: at most 40 words'], [{ not: ['maybe', 'perhaps', 'probably'] }, 'No "maybe". A decision is a decision']] },
  { id: 'not', label: 'What we didn\'t choose, and why', hint: 'Two others', rows: 3, need: [[['web page', 'web'], 'The web page, with a reason'], [(t, v) => /tauri/i.test(v.what) ? /electron/i.test(t) : /tauri/i.test(t), 'The other candidate, with a reason']] },
  { id: 'then', label: 'Consequences', hint: 'Easier: ... Harder: ...', rows: 3, need: [[['easier', 'good', 'better', 'gain'], 'Something that gets easier'], [['harder', 'risk', 'price', 'give up', 'difficult'], 'Something that gets harder'], [['rust', 'memory', 'mb', 'priya'], 'The real price, from the notes']] }
],
check: ['Somebody who wasn\'t there understands it', 'I would sign it, also in two years'],
    solution: `why: Paul has to print labels and work on for hours without internet. The computer is from 2017 and has 4 GB of memory.
what: We build the front desk program with Tauri and use our TypeScript for the screens.
not: A web page can't print without a dialog and needs the internet. Electron can do everything, but it needs much more memory and about 90 MB.
then: Easier: the program is light on the old computer. Harder: 60 lines are written in Rust, and only Priya knows some of it. So Jonas learns this part with Priya.`
  });
})();
