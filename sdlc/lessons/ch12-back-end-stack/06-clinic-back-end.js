window.LESSONS.push({
  id: 'clinic-back-end',
  title: 'Plant Clinic\'s backend',
  summary: 'Making and recording the decision.',
  sections: [
    {
      heading: 'What we\'ve put together',
      html: `
<ul><li><b>Language:</b> TypeScript, because the rules run in three places</li><li><b>Framework:</b> NestJS, because it gives a clear order: a module for each room</li><li><b>Shape:</b> one application with walls (Lesson 10.2): photos, bookings, payments, messages, people</li><li><b>Talking:</b> REST with OpenAPI to the outside, events inside</li><li><b>Jobs:</b> a queue in the same database. A worker from the same code</li><li><b>Real time:</b> the front desk asks every 20 seconds</li></ul>
<p>Nothing in it is exciting. That's a compliment.</p>
`,
      examples: [
        { caption: 'A room with a door: the module for bookings', noRun: true, lang: 'ts', code: `@Module({
  imports: [PaymentsModule],          // the only neighbour whose door it uses
  controllers: [VisitsController],    // speaks HTTP, knows no rules
  providers: [VisitsService],         // knows the rules, speaks no HTTP
})
export class BookingsModule {}` }
      ],
      tip: 'Read your decision to somebody who\'d have chosen differently. If they say "I see it differently, but I can follow it", it\'s finished.'
    }
  ],
  exercises: [
    {
      id: 'clinic-back-end-1',
      title: 'The first doubt',
      instructions: `<p>After three weeks, the admin pages take longer than planned. Jonas: "With Django we'd have had them long ago." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That\'s right, and it\'s in the record: we paid this price knowingly. Does something else speak against our choice, something we didn\'t know then?"', why: 'New facts count, known prices don\'t.' },
      { text: '"Pull yourself together."', why: 'He\'s right, after all.' },
      { text: '"Then let\'s change now."', why: 'Three weeks of work, because of six days.' },
      { text: '"You were against it, that\'s why."', why: 'That\'s not the way to talk to each other.' }
    ],
      answer: 0,
      explain: 'Every decision has a price. When it\'s paid, that isn\'t a reason to change yet.'
    },
    {
      id: 'clinic-back-end-2',
      title: 'New fact or known price?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Known price', 'New fact'],
      items: [
      { text: 'Admin pages have to be built ourselves', bucket: 'Known price', why: 'It\'s in the record.' },
      { text: 'The payment service only offers a library for Java from June', bucket: 'New fact', why: 'Nobody could have known that.' },
      { text: 'Kofi has to choose the parts himself', bucket: 'Known price', why: 'Was clear from the start.' },
      { text: 'The clinic opens in five more towns', bucket: 'New fact', why: 'The load and the teams change.' },
      { text: 'TypeScript needs more memory than Go', bucket: 'Known price', why: 'Known, and not important.' },
      { text: 'NestJS is no longer looked after', bucket: 'New fact', why: 'Then a new look is due.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why did Little Oak not choose Django?', options: ['It\'s bad', 'The rules would have existed twice, in two languages', 'It\'s too slow'], answer: 1, explain: 'Without this need, it would have been an excellent choice.' },
    { q: 'Where does the queue for jobs run at Plant Clinic?', options: ['In the same database', 'In a large service of its own', 'There is none'], answer: 0, explain: 'One thing less that Kofi has to look after.' },
    { q: 'When is it right to open a decision again?', options: ['When its price is felt', 'Every month', 'When there are new facts that nobody knew then'], answer: 2, explain: 'Known prices were part of the deal.' }
  ],
  project:
  {
    id: 'clinic-back-end-p',
    title: 'Your decision two',
    instructions: `<p>Write the record for the backend of your own project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Situation, with the load as a number', placeholder: '...', rows: 4 }, { label: '2. Decision: language, framework, shape, talking', placeholder: '...', rows: 4 }, { label: '3. The strongest other one, described fairly', placeholder: '...', rows: 4 }, { label: '4. Consequences: the price that you pay knowingly', placeholder: '...', rows: 4 }, { label: '5. Again when ...', placeholder: '...', rows: 4 }],
    checklist: ['The load is worked out', 'The price is there in plain words', 'It could be read by a stranger'],
    model: `<p><b>Tool library.</b> 200 members, about 40 requests an hour. Two volunteers.</p>
<p><b>Decision:</b> Python with Django, one application, pages from the server, no API. Reminders by a small job every morning at 7.</p>
<p><b>Strongest other:</b> a finished service for lending. It could do everything at once, but $60 a month is more than we have.</p>
<p><b>Price:</b> we have to do the updates ourselves, two evenings a year.</p>
<p><b>Again:</b> if we're more than 1,000 members, or if both of us stop.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
