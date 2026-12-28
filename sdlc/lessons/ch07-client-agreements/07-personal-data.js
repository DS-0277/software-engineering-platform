window.LESSONS.push({
  id: 'personal-data',
  title: 'Personal data',
  summary: 'The data processing agreement, and who\'s responsible for what.',
  sections: [
    {
      heading: 'A photo of a fern, and of a living room',
      html: `
<p>A customer sends a photo. On it you can see the plant, but also a child's drawing with a name, and through the window the house across the street. With it come a name, a phone number and the place where it was taken.</p>
<p>All of that is <b>personal data</b>: information about a person who can be recognised. In the EU the GDPR applies, in the UK a similar law, in California the CCPA, and many other countries have laws of their own.</p>
`
    },
    {
      heading: 'Two roles',
      html: `
<ul><li><b>Controller:</b> decides <b>what for</b> and <b>how</b> data are used. That's Fern & Field.</li><li><b>Processor:</b> handles data <b>on behalf of</b> the controller. That's Little Oak while running the system, and so are the hosting company and the email service.</li></ul>
<p>Between controller and processor, the GDPR demands a contract: the <b>data processing agreement</b> (DPA). It says:</p>
<ul><li>what data, about whom, what for, for how long</li><li>that the processor acts <b>only on instructions</b></li><li>how the data are protected</li><li>which <b>further companies</b> are involved (sub-processors), and how you hear of new ones</li><li>what happens after an <b>incident</b>, and how fast it's reported</li><li>what happens to the data <b>at the end</b></li></ul>
<p>After a serious data breach, the controller under the GDPR usually has <b>72 hours</b> to inform the authority. So the processor has to tell the controller much sooner.</p>
`
    },
    {
      heading: 'Five habits for the studio',
      html: `
<ol><li><b>Ask for less.</b> What you don't have can't be stolen.</li><li><b>No real data for trying things out.</b> Make some up (Lesson 20.6).</li><li><b>Delete by date</b>, and by itself: "Photos after 12 months."</li><li><b>As few people as possible</b> have access, and it's recorded.</li><li><b>Know the way of the data:</b> a list of all companies through whose hands it goes.</li></ol>
`,
      tip: 'Before every new service, ask: "Do our customers\' data go there?" If yes, it needs a DPA <b>before</b> the first record arrives.'
    }
  ],
  exercises: [
    {
      id: 'personal-data-1',
      title: 'Quickly to an AI service',
      instructions: `<p>Priya wants to know why some photos don't load. It would be easy to send ten of them to an AI service on the internet and ask. What's right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go ahead, but delete them afterwards.', why: 'What happened to them there, nobody knows.' },
      { text: 'First check: no customer photos to a service without an agreement. Make ten photos of our own that have the same fault.', why: 'Solves the problem without anybody\'s living room.' },
      { text: 'Never use AI again.', why: 'The question isn\'t AI. It\'s whose data go where.' },
      { text: 'Go ahead, it\'s only plants.', why: 'And the drawing with the child\'s name?' }
    ],
      answer: 1,
      explain: 'Look for the way that needs no real data. There nearly always is one.'
    },
    {
      id: 'personal-data-2',
      title: 'Who is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Controller', 'Processor', 'Neither'],
      items: [
      { text: 'Fern & Field decides that photos are used for advice', bucket: 'Controller', why: 'Purpose and means.' },
      { text: 'Little Oak runs the server on behalf of Fern & Field', bucket: 'Processor', why: 'On instructions.' },
      { text: 'The email service sends the reminders', bucket: 'Processor', why: 'On behalf, one station further on.' },
      { text: 'Fern & Field decides how long photos are kept', bucket: 'Controller', why: 'The decision is theirs.' },
      { text: 'The customer who sends a photo of their own fern', bucket: 'Neither', why: 'The person the data are about.' },
      { text: 'Little Oak keeps the addresses of its own employees', bucket: 'Controller', why: 'For its own staff, the studio decides itself.' }
    ]
    }
  ],
  quiz: [
    { q: 'Who is the controller for the customers\' photos?', options: ['Fern & Field, because they decide what the photos are used for', 'The hosting company', 'Little Oak, because they wrote the code'], answer: 0, explain: 'The studio and the hosting company act on their behalf.' },
    { q: 'When does a DPA have to be there?', options: ['After the first incident', 'Before personal data are passed on', 'Only for more than 1,000 customers'], answer: 1, explain: 'No agreement, no data.' },
    { q: 'What\'s the best protection for data?', options: ['A long password', 'A large contract', 'Not collecting them in the first place'], answer: 2, explain: 'What isn\'t there can\'t be lost.' }
  ],
  project:
  {
    id: 'personal-data-p',
    title: 'The way of the data',
    instructions: `<p>Draw the way of one piece of personal data through Plant Clinic or your own product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which data, and what for?', placeholder: '...', rows: 4 }, { label: '2. The stations, one after the other, with the company', placeholder: '...', rows: 4 }, { label: '3. For each: which paper is needed?', placeholder: '...', rows: 4 }, { label: '4. When and how is it deleted, also in the copies?', placeholder: '...', rows: 4 }, { label: '5. Which piece of data could we do without?', placeholder: '...', rows: 4 }],
    checklist: ['Backups are in it too', 'I found something that we don\'t need', 'There\'s a name for incidents'],
    model: `<p><b>Data:</b> photo, name, phone number. For advice and booking.</p>
<p><b>Stations:</b> customer's phone, our server (hosting company, EU), storage (same company), email service, Lena's screen, backup.</p>
<p><b>Papers:</b> DPA between Fern & Field and Little Oak. Between Little Oak and hosting, and the email service: their DPAs, checked by Noor.</p>
<p><b>Deleted:</b> photos after 12 months, in the backups 30 days later.</p>
<p><b>Not needed:</b> the place where the photo was taken. Phones write it into the file. We remove it on arrival.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
