window.LESSONS.push({
  id: 'project-or-not',
  title: 'Project, product or daily work',
  summary: 'Telling three kinds of work apart, because each needs a different kind of care.',
  sections: [
    {
      heading: 'Something new, with an end',
      html: `
<p>Fern & Field sells plants in three shops. Every morning somebody waters them. Every spring the same seeds are ordered. This year Rosa, who owns the company, wants something that has never been there before: a small café in the garden behind the shop on Mill Lane.</p>
<p>The café is a <b>project</b>. A project has two marks:</p>
<ul><li><b>It ends.</b> On some day the café is open and the project is over, even though people will drink coffee there for years.</li><li><b>It makes something new.</b> Nobody at Fern & Field has built a café before. That is why nobody can know exactly how long it takes.</li></ul>
<p>Both marks cause trouble. Because it ends, people come together who may never have worked with each other. Because it is new, the plan will be wrong somewhere. Project management is the craft of getting a good result anyway.</p>
`
    },
    {
      heading: 'Three kinds of work',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Question it answers</th><th>At Fern & Field</th><th>It goes well when</th></tr><tr><td><b>Daily work</b> (operations)</td><td>How do we do this well, again and again?</td><td>Watering, selling, paying bills</td><td>It is steady and cheap</td></tr><tr><td><b>Project</b></td><td>How do we get from here to something new?</td><td>Building the café</td><td>The new thing exists and is worth what it cost</td></tr><tr><td><b>Product</b></td><td>How does this stay useful for people?</td><td>The ordering app, year after year</td><td>People keep using it, and it keeps getting better</td></tr></table></div>
<p>They touch each other. The café <i>project</i> ends with the opening, and then the café becomes <i>daily work</i>. The ordering app is a <i>product</i> that lives for years, and it grows through many small projects or through one team that never stops.</p>
`
    },
    {
      heading: 'Why the difference matters',
      html: `
<p>Treat daily work like a project, and you write plans for watering plants. Treat a project like daily work, and nobody notices that it has no goal, no end and no owner.</p>
<p>The most expensive mix-up is the third one. A company builds an app "as a project", celebrates the launch, and sends the team away. Two months later the app has forty reports of problems and nobody to read them. The project ended. The product had only just begun.</p>
<p>So ask two questions about any piece of work: <b>When is it finished? And who looks after the result the day after?</b></p>
`,
      tip: 'If nobody can say what "finished" looks like, you don\'t have a project yet. You have a wish.'
    }
  ],
  exercises: [
    {
      id: 'project-or-not-1',
      title: 'What is it?',
      instructions: `<p>Omar buys the plants for all shops. He says: "Every Monday I compare three suppliers and order the week's seedlings. That's my project." What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It is a project, because Omar plans it every week.', why: 'Planning happens in daily work too. Planning alone doesn\'t make a project.' },
      { text: 'It is daily work. It has no end, and the result is the same kind of thing every week.', why: 'Right. If Omar set up a <i>new way</i> of ordering, once, that would be a project.' },
      { text: 'It is a product, because plants are products.', why: 'In this lesson, a product is something you keep improving for its users. The order list isn\'t that.' }
    ],
      answer: 1,
      explain: 'It is no insult to call something daily work. Most of the value of a company is made there.'
    },
    {
      id: 'project-or-not-2',
      title: 'The app is live',
      instructions: `<p>The first version of the ordering app went live on Friday. The team was borrowed from an agency for exactly four months, and the months are over. What should have been settled before Friday?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Who fixes problems and decides about changes from Monday on.', why: 'An app needs somebody who looks after it. This belongs in the plan, not in a surprised phone call.' },
      { text: 'Whether the agency gets a good review.', why: 'Friendly, but it doesn\'t help a customer who can\'t pay.' },
      { text: 'Which colour the next version gets.', why: 'Nice, but nobody is there to build a next version.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What are the two marks of a project?', options: ['It is large and expensive', 'It ends, and it makes something new', 'It has a manager and a budget', 'It takes more than a month'], answer: 1, explain: 'Size doesn\'t matter. A birthday party can be a project, and a factory that runs every day isn\'t one.' },
    { q: 'The café has opened. What happens to the project?', options: ['It goes on as long as the café is open', 'It ends, and the café becomes daily work for somebody', 'It turns into a second project by itself', 'It ends when the café makes a profit'], answer: 1, explain: 'The handover from project to daily work has to be planned. Chapter 25 is about it.' },
    { q: 'Why is a plan for a project never completely right?', options: ['Because planners are careless', 'Because plans are made with the wrong tools', 'Because something in it has never been done before by these people', 'Because customers don\'t read plans'], answer: 2, explain: 'New means unknown. Good planning works with that instead of hiding it.' }
  ],
  project:
  {
    id: 'project-or-not-p',
    title: 'Look at your own week',
    instructions: `<p>Take your own life or job. Find one of each kind of work and describe it so that somebody else would agree.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A project: what is new about it, and when is it finished?', placeholder: 'For example: moving to another flat. It is finished when ...', rows: 4 }, { label: '2. Daily work: what comes back again and again?', placeholder: '...', rows: 4 }, { label: '3. A product or service that needs care for years: who are its users?', placeholder: '...', rows: 4 }, { label: '4. One thing that is treated as the wrong kind. What goes wrong because of that?', placeholder: '...', rows: 4 }],
    checklist: ['My project has an end that somebody else could check', 'My project makes something that wasn\'t there before', 'My daily work has no end', 'I know who looks after the result of my project afterwards'],
    model: `<p><b>Project:</b> We move to a new flat. It is finished when the last box is unpacked, the old flat is handed over and the deposit is back.</p>
<p><b>Daily work:</b> Shopping, cooking and washing. There is no last time.</p>
<p><b>Product:</b> The website of our sports club. Its users are 80 members who want to know when training takes place.</p>
<p><b>Wrong kind:</b> The website was made as a project two years ago. Nobody was named to look after it, so it still shows last year's training times.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
