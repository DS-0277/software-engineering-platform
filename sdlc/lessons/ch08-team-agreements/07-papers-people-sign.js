window.LESSONS.push({
  id: 'papers-people-sign',
  title: 'Papers people sign',
  summary: 'Employment, contractor, confidentiality, invention, acceptable-use and contributor agreements.',
  sections: [
    {
      heading: 'Your own first day',
      html: `
<p>Before you begin, you sign papers. Most people sign them unread. Spend an hour on them: they decide about your evenings, your ideas and your next job.</p>
<p><b>This isn't legal advice.</b> What's allowed differs a lot from country to country. If something is unclear or important, ask a lawyer, a union or an advice centre.</p>
`
    },
    {
      heading: 'Three places to read twice',
      html: `
<ol><li><b>Who owns what you make?</b> The part about inventions often says: what you make for the job belongs to the company. That's normal. "<b>Everything</b> that you make during this time" is something else: what about your own app that you write on Sundays? Ask for a list of exceptions, and write your own projects into it <b>before you sign</b>.</li><li><b>After you leave.</b> A ban on competition can say that you may not work for others in the same field for a year. In some countries that's not valid, in others only if you're paid for it.</li><li><b>Employee or contractor?</b> If you work as a freelancer but have fixed hours, one boss and no other clients, many countries see you as an employee. This can become expensive, above all for the company.</li></ol>
`
    },
    {
      heading: 'Contributing to open source',
      html: `
<p>Large open-source projects sometimes ask for a <b>contributor agreement</b> (CLA): you confirm that the code is yours and that the project may use it. A lighter form is the <b>DCO</b> (Developer Certificate of Origin): you add one line to every commit, <code>Signed-off-by: ...</code>, and so confirm the same thing.</p>
<p>If you contribute during working time, ask your company first. The code may belong to them.</p>
`,
      tip: 'Keep a small file on your own computer: "My projects before this job", with dates. If the question ever comes up, you\'ll have an answer.'
    }
  ],
  exercises: [
    {
      id: 'papers-people-sign-1',
      title: 'Which paper settles it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Contributor agreement', 'Acceptable-use rules', 'Invention agreement', 'Contractor agreement', 'Employment contract', 'Confidentiality agreement'],
      items: [
      { text: 'May the open-source project use my change?', bucket: 'Contributor agreement', why: 'CLA or DCO.' },
      { text: 'May I install games on the work laptop?', bucket: 'Acceptable-use rules', why: 'What the company\'s devices are for.' },
      { text: 'Who owns the tool that I wrote during working time?', bucket: 'Invention agreement', why: 'Usually the company. It has to be written there.' },
      { text: 'Jonas\'s friend draws icons for two weeks. When is he paid?', bucket: 'Contractor agreement', why: 'Freelancers have their own contract.' },
      { text: 'How many days of holiday do I have?', bucket: 'Employment contract', why: 'The basic paper.' },
      { text: 'May I tell friends which client we work for?', bucket: 'Confidentiality agreement', why: 'Look there first.' }
    ]
    },
    {
      id: 'papers-people-sign-2',
      title: '"Everything you make"',
      instructions: `<p>In your contract it says: "All works made by the employee during the time of employment belong to the company." You have an app of your own that you work on at weekends. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Don\'t take the job', why: 'Too soon. Ask first.' },
      { text: 'Ask: "I have an app of my own since 2024. Can we write it down as an exception, and limit the sentence to works made for the job?"', why: 'A normal question. Most companies have a paragraph for it.' },
      { text: 'Stop working on the app', why: 'It\'s your weekend.' },
      { text: 'Sign, and say nothing about the app', why: 'Later, they could say that it belongs to them.' }
    ],
      answer: 1,
      explain: 'Write down your own projects before you sign, by name and date.'
    }
  ],
  quiz: [
    { q: 'What does an invention agreement settle?', options: ['Who owns what you make for the job', 'Who gets a prize', 'Your holidays'], answer: 0, explain: 'Watch out for the word "everything", and write down exceptions.' },
    { q: 'What is a contributor agreement (CLA) for?', options: ['For the pay of open-source developers', 'You confirm that the code is yours and the project may use it', 'For new employees'], answer: 1, explain: 'The lighter form is one line per commit, the DCO.' },
    { q: 'A freelancer has fixed hours, one boss and no other clients. What\'s the danger?', options: ['None', 'They work too little', 'The authorities may see them as an employee'], answer: 2, explain: 'That can become expensive, above all for the company.' }
  ],
  project:
  {
    id: 'papers-people-sign-p',
    title: 'A folder for a new person',
    instructions: `<p>Little Oak hires a new developer. Put together the folder for the first day.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which papers are in it, and what does each one settle?', placeholder: '...', rows: 4 }, { label: '2. Which one would you explain in person, and how?', placeholder: '...', rows: 4 }, { label: '3. What do you say about their own projects?', placeholder: '...', rows: 4 }, { label: '4. What changes if it\'s a freelancer?', placeholder: '...', rows: 4 }],
    checklist: ['Every paper is explained in one plain sentence', 'There\'s time for reading them before signing', 'A note says who can answer questions'],
    model: `<p><b>In it:</b> employment contract (hours, pay, holidays). Confidentiality ("Client matters stay here, also after you leave"). Inventions ("What you make for us is ours, the rest is yours"). Rules for devices ("Lock it, don't lend it, tell us at once if it's lost"). Our working agreement.</p>
<p><b>In person:</b> inventions. We ask for a list of their own projects and sign it.</p>
<p><b>Freelancer:</b> a contract per job, with a sentence that transfers the rights on payment, and a data agreement if they see customer data.</p>
<p><b>Sent a week before</b>, so that nobody signs in a hurry. Questions: Hana.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
