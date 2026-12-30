window.LESSONS.push({
  id: 'what-helpers-cost',
  title: 'What helpers cost',
  summary: 'Tokens, time and lost detail.',
  sections: [
    {
      heading: 'Three costs',
      html: `
<ol><li><b>Tokens.</b> Each helper settles in: it reads the instructions, the structure, often the same files as the others. Three helpers are quickly three to four times as much as one alone</li><li><b>Detail.</b> Twenty files become one sentence. What was in the other 19,950 lines? The remark "careful, this also runs for refunds" may have been lost</li><li><b>Overview.</b> You see reports about reports. Whoever wants to know what really happened has to dig</li></ol>
<p>And what you get for it: a clear desk, fresh eyes, and sometimes time, because several can work at once.</p>
`
    },
    {
      heading: 'When it\'s worth it',
      html: `
<p>Ask yourself: <b>would the material be in the way on the main desk?</b> 3,000 tokens: no, just read it. 60,000: yes. Between that, it's a matter of feeling.</p>
<p>And go at most one floor deep. Helpers that send off helpers that send off helpers (Claude Code allows three levels) are a game of whispers with a bill.</p>
`
    }
  ],
  exercises: [
    {
      id: 'what-helpers-cost-1',
      title: 'Is it worth it?',
      instructions: `<p>A question about the project. Alone: the main agent reads 60k and then carries on working for 20 steps with it on the desk. With a helper: it reads the 60k (plus 8k to settle in), the main agent only gets 1k. What's cheaper?</p>`,
      kind: 'sheet',
      sheet: `Thing | Alone | With a helper
Read once (k tokens) | 60 | 68
Stays on the desk (k) | 60 | 1
Steps afterwards | 20 | 20
Read again from the cache (k) | . | .
Price for reading once, $ per million | 4 | 4
Price from the cache, $ per million | 0.2 | 0.2
Costs in $ | . | .
!width A 270
!format B8:C8 $0.00`,
      goals: [
      { t: 'What\'s read again is right: what stays on the desk, once per step', f: function (s, h) { return (h.near(h.v('B5'), 1200) && h.near(h.v('C5'), 20)); } },
      { t: 'The costs are right', f: function (s, h) { return (h.near(h.v('B8'), 0.48) && h.near(h.v('C8'), 0.276)); } }
    ],
      done: '$0.28 instead of $0.48, and the desk is clear. With only two steps afterwards, it would be the other way round. Try it: change B4 and C4 to 2.',
      hint: 'B5 is <code>=B3*B4</code>. Costs: <code>=(B2*B6+B5*B7)/1000</code>, because k times dollars per million gives thousandths.',
      solution: `B5: =B3*B4
C5: =C3*C4
B8: =(B2*B6+B5*B7)/1000
C8: =(C2*C6+C5*C7)/1000`
    }
  ],
  quiz: [
    { q: 'Why do three helpers often cost more than three times as much as one agent?', options: ['Because they talk to each other all the time, and every message is charged twice', 'Because each has to settle in, and they often read the same files', 'Because they\'re paid better'], answer: 1, explain: 'Settling in costs each one anew.' },
    { q: 'When is a helper cheaper in spite of settling in?', options: ['When a lot would otherwise stay on the desk for many more steps', 'Always', 'With very small files, because then the settling in is hardly noticeable at all'], answer: 0, explain: 'Then it\'s paid for again at every step, if only from the cache.' },
    { q: 'What\'s the danger of a short report?', options: ['It\'s too easy to read, so nobody thinks about it', 'It costs too much', 'An important detail can fall by the wayside'], answer: 2, explain: 'So: evidence with file and line, and room for "What struck me".' }
  ],
  project:
  {
    id: 'what-helpers-cost-p',
    title: 'Your bill for helpers',
    instructions: `<p>Look at a session in which helpers were used.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many, and for what?', placeholder: '...', rows: 4 }, { label: '2. How many tokens did each one use?', placeholder: '...', rows: 4 }, { label: '3. What did you find out from it that you wouldn\'t have otherwise?', placeholder: '...', rows: 4 }, { label: '4. A detail that got lost on the way', placeholder: '...', rows: 4 }, { label: '5. Would you do it again like that?', placeholder: '...', rows: 4 }],
    checklist: ['The numbers come from the tool'],
    model: `<p><b>Three:</b> searching, twice, and one review.</p>
<p><b>Tokens:</b> 40k, 38k, 25k. The first two read almost the same files.</p>
<p><b>Found out:</b> the review found the missing check. Worth it.</p>
<p><b>Lost:</b> the second one had seen that old/ is still used in one place. It was in line 14 of its report, and nobody took it in.</p>
<p><b>Again:</b> one searcher, one reviewer.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
