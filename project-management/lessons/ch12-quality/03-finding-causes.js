window.LESSONS.push({
  id: 'finding-causes',
  title: 'Finding causes',
  summary: 'Five whys, fishbone and Pareto.',
  sections: [
    {
      heading: 'Mopping isn\'t enough',
      html: `
<p>There's water on the floor. You mop it up. Next day there's water again. Whoever only fights what they see (the <b>symptom</b>) will mop for ever. So before you repair anything, ask where it comes from. Three simple tools help.</p>
`
    },
    {
      heading: 'Five whys',
      html: `
<p>Ask "why?" until you get to something you can change:</p>
<ol><li><i>Why</i> is the app slow? The plant list takes six seconds.</li><li><i>Why?</i> It loads 640 photos in full size.</li><li><i>Why?</i> The photos come straight from Omar's camera.</li><li><i>Why?</i> Nobody has told him which size is needed.</li><li><i>Why?</i> There's no description of how plants get into the list.</li></ol>
<p>At the first why, you'd have bought a faster tablet. At the fifth, you write half a page, and it never comes back. It needn't be exactly five. Stop when you can change something, and before you arrive at a <b>person</b>. "Because Omar was careless" is never the end. Ask on: why was it possible for this to happen?</p>
`
    },
    {
      heading: 'Fishbone and Pareto',
      html: `
<p>If there are many possible causes, a <b>fishbone diagram</b> (Ishikawa) puts them in order: the problem is the head, the bones are groups such as people, method, tools, material, surroundings. It's there so that nobody looks only in their favourite corner.</p>
<p>And then you <b>count</b>. Usually a few causes make most of the trouble. The <b>Pareto chart</b> shows it: bars sorted by size, plus a line that adds them up. Where the line gets flat, you can stop. That's the "80/20 rule", and it's only a rule of thumb.</p>
`,
      tip: 'Test your cause backwards: "If that\'s the cause, what else would we have to see?" If it\'s the photos, then the messages page (without photos) must be fast. Go and look.'
    }
  ],
  exercises: [
    {
      id: 'finding-causes-1',
      title: 'Pareto for the complaints',
      instructions: `<p>60 complaints from the test on Mill Lane, counted. Sort them with the largest at the top, then add up the share.</p>`,
      kind: 'sheet',
      sheet: `Reason | Count | Share | Added up
Colours on the screen | 3 | . | .
Order wasn't ready | 11 | . | .
Pot size misunderstood | 24 | . | .
Payment failed | 5 | . | .
Pages too slow | 15 | . | .
Opening hours wrong | 2 | . | .
!format C2:D7 0%
!width A 230
!input C2:D7`,
      goals: [
      { t: 'Sorted by count, the largest at the top', f: function (s, h) { return (h.sorted('B2:B7', true)); } },
      { t: 'Column C: the share of all 60', f: function (s, h) { return ([2,3,4,5,6,7].every(r => h.is('C' + r, '=B' + r + '/SUM($B$2:$B$7)'))); } },
      { t: 'Column D: added up from the top', f: function (s, h) { return ([2,3,4,5,6,7].every(r => h.is('D' + r, '=SUM($C$2:C' + r + ')'))); } }
    ],
      ask: [
      { q: 'What do you do first?', options: [['All six, a little', 'Then nothing gets solved properly.'], ['Pot size and slow pages: together 65% of all the complaints', 'Two causes, two thirds of the trouble.'], ['Opening hours, that\'s quick', 'Two complaints. By all means on the side, but not first.']], answer: 1 }
    ],
      hint: 'First sort the rows A1:D7 by B, falling. Then C2 <code>=B2/SUM($B$2:$B$7)</code>, D2 <code>=SUM($C$2:C2)</code>.',
      solution: `sort A1:B7 by B desc
C2: =B2/SUM($B$2:$B$7)
D2: =SUM($C$2:C2)
fill C2:D2 to C3:D7`
    },
    {
      id: 'finding-causes-2',
      title: 'The end of the chain',
      instructions: `<p>"Why was the wrong window ordered? Because Tom read the drawing wrongly. So: Tom has to be more careful." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Right, I\'ll talk to him."', why: 'And next month somebody else reads it wrongly.' },
      { text: '"Why could it be read wrongly? Two dimensions stand beside the same line, without a unit."', why: 'Now there\'s something that can be changed, for everybody.' },
      { text: '"Then somebody else reads the drawings from now on."', why: 'The drawing stays the same.' },
      { text: '"Mistakes happen."', why: 'True. The question is whether it happens again.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What are the five whys for?', options: ['To find the guilty person', 'To get from the symptom to a cause that you can change', 'To fill in a form', 'To ask five people'], answer: 1, explain: 'It needn\'t be exactly five.' },
    { q: 'What does a Pareto chart show?', options: ['The course over time', 'The relation between two measures', 'Which few causes make most of the trouble', 'The critical path'], answer: 2, explain: 'Bars sorted by size and a line that adds them up.' },
    { q: 'The chain ends with "because Omar was careless". What\'s missing?', options: ['Nothing', 'A talk with Omar', 'The question why the mistake was possible at all', 'A second Omar'], answer: 2, explain: 'People make mistakes. Good processes catch them.' }
  ],
  project:
  {
    id: 'finding-causes-p',
    title: 'Five whys',
    instructions: `<p>Take something that keeps going wrong: keys, mornings, invoices.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The problem, observed (what, when, how often?)', placeholder: '...', rows: 4 }, { label: '2. Why? Four to six times', placeholder: '...', rows: 4 }, { label: '3. The cause you can change', placeholder: '...', rows: 4 }, { label: '4. If that\'s right, what else would we have to see?', placeholder: '...', rows: 4 }, { label: '5. What do you change, and how will you know in two weeks whether it worked?', placeholder: '...', rows: 4 }],
    checklist: ['The chain doesn\'t end with a person', 'I tested the cause backwards', 'The change can be checked in two weeks'],
    model: `<p><b>Problem:</b> three out of five mornings we leave the house ten minutes late.</p>
<p><b>Why?</b> We look for something. <b>Why?</b> It isn't where it belongs. <b>Why?</b> It has no place: gym bag, lunch boxes, keys lie where somebody put them down. <b>Why?</b> There's one hook for four people.</p>
<p><b>Cause:</b> no place by the door.</p>
<p><b>Backwards:</b> on days without sport and in the holidays we should be on time. True!</p>
<p><b>Change:</b> four hooks and a shelf, $18. In two weeks I'll count again: at most one late morning out of five.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
