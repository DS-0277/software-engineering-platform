(function () {
  window.LESSONS.push({
    id: 'past-decision',
    title: 'Explaining a Past Decision',
    summary: '"Tell me about an architecture decision you made" is the most common architecture interview question. A clear structure, honest trade-offs and real hindsight turn it into your strongest answer.',
    sections: [
      {
        heading: 'Why they ask',
        html: `
          <p>A past decision shows how you really work, not how you would work in theory. Interviewers want to hear that you understood the context, considered options, weighed trade-offs, influenced people, and learned from the outcome. They also check that <b>you</b> did it: "we decided" ten times in a row hides your part.</p>`
      },
      {
        heading: 'A structure that works',
        html: `
          <ol>
            <li><b>Context:</b> the system, the team, the problem, with one or two numbers. 30 seconds.</li>
            <li><b>Options:</b> the two or three serious alternatives.</li>
            <li><b>Trade-offs and decision:</b> what you optimised for, what you gave up, and your role in deciding.</li>
            <li><b>Outcome:</b> what happened, measured if possible.</li>
            <li><b>Hindsight:</b> what you would do differently now, and what you learned.</li>
          </ol>
          <p>This is an ADR told out loud, plus the ending an ADR cannot have.</p>`
      },
      {
        heading: 'Build a strong answer',
        html: '<p>For each part of the story, pick the stronger of two versions. Watch how the answer changes from vague to convincing.</p>'
      },
      {
        heading: 'Choosing the story',
        html: `
          <ul>
            <li><b>Real trade-offs:</b> a decision where the losing option had real merit.</li>
            <li><b>Your role was central:</b> you proposed, analysed or drove it.</li>
            <li><b>Some imperfection:</b> a story where everything went perfectly sounds rehearsed. One where you would change something sounds honest.</li>
            <li><b>Prepare three:</b> a technical structure decision, a build-versus-buy or vendor decision, and a decision you got wrong and corrected.</li>
          </ul>`,
        tip: 'Keep your decision log (your own ADRs) as you work. In interviews, you will never struggle for examples again.'
      },
      {
        heading: 'Follow-up questions to expect',
        html: `
          <ul>
            <li>"Who disagreed, and how did you handle it?"</li>
            <li>"What would have made you choose the other option?"</li>
            <li>"How did you know it worked?"</li>
            <li>"What did it cost?"</li>
            <li>"If you had half the time, what would you have done?"</li>
          </ul>`
      }
    ],
    mistakes: [
      'Telling the story with "we" only, hiding your own part.',
      'Too much context, no trade-offs.',
      'A story where the alternative was obviously bad.',
      'No outcome or numbers.',
      'No hindsight: "I would do exactly the same."'
    ],
    recap: [
      'Structure: context, options, trade-offs and decision, outcome, hindsight.',
      'Show your role clearly.',
      'Pick decisions with real trade-offs and some imperfection.',
      'Prepare three stories and the likely follow-ups.'
    ],
    exercises: [
      {
        id: 'pdx-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which part of the story?',
        instructions: '<p>Sort each sentence into the part of the answer it belongs to.</p>',
        buckets: ['Context', 'Options', 'Trade-offs and decision', 'Outcome', 'Hindsight'],
        items: [
          { text: 'Our reporting jobs ran on the main database and slowed checkout every morning.', bucket: 'Context', why: 'The problem.' },
          { text: 'We could add a read replica, move reports to a warehouse, or reschedule the jobs.', bucket: 'Options', why: 'Alternatives.' },
          { text: 'I pushed for the warehouse: more work now, but reports stopped competing with customers.', bucket: 'Trade-offs and decision', why: 'Choice, cost, your role.' },
          { text: 'Morning checkout p95 dropped from 2.1 s to 400 ms.', bucket: 'Outcome', why: 'Measured result.' },
          { text: 'I would have started with the replica to buy time while we built the warehouse.', bucket: 'Hindsight', why: 'What you would change.' }
        ],
        hint: 'Problem, choices, choice, result, lesson.'
      },
      {
        id: 'pdx-followup',
        kind: 'scenario',
        type: 'choice',
        title: '"Who disagreed?"',
        instructions: '<p>After your story the interviewer asks: "Who disagreed, and what did you do?" Which answer is strongest?</p>',
        options: [
          { text: '"Nobody, everyone agreed."', why: 'Unlikely, and a missed chance.' },
          { text: '"The data team lead worried about running a warehouse. I asked what worried her: on-call load. We chose a managed warehouse and she owned the data model. She became its biggest supporter."', why: 'Yes. Listening, finding the interest, and sharing ownership.' },
          { text: '"My manager overruled them."', why: 'Shows authority, not influence.' },
          { text: '"I went ahead anyway."', why: 'Red flag.' }
        ],
        answer: 1,
        hint: 'Show influence, not force.'
      }
    ],
    quiz: [
      { q: 'Why do interviewers ask about past decisions?', options: ['To fill time', 'To see how you really analyse, decide, influence and learn', 'To check your CV dates', 'To test memory'], answer: 1, explain: 'Real behaviour.' },
      { q: 'Which part does an ADR not usually contain?', options: ['Context', 'Options', 'Hindsight about the outcome', 'Decision'], answer: 2, explain: 'Interviews add the ending.' },
      { q: 'Why include something you would change?', options: ['It looks weak', 'It shows honesty and learning', 'It is required', 'It shortens the answer'], answer: 1, explain: 'Perfect stories sound rehearsed.' },
      { q: 'Using only "we" in your story…', options: ['Is humble and ideal', 'Hides your own part, which is what is being assessed', 'Is required', 'Sounds senior'], answer: 1, explain: 'Say what you did.' },
      { q: 'A good habit for having stories ready is…', options: ['Inventing them', 'Keeping your own decision log as you work', 'Reading blogs', 'Memorising slides'], answer: 1, explain: 'Your personal ADRs.' }
    ],
    project: {
      id: 'pdx-project',
      kind: 'decision',
      title: 'Write your decision story',
      instructions: '<p>Write one real decision from your work or studies (or the reporting example above, if you have none yet) using the five-part structure. Aim for about two minutes spoken.</p>',
      prompts: [
        { label: 'Context', rows: 2 },
        { label: 'Options', rows: 2 },
        { label: 'Trade-offs, decision and your role', rows: 3 },
        { label: 'Outcome', rows: 2 },
        { label: 'Hindsight', rows: 2 }
      ],
      checklist: [
        'Context includes at least one number.',
        'At least two serious options.',
        'Says clearly what you gave up and what you did personally.',
        'A measured or observable outcome.',
        'A specific lesson or change, not "I would do the same".'
      ],
      model: `<p><b>Context:</b> nightly reports ran on our only database and from 8:00 to 9:30 checkout p95 rose to 2.1 s; 12% of morning carts were abandoned.</p>
        <p><b>Options:</b> a read replica for reports; moving reporting to a managed warehouse with a nightly load; rescheduling jobs to the night.</p>
        <p><b>Decision:</b> I wrote the ADR and proposed the warehouse: three weeks of work and a new tool, but reports would never touch the shop again and analysts got faster queries. I paired with the data lead on the model.</p>
        <p><b>Outcome:</b> checkout p95 in the morning fell to 400 ms; abandoned carts dropped to 7%.</p>
        <p><b>Hindsight:</b> I would have added the read replica in week one to stop the pain while we built the warehouse.</p>`,
      hint: 'Numbers and "I".'
    }
  });
})();
