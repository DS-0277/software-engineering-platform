window.LESSONS.push({
  id: 'spec-first',
  title: 'Writing a specification first',
  summary: 'Spec-driven development: what it brings, and what it costs.',
  sections: [
    {
      heading: '"Make me a cancel button"',
      html: `
<p>If you give an agent this sentence, it'll make you a cancel button. It'll guess the rest: until when, how much money back, what about an email? For each gap in your sentence, it picks what's most usual. Often that's not what you've agreed on with Rosa.</p>
<p><b>Spec-driven development</b> turns it around: first a <b>specification</b> that a person has checked, and the code is made from it. Several tools support this, for example GitHub's <i>Spec Kit</i> or Amazon's <i>Kiro</i>. Usually in steps: what and why, then how, then small tasks, then code.</p>
<p>If that sounds familiar: it's Chapter 5, with a new reader.</p>
`
    },
    {
      heading: 'Gains and costs',
      html: `
<p><b>What it brings:</b> thinking happens before the building. Different people and different agents build the same thing. And the spec stays, even if the code is thrown away.</p>
<p><b>What it costs:</b> some tools produce ten pages for a button. Nobody reads that carefully, and a mistake on page 7 becomes a mistake in the code. Thoughtworks had the approach on "Assess" in its Radar in 2025, the tool Spec Kit in April 2026: interesting, try it out, but beware of too much text. It isn't settled yet.</p>
<p><b>A rule of thumb:</b> as long as it takes to write the spec and check it mustn't be longer than the task itself. For a colour: one sentence. For cancelling: one page. For payments: one page, and a conversation with Rosa.</p>
`,
      tip: 'Write <b>examples</b> rather than explanations. "Monday 10:20: 2500. Monday 10:21: 0" is shorter than any paragraph, and turns into a test by itself.'
    }
  ],
  exercises: [
    {
      id: 'spec-first-1',
      title: 'The tool has turned your two sentences into nine pages',
      instructions: `<p>It all sounds reasonable. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Cut it to one page: rules, examples, limits. And whatever you can\'t confirm goes out', why: 'What nobody reads doesn\'t protect you. It only looks like it does.' },
      { text: 'Give the nine pages to a second AI to check', why: 'As an addition, fine. But who knows what Rosa agreed on?' },
      { text: 'Approve it, it\'s nice and thorough', why: 'Page 6 says: "Administrators can delete refunds."' },
      { text: 'Go through all nine pages word by word, for every small thing', why: 'By Thursday, you\'ll be skimming.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does an agent do with a gap in your sentence?', options: ['It always asks', 'It leaves it out', 'It fills it with what\'s most usual'], answer: 2, explain: 'That\'s often right, and sometimes expensive.' },
    { q: 'What makes a specification good?', options: ['Rules with edges, examples with numbers, clear limits, short enough to be read', 'Many pages', 'Difficult words'], answer: 0, explain: 'One page that has been read beats ten that were approved.' },
    { q: 'When isn\'t a spec worth it?', options: ['For payments', 'For tiny things, where writing it takes longer than doing it', 'When several people are building'], answer: 1, explain: 'For a colour, one sentence is enough.' }
  ],
  project:
  {
    id: 'spec-first-p',
    title: 'A page for a stranger',
    instructions: `<p>Write a specification for a small function in your product, as if for somebody who knows nothing about it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What for, for whom?', placeholder: '...', rows: 4 }, { label: '2. The rules, with the edges', placeholder: '...', rows: 4 }, { label: '3. Three examples: in and out', placeholder: '...', rows: 4 }, { label: '4. What if something goes wrong?', placeholder: '...', rows: 4 }, { label: '5. Limits, and when is it finished?', placeholder: '...', rows: 4 }],
    checklist: ['At most one page', 'Somebody has read it and asked at least one question', 'Each example could be a test'],
    model: `<p><b>For:</b> Tom sees at once who hasn't brought something back.</p>
<p><b>Rules:</b> more than 14 days, the drill more than 3. The last day still counts as on time. Closed days count.</p>
<p><b>Examples:</b> saw borrowed on 1 May, today 15 May: not on the list. 16 May: on the list, "1 day". Drill on 1 May, today 5 May: "1 day".</p>
<p><b>Wrong:</b> no date in it: at the very top, "date missing".</p>
<p><b>Limits:</b> only the page for the list. Finished when three tests are green.</p>
<p>Karl asked: "And if somebody's extended it?" Good question. It's in there now.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
