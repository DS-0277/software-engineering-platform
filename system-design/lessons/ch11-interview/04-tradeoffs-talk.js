(function () {
  window.LESSONS.push({
    id: 'tradeoffs-talk',
    title: 'Talking About Trade-offs',
    summary: 'How to sound like someone who has run systems: a simple sentence pattern for every decision, naming alternatives, handling "what if this fails?", and changing your mind gracefully when the interviewer adds a constraint.',
    sections: [
      {
        heading: 'A sentence pattern for decisions',
        html: `
          <p>Use this shape for every non-obvious choice:</p>
          <p style="font-size:1.05em"><b>"I'll use X because [requirement]. The alternative is Y, which would [benefit], but [cost]. The risk with X is Z, and I'd handle it by [mitigation]."</b></p>
          <p>Example: "I'll use fan-out on write for normal accounts because feed reads must be under 200 ms. Fan-out on read would make posting cheap, but every feed load would query hundreds of timelines. The risk is celebrities with millions of followers, so I'd pull their posts at read time instead."</p>`
      },
      {
        heading: 'Answering "what if this fails?"',
        html: `
          <p>Walk through four questions, out loud:</p>
          <ol>
            <li><b>What breaks for users?</b> ("Feeds still load from cache; posting is delayed.")</li>
            <li><b>How do we notice?</b> ("Fan-out lag alert, error rate on the post API.")</li>
            <li><b>How does it recover?</b> ("Workers restart and resume from the stream offset.")</li>
            <li><b>Can we lose data?</b> ("No: posts are stored before fan-out.")</li>
          </ol>
          <p>Practise with the failure drill cards below.</p>`
      },
      {
        heading: 'When the interviewer changes the rules',
        html: `
          <p>"Now the traffic is 10× higher." "Now it must work offline." This is not a trap; it tests whether you can evolve a design. Say what still holds, what breaks first, and the smallest change that fixes it. Changing your mind with a reason is a strength.</p>`,
        tip: 'Phrases that help: "Given that new constraint, the first thing to break is…", "I would revisit my earlier choice of…".'
      }
    ],
    mistakes: [
      'Giving one option with no alternative.',
      'Saying "it depends" without saying on what.',
      'Defending a choice after the constraint that justified it is gone.',
      'Answering "what if it fails?" with "it won\'t".'
    ],
    recap: [
      'Decision = choice + requirement + alternative + cost + risk + mitigation.',
      'Failures: user impact, detection, recovery, data loss.',
      'New constraints: what holds, what breaks first, smallest change.',
      '"It depends on X" is fine if you then pick for the stated X.'
    ],
    exercises: [
      {
        id: 'tdo-best',
        kind: 'scenario',
        type: 'choice',
        title: 'The strongest answer',
        instructions: '<p>The interviewer asks why you chose a queue between ordering and email. Which answer is strongest?</p>',
        options: [
          { text: '"Queues are best practice."', why: 'No requirement, no trade-off.' },
          { text: '"Because the email provider is slow and sometimes down, and the order must succeed anyway. A direct call would be simpler, but couples checkout to the provider. The risk is duplicate emails, so the worker de-duplicates by order id."', why: 'Yes: requirement, alternative, cost, risk and mitigation.' },
          { text: '"It depends."', why: 'On what?' },
          { text: '"Big companies use queues."', why: 'Appeal to authority.' }
        ],
        answer: 1,
        hint: 'Look for the full sentence pattern.'
      },
      {
        id: 'tdo-fail',
        kind: 'scenario',
        type: 'order',
        title: 'Walk through a failure',
        instructions: '<p>The cache cluster dies. Put your explanation in the recommended order.</p>',
        items: [
          'Users see slower pages; the database takes the full read load',
          'Alerts fire on cache errors and database latency',
          'Requests fall back to the database with load shedding; the cache is restarted and warmed',
          'No data is lost because the cache only holds copies'
        ],
        hint: 'Impact, detection, recovery, data.'
      }
    ],
    quiz: [
      { q: 'A good decision statement includes…', options: ['The requirement, an alternative, the cost and the risk', 'Only the technology name', 'A company name', 'Nothing but confidence'], answer: 0, explain: 'The full pattern.' },
      { q: '"What if it fails?" should be answered with…', options: ['Impact, detection, recovery and data loss', '"It won\'t fail"', 'A new design', 'A joke'], answer: 0, explain: 'Four questions.' },
      { q: 'When the interviewer adds a new constraint you should…', options: ['Say what breaks first and the smallest change', 'Defend the old design', 'Start over silently', 'Refuse'], answer: 0, explain: 'Evolve the design.' },
      { q: '"It depends" is acceptable when…', options: ['You say on what, then choose for the given case', 'Always, alone', 'Never', 'Only at the start'], answer: 0, explain: 'Then commit.' },
      { q: 'Changing your mind after new information is…', options: ['A strength if you give the reason', 'Always bad', 'Forbidden', 'Irrelevant'], answer: 0, explain: 'Shows judgement.' }
    ],
    project: {
      id: 'tdo-project',
      kind: 'decision',
      title: 'Five decisions, out loud',
      instructions: '<p>Take any case study from Chapters 9-10. Write five of its key decisions using the sentence pattern, and one failure walk-through.</p>',
      prompts: [
        { label: 'Decisions 1-3', rows: 5 },
        { label: 'Decisions 4-5', rows: 4 },
        { label: 'Failure walk-through', rows: 4 }
      ],
      checklist: [
        'Each decision has requirement, alternative, cost, risk, mitigation.',
        'Failure covers impact, detection, recovery, data.',
        'Language is plain and short.'
      ],
      model: '<p>Example (chat): "I\'ll keep WebSocket connections on gateway servers because messages must arrive in under a second. Polling would be simpler but wastes requests and adds delay. The risk is a gateway crash dropping 100k connections, so clients reconnect with jitter and resync from their last sequence number."</p>',
      hint: 'Read them out loud, timed: about 20 seconds each.'
    }
  });
})();
