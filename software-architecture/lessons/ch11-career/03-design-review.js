(function () {
  window.LESSONS.push({
    id: 'design-review',
    title: 'ADR and Design Review Walkthroughs',
    summary: 'Defending a design under questioning, in an interview or a real review board. How to present, how to handle hard questions, and when to change your mind.',
    sections: [
      {
        heading: 'Reviews are a skill',
        html: `
          <p>Many architect interviews include a <b>design review</b>: you present a design (yours or a given one) and the panel questions it. Real teams do the same in architecture forums. The goal is not to win but to show that the design is reasoned, that you know its weak spots, and that you can improve it with others.</p>`
      },
      {
        heading: 'Presenting a design',
        html: `
          <ol>
            <li><b>The problem and drivers</b> in two sentences.</li>
            <li><b>The decision</b> in one sentence, before details.</li>
            <li><b>One context and one container diagram.</b></li>
            <li><b>One key scenario</b> walked through, including a failure.</li>
            <li><b>Alternatives and why they lost.</b></li>
            <li><b>Known risks</b>, said before anyone asks.</li>
          </ol>`,
        tip: 'Naming your own weak spots first builds more trust than any diagram.'
      },
      {
        heading: 'Role-play a review',
        html: '<p>You are presenting a design for a food-delivery tracking feature. The panel asks five hard questions. Choose your answers and watch the panel\'s confidence.</p>'
      },
      {
        heading: 'Handling hard questions',
        html: `
          <ul>
            <li><b>Clarify:</b> "Do you mean during normal traffic or a regional outage?"</li>
            <li><b>Acknowledge, then reason:</b> "That is a real risk. Here is how the design handles it, and here is what it costs."</li>
            <li><b>"I don\'t know" is allowed:</b> follow it with how you would find out.</li>
            <li><b>Change your mind gracefully:</b> "That is better than what I proposed; I\'ll update the ADR." Stubbornness is a bigger red flag than an imperfect design.</li>
            <li><b>Park big tangents:</b> "Good point; can we note it as an open question and come back?"</li>
          </ul>`
      },
      {
        heading: 'Reviewing others\' designs',
        html: `
          <p>When you are the reviewer: start from the drivers ("what must this design be good at?"), ask about failure and change scenarios, look for single points of failure, unbounded waits, unclear ownership and missing rollback. Phrase concerns as questions, separate must-fix from nice-to-have, and write the outcome down.</p>`
      }
    ],
    mistakes: [
      'Starting with technology details before the problem and decision.',
      'Treating questions as attacks and getting defensive.',
      'Bluffing instead of saying "I don\'t know, I would check by…".',
      'Refusing a better idea from the panel.',
      'Reviews that end without written outcomes.'
    ],
    recap: [
      'Present: problem, decision, two diagrams, one scenario, alternatives, risks.',
      'Clarify, acknowledge, reason; "I don\'t know" plus a plan is fine.',
      'Changing your mind for a better idea shows strength.',
      'As a reviewer, start from drivers and failure scenarios, and write outcomes down.'
    ],
    exercises: [
      {
        id: 'dr-dontknow',
        kind: 'scenario',
        type: 'choice',
        title: 'A question you cannot answer',
        instructions: '<p>A reviewer asks: "What happens to tracking updates if the message broker loses a partition leader?" You are not sure. Best reply?</p>',
        options: [
          { text: 'Make up a confident answer.', why: 'Bluffing is easy to spot and destroys trust.' },
          { text: '"I\'m not sure how our broker behaves there. My expectation is a few seconds of unavailability and producers retrying; I\'d verify with a failure test in staging and add it to the risks."', why: 'Yes. Honest, reasoned, and with a plan.' },
          { text: '"That will never happen."', why: 'It will.' },
          { text: '"That is out of scope."', why: 'Failure behaviour is in scope.' }
        ],
        answer: 1,
        hint: 'Honesty plus a plan.'
      },
      {
        id: 'dr-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Must-fix or nice-to-have?',
        instructions: '<p>You are reviewing a design. Classify each finding.</p>',
        buckets: ['Must fix before building', 'Nice to have'],
        items: [
          { text: 'The payment call has no timeout and checkout waits on it', bucket: 'Must fix before building', why: 'Can take checkout down.' },
          { text: 'Diagram colours do not match the company template', bucket: 'Nice to have', why: 'Cosmetic.' },
          { text: 'No way to roll back the database migration', bucket: 'Must fix before building', why: 'One-way door with no plan.' },
          { text: 'Service names could be clearer', bucket: 'Nice to have', why: 'Helpful, not blocking.' },
          { text: 'Personal data is copied to a logging service in another country', bucket: 'Must fix before building', why: 'Legal and privacy risk.' }
        ],
        hint: 'Could it cause an outage, a breach or an irreversible mistake?'
      }
    ],
    quiz: [
      { q: 'When presenting a design, state the decision…', options: ['At the very end', 'Early, in one sentence, before the details', 'Never', 'Only if asked'], answer: 1, explain: 'Then support it.' },
      { q: 'Naming your design\'s risks yourself…', options: ['Looks weak', 'Builds trust and shows you understand it', 'Wastes time', 'Is forbidden'], answer: 1, explain: 'Say them first.' },
      { q: 'A panel suggests a better approach. You should…', options: ['Defend yours at all costs', 'Acknowledge it, discuss, and update the design if it is better', 'Ignore it', 'End the meeting'], answer: 1, explain: 'Stubbornness is the red flag.' },
      { q: 'A good reviewer phrases concerns as…', options: ['Orders', 'Questions, separating must-fix from nice-to-have', 'Jokes', 'Silent notes'], answer: 1, explain: 'Help, not gatekeeping.' },
      { q: 'What should every review end with?', options: ['A party', 'Written outcomes: decisions, actions, open questions', 'Nothing', 'A vote on colours'], answer: 1, explain: 'Record it.' }
    ],
    project: {
      id: 'dr-project',
      kind: 'decision',
      title: 'Prepare a five-minute review',
      instructions: '<p>Pick a design from an earlier chapter (for example the ClinicFlow cells or the Northwind order saga). Prepare a five-minute review presentation and your answers to the three hardest questions you expect.</p>',
      prompts: [
        { label: 'Problem, drivers and decision (3 sentences)', rows: 3 },
        { label: 'Key scenario, including a failure', rows: 3 },
        { label: 'Known risks', rows: 2 },
        { label: 'Three hard questions and your answers', rows: 5 }
      ],
      checklist: [
        'Decision stated early and tied to drivers.',
        'Scenario includes a failure path.',
        'Risks named before being asked.',
        'Answers acknowledge costs, and at least one says what would change your mind.'
      ],
      model: `<p><b>Problem and decision:</b> Northwind\'s checkout calls five services in a row and fails on sale days; we need checkout availability and correct money handling. We save a pending order and publish an event, orchestrate payment, stock and shipping as a saga, and choreograph side effects.</p>
        <p><b>Scenario:</b> shipping cannot book a courier after payment; the orchestrator refunds and releases stock, and the customer is told.</p>
        <p><b>Risks:</b> the workflow engine is new to the team; duplicate events; customers see "confirmed" seconds later.</p>
        <p><b>Questions:</b> "Why not pure choreography?" Tracing money flows across services was our main incident cost; one place showing order state is worth a component. "What if the orchestrator is down?" Orders stay pending and resume; checkout still accepts orders. "What would change your mind?" If the team could not run the engine reliably within a quarter, we would fall back to a simpler state machine in the Orders service.</p>`,
      hint: 'Prepare for "why not the other option?".'
    }
  });
})();
