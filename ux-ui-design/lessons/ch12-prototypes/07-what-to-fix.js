window.LESSONS.push({
  id: 'what-to-fix',
  title: 'What to repair first',
  summary: 'How often, how bad, how hard to fix.',
  sections: [
    {
      heading: '23 findings',
      html: `
<p>After five sessions, 23 sticky notes hang on the wall. Time is enough for perhaps six. The loudest note isn't the most important one.</p>
<p>Look at each finding with three questions:</p>
<ol><li><b>How many</b> of the people did it hit?</li><li><b>How bad</b> was it? A look, a detour, or did they give up?</li><li><b>How much work</b> is the repair?</li></ol>
`
    },
    {
      heading: 'Levels of severity',
      html: `
<div class="tbl"><table><tr><th>Level</th><th>Meaning</th><th>Example</th></tr><tr><td><b>4 Blocks</b></td><td>Task can't be done</td><td>Nobody finds the way to pay</td></tr><tr><td><b>3 Serious</b></td><td>Large detour, wrong result, or money lost</td><td>Marek buys two tickets too many</td></tr><tr><td><b>2 Annoying</b></td><td>Noticeable hesitation</td><td>Looks for the bicycles for 20 seconds</td></tr><tr><td><b>1 Small</b></td><td>Noticed, no consequences</td><td>"Funny word"</td></tr></table></div>
<p>Frequency times severity gives a first order. Then you look at the effort: <b>bad and quick</b> comes first. A 4 always gets repaired, even if it only hit one person.</p>
`
    },
    {
      heading: 'A report that gets read',
      html: `
<p>Nobody reads 40 pages. One page is enough:</p>
<ol><li><b>What we wanted to know,</b> with whom, when (2 lines).</li><li><b>What works</b> (3 points). Really.</li><li><b>The three to five most important findings:</b> what happened, a sentence word for word, how many, how bad.</li><li><b>What we suggest</b> and who does it by when.</li></ol>
<p>And a video clip of 60 seconds. It has more effect than all the rest, provided that the person has agreed to being shown.</p>
`,
      tip: 'Do the sorting together with the team, straight after the last session. What everybody\'s seen with their own eyes needn\'t be argued about.'
    }
  ],
  exercises: [
    {
      id: 'what-to-fix-1',
      title: 'Work out the order',
      instructions: `<p>Severity from 1 to 4, people hit out of 5, effort in days. In E, work out <b>severity times people</b>. In F, that number <b>divided by the effort</b>. In H2, write the finding with the highest value in F.</p>`,
      kind: 'sheet',
      sheet: `# Findings
Finding | Severity | People | Effort (days) | Points | Points per day | | First
Advertising look | 3 | 4 | 0.5 | | |
Price only at the end | 3 | 3 | 2 | | |
Card reader | 4 | 2 | 10 | | |
Under 4 free | 2 | 2 | 0.5 | | |
Khmer | 4 | 1 | 6 | | |
Funny green | 1 | 1 | 1 | | |
Map doesn't turn | 1 | 1 | 8 | | |`,
      goals: [
      { t: 'The points are right', f: function (s, h) { return ([12, 9, 8, 4, 4, 1, 1].every(function (n, i) { return Math.abs(h.v('E' + (i + 2)) - n) < .01; })); } },
      { t: 'Per day of work, too', f: function (s, h) { return ([24, 4.5, .8, 8, 4 / 6, 1, .125].every(function (n, i) { return Math.abs(h.v('F' + (i + 2)) - n) < .01; })); } },
      { t: 'You name the first one', f: function (s, h) { return (/advert/i.test(h.v('H2'))); } }
    ],
      ask: [
      { q: 'The card reader and Khmer come far down in this list. What do you do?', options: [['Leave them, the figures decide', 'Two people couldn\'t pay at all. A 4 mustn\'t get lost in a sum.'], ['Plan them anyway, because a level 4 always gets repaired, and look for quick help until then', 'The sum gives an order, you give the judgement.'], ['Change the figures until it fits', 'Then you can do without the figures.']], answer: 1 }
    ],
      hint: 'In E2 <code>=B2*C2</code>, in F2 <code>=E2/D2</code>, then fill down.',
      solution: `E2: =B2*C2
fill E2 to E3:E8
F2: =E2/D2
fill F2 to F3:F8
H2: Advertising look`
    },
    {
      id: 'what-to-fix-2',
      title: 'Grace\'s cousin',
      instructions: `<p>Grace's cousin says the app is "somehow too green". In the test, nobody had trouble with the green. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Change it, it\'s quickly done', why: 'Then the next opinion comes along.' },
      { text: 'Note it down and point to the list from the tests', why: 'Observations come before opinions.' },
      { text: 'Explain the theory of colours to the cousin', why: 'The cousin just wanted to be nice.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What comes first?', options: ['Serious and quickly repaired', 'What was said most loudly', 'Always the finding that hit the most people, whatever its consequences'], answer: 0, explain: 'Then what\'s serious and takes long: quick help now, solution later.' },
    { q: 'One of five couldn\'t pay at all. What does that mean?', options: ['It isn\'t important, only one person', 'It was probably this person\'s own fault', 'It gets repaired, because it blocks'], answer: 2, explain: 'Level 4 always counts.' },
    { q: 'How long should the report on the test be?', options: ['As long as necessary to describe every observation completely', 'One page, with a clear suggestion', 'There should be no report, only the recordings'], answer: 1, explain: 'Plus 60 seconds of video, if the person agreed.' }
  ],
  project:
  {
    id: 'what-to-fix-p',
    title: 'Your own ranking list',
    instructions: `<p>Sort the findings from your tests.</p>`,
    kind: 'decision',
    prompts: [{ label: 'At least six findings, each with people and severity', placeholder: '...', rows: 4 }, { label: 'The effort of each repair', placeholder: '...', rows: 4 }, { label: 'Your first three', placeholder: '...', rows: 4 }, { label: 'Which one do you leave, and why?', placeholder: '...', rows: 4 }, { label: 'What worked well?', placeholder: '...', rows: 4 }],
    checklist: ['No finding contains a solution', 'What worked is also on it'],
    model: `<p><b>Findings:</b> "Which week?" 4 of 4, level 3, 10 minutes. "How do I say I'm done?" 3 of 4, level 4, an hour. "Turned the sheet over" 1 of 4, level 1. "Holidays?" 2 of 4, level 3, unknown. "Letters too small" 1 of 4, level 2, 5 minutes. "Red looks like danger" 1 of 4, level 1.</p>
<p><b>First:</b> week, done, letters. <b>Leave:</b> the red. It <i>should</i> stand out.</p>
<p><b>Works:</b> everybody understood at once that the name is the one whose turn it is.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
