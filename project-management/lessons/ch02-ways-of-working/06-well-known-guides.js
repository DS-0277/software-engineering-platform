window.LESSONS.push({
  id: 'well-known-guides',
  title: 'The well-known guides',
  summary: 'PMBOK Guide, PRINCE2, the Scrum Guide: what each one is for, and how to adapt them.',
  sections: [
    {
      heading: 'Why there are guides at all',
      html: `
<p>Millions of people have led projects before you, and some of them wrote down what helped. You don't have to memorise their books. You should know what each one is for, because colleagues, job ads and exams mention them.</p>
`
    },
    {
      heading: 'The PMBOK Guide',
      html: `
<p>The <i>Guide to the Project Management Body of Knowledge</i> comes from the Project Management Institute (PMI) in the USA. The <b>eighth edition</b> appeared in November 2025. It is a reference book: you look things up in it.</p>
<p>Its six principles are good advice in any project: <b>adopt a holistic view, focus on value, embed quality, lead accountably, integrate sustainability, and build empowered teams.</b> Then come seven areas in which you have to do something, called performance domains: governance, scope, schedule, finance, stakeholders, resources and risk. You will find all of them again in this course.</p>
`
    },
    {
      heading: 'PRINCE2',
      html: `
<p>PRINCE2 comes from the United Kingdom and is common in public offices and large companies in Europe. The current version is called PRINCE2 7, from 2023. It says less about techniques and more about <b>who decides what</b>. Its best-known ideas: there must be a business case for as long as the project runs, the project is managed stage by stage, and the project board only gets involved when a limit is about to be exceeded. That is called <i>managing by exception</i>, and it saves busy people many meetings.</p>
`
    },
    {
      heading: 'The Scrum Guide',
      html: `
<p>Thirteen pages, free on the internet, last changed in November 2020. It describes Scrum completely: one team, three accountabilities, five events, three artifacts. It says nothing about budgets, contracts or roofs, because it doesn't want to. In Chapter 15 you will know it almost by heart.</p>
`
    },
    {
      heading: 'Adapt it, and know why',
      html: `
<p>Nobody uses a whole guide. You take what your project needs, and leave the rest. The official word is <b>tailoring</b>. A one-week plant sale needs five lines, and a hospital needs a cupboard full of documents.</p>
<p>There is a trap, though. People like to drop exactly the parts that hurt: the honest review, the gate where somebody might say no, the risk list. So ask before you leave something out: <b>"What does this protect us from, and who does that now?"</b></p>
`,
      tip: 'In a job interview, "I know the guide and here is what I left out and why" sounds a lot better than "we followed the PMBOK".'
    }
  ],
  exercises: [
    {
      id: 'well-known-guides-1',
      title: 'Where would you look it up?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['PMBOK Guide', 'PRINCE2', 'Scrum Guide'],
      items: [
      { text: 'Which kinds of links between tasks are there?', bucket: 'PMBOK Guide', why: '' },
      { text: 'What belongs into a risk register?', bucket: 'PMBOK Guide', why: '' },
      { text: 'When must the project board be asked again?', bucket: 'PRINCE2', why: '' },
      { text: 'How is a project divided into stages with a decision in between?', bucket: 'PRINCE2', why: '' },
      { text: 'How long may sprint planning take?', bucket: 'Scrum Guide', why: '' },
      { text: 'Who may cancel a sprint?', bucket: 'Scrum Guide', why: '' }
    ]
    },
    {
      id: 'well-known-guides-2',
      title: 'Less paper',
      instructions: `<p>A colleague suggests: "Our project is small. Let's leave out the risk list and the weekly report." What is a good reaction?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then we don\'t need a plan either."', why: 'Now it gets silly.' },
      { text: '"The guide demands both."', why: 'A guide doesn\'t demand anything. It is a collection of experience.' },
      { text: '"Good, less paper."', why: 'Perhaps. But what do the two protect you from?' },
      { text: '"Who notices then that something is going wrong, and how does Rosa find out?" If there is a good answer, leave them out.', why: 'A ten-minute talk every Monday may do the same job for a small project.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is the PMBOK Guide?', options: ['A piece of planning software', 'A law for project managers', 'A reference book from the PMI about project management', 'A guide for Scrum teams only'], answer: 2, explain: 'The eighth edition appeared in November 2025, with six principles and seven performance domains.' },
    { q: 'What does "managing by exception" in PRINCE2 mean?', options: ['Every rule has exceptions', 'The board is only asked again when agreed limits are about to be exceeded', 'Exceptions are forbidden', 'Only exceptional people may manage'], answer: 1, explain: 'Busy people decide on the limits once. Inside them, the project manager works freely.' },
    { q: 'You want to leave out a part of a guide. What should you ask first?', options: ['Whether it is popular', 'How many pages it has', 'What it protects you from, and who does that instead', 'Whether anybody would notice'], answer: 2, explain: 'Tailoring is good. Dropping the uncomfortable parts isn\'t tailoring.' }
  ],
  project:
  {
    id: 'well-known-guides-p',
    title: 'Your own small guide',
    instructions: `<p>Write a guide for small projects at Fern & Field. It must fit on one page, and Omar, who hates paper, has to be willing to use it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things that every project here must have, no matter how small', placeholder: '...', rows: 4 }, { label: '2. For each one: what does it protect us from?', placeholder: '...', rows: 4 }, { label: '3. Two things that you leave out on purpose, and what does their job instead', placeholder: '...', rows: 4 }, { label: '4. From which size on do you need more? Name a number', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'Every rule has a reason', 'Nothing is left out only because it is unpleasant', 'There is a clear limit from which more is needed'],
    model: `<p><b>Every project has:</b> 1. one sentence that says what is better afterwards (protects us from building things nobody needs), 2. one person who may say yes and no (protects us from endless rounds), 3. a list with "who, what, until when, waits for" (protects us from surprises).</p>
<p><b>Left out:</b> the written weekly report, because everybody talks for ten minutes on Monday, and the risk register, because "what worries you?" is the last question on Monday.</p>
<p><b>More is needed</b> when a project takes longer than two months, costs more than $10,000, or when an outside company works with us.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
