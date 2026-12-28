window.LESSONS.push({
  id: 'fast-and-stable',
  title: 'Fast and stable',
  summary: 'The five DORA measures, and how to read them.',
  sections: [
    {
      heading: 'Not a choice between two things',
      html: `
<p>For years, people thought: whoever wants to be quick makes mistakes, whoever wants to be safe has to be slow. The DORA research has asked tens of thousands of people about it, and the answer has always been: <b>the best teams are good at both</b>. Small steps make it possible.</p>
<p>Two groups, five numbers:</p>
<p><b>How quickly does it flow?</b></p>
<ul><li><b>Lead time for changes:</b> from the commit until it's live</li><li><b>Deployment frequency:</b> how often something goes live</li><li><b>Failed deployment recovery time:</b> how long until it works again after a bad change</li></ul>
<p><b>How steady is it?</b></p>
<ul><li><b>Change failure rate:</b> of 100 changes, how many need a quick repair or a way back?</li><li><b>Rework rate:</b> how many deployments weren't planned, but became necessary because of a fault?</li></ul>
`
    },
    {
      heading: 'How to use them',
      html: `
<ul><li><b>Compare yourself with yourself</b>, last quarter with this one. Not team A with team B: a bank's program for salaries and a page with recipes aren't the same thing</li><li><b>All five together.</b> One alone can be tricked, or it hides the price</li><li><b>Measure by machine:</b> Git and the pipeline know it all. No forms</li><li><b>Talk about it</b>, once a month: "What stopped us?"</li></ul>
<p>In 2025, DORA also looked at AI: around 90% of those asked use it at work. On average, it went together with <b>more</b> throughput, but also with <b>less</b> stability. Their picture for it: AI is an amplifier. A good team gets better with it, a muddled one gets muddled faster.</p>
`,
      tip: 'Start with only the lead time. You can work it out today from Git: time of the merge until live, for the last ten changes. The middle value is enough.'
    }
  ],
  exercises: [
    {
      id: 'fast-and-stable-1',
      title: 'Which group does it belong to?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Flow', 'Stability', 'Neither'],
      items: [
      { text: '14 deployments this week', bucket: 'Flow', why: 'Deployment frequency' },
      { text: '3 of 40 changes had to be undone', bucket: 'Stability', why: 'Change failure rate' },
      { text: 'From commit to live in 50 minutes', bucket: 'Flow', why: 'Lead time' },
      { text: 'Every fifth deployment is an unplanned repair', bucket: 'Stability', why: 'Rework rate' },
      { text: 'After a bad change, it worked again after 11 minutes', bucket: 'Flow', why: 'Recovery time' },
      { text: '12,000 lines written this month', bucket: 'Neither', why: 'Says nothing about either' }
    ]
    }
  ],
  quiz: [
    { q: 'What do the five DORA measures show together?', options: ['How quickly changes flow, and how steady it stays', 'How hard people work', 'How large the program is'], answer: 0, explain: 'Speed and stability belong together.' },
    { q: 'What does "change failure rate" mean?', options: ['How many people make mistakes', 'What share of the changes needs a repair or a way back', 'How often tests turn red'], answer: 1, explain: 'Red tests are fine: they\'ve stopped something.' },
    { q: 'Why don\'t you compare two teams with these numbers?', options: ['It\'s secret', 'The numbers are always wrong', 'They build different things under different conditions, and soon they\'d be working for the number'], answer: 2, explain: 'Compare yourself with your own last quarter.' }
  ],
  project:
  {
    id: 'fast-and-stable-p',
    title: 'Your five numbers',
    instructions: `<p>Work them out for your last month, or your last ten changes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Lead time: the middle one of ten', placeholder: '...', rows: 4 }, { label: '2. How often did something go live?', placeholder: '...', rows: 4 }, { label: '3. How many changes needed a repair? How many were unplanned?', placeholder: '...', rows: 4 }, { label: '4. How long did it take until it worked again?', placeholder: '...', rows: 4 }, { label: '5. Which one of them would you like to improve first, and how?', placeholder: '...', rows: 4 }],
    checklist: ['The numbers come from Git or the pipeline', 'I compare them only with my own', 'I\'ve planned one change, not five'],
    model: `<p><b>Lead time:</b> 6 days, because I only install on Mondays.</p>
<p><b>How often:</b> 4 times a month.</p>
<p><b>Repairs:</b> 1 of 4. Unplanned: 1.</p>
<p><b>Working again:</b> 2 minutes, by starting the old folder. Good!</p>
<p><b>First:</b> lead time. Installing without me, by Karl. Then twice a week.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
