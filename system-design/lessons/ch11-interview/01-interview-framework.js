(function () {
  window.LESSONS.push({
    id: 'interview-framework',
    title: 'The System Design Interview Framework',
    summary: 'A 45-minute plan for any system design interview: clarify, estimate, define the API, draw the high-level design, go deep on one or two parts, and wrap up with bottlenecks and evolution. Plus what interviewers actually score.',
    sections: [
      {
        heading: 'What the interview is really testing',
        html: `
          <p>"Design a chat app in 45 minutes" is not a test of whether you know how a famous company built theirs. Interviewers watch <b>how you think</b>:</p>
          <table class="tbl">
            <tr><th>Area</th><th>What they look for</th></tr>
            <tr><td>Problem exploration</td><td>You ask questions that change the design before drawing</td></tr>
            <tr><td>Estimation</td><td>Quick, rounded numbers that drive decisions</td></tr>
            <tr><td>High-level design</td><td>A clear, complete flow with sensible building blocks</td></tr>
            <tr><td>Depth</td><td>You can go deep on the hardest part and know the trade-offs</td></tr>
            <tr><td>Trade-offs and failure</td><td>You name alternatives, failure modes and what you would monitor</td></tr>
            <tr><td>Communication</td><td>You drive the conversation, check in, and manage time</td></tr>
          </table>`
      },
      {
        heading: 'The 45-minute plan',
        html: `
          <table class="tbl">
            <tr><th>Minutes</th><th>Phase</th><th>Output</th></tr>
            <tr><td>0-5</td><td>Clarify requirements</td><td>Functional list, non-functional targets, what is out of scope</td></tr>
            <tr><td>5-10</td><td>Estimate</td><td>Requests/s (average and peak), storage, bandwidth, read:write ratio</td></tr>
            <tr><td>10-15</td><td>API and data</td><td>3-5 endpoints, the main records and their keys</td></tr>
            <tr><td>15-25</td><td>High-level design</td><td>Boxes and arrows covering every requirement end to end</td></tr>
            <tr><td>25-38</td><td>Deep dive</td><td>The hardest one or two parts, with alternatives compared</td></tr>
            <tr><td>38-45</td><td>Wrap up</td><td>Bottlenecks, failures, monitoring, what changes at 10x</td></tr>
          </table>
          <p>Step through the scene below to watch a design grow phase by phase.</p>`
      },
      {
        heading: 'Driving the conversation',
        html: `
          <ul>
            <li><b>Say the plan out loud</b> at the start: "I'll clarify, estimate, sketch the design, then go deep on the feed. Sound good?"</li>
            <li><b>Check in</b> at each transition: "Does this cover what you had in mind before I go deeper?"</li>
            <li><b>Let the interviewer steer</b> the deep dive if they want: their question is a hint about what they score.</li>
            <li><b>Write things down</b>: requirements and numbers on the side of the board, so you can point back to them when you justify a choice.</li>
            <li><b>Watch the clock</b>: a perfect design for half the problem scores worse than a sound design for all of it.</li>
          </ul>`,
        tip: 'If you get stuck, say what you are weighing. Silence is the only truly bad answer.'
      },
      {
        heading: 'Common traps',
        html: `
          <ul>
            <li>Jumping into a famous architecture ("I'd use Kafka and Cassandra") before requirements.</li>
            <li>Estimates that take 10 minutes and are never used.</li>
            <li>A deep dive on the easy part (the login page) while ignoring the hard part (fan-out).</li>
            <li>No failures discussed: every design should say what happens when a box dies.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Drawing before clarifying.',
      'Spending a third of the time on estimates.',
      'Not checking in with the interviewer.',
      'Running out of time before the wrap-up.'
    ],
    recap: [
      'Interviewers score thinking: exploration, numbers, design, depth, trade-offs, communication.',
      'Plan: clarify 5, estimate 5, API 5, design 10, deep dive 13, wrap up 7.',
      'State the plan, check in, write down requirements and numbers.',
      'Deep-dive the hardest part; always cover failures.'
    ],
    exercises: [
      {
        id: 'ifw-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the phases',
        instructions: '<p>Put the phases of a 45-minute design interview in order.</p>',
        items: ['Clarify requirements', 'Estimate scale', 'Define the API and data', 'Draw the high-level design', 'Deep dive on the hardest part', 'Bottlenecks, failures and 10x'],
        hint: 'Questions first, failures last.'
      },
      {
        id: 'ifw-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Helps or hurts?',
        instructions: '<p>Sort each interview behaviour.</p>',
        buckets: ['Helps', 'Hurts'],
        items: [
          { text: 'Stating the plan at the start', bucket: 'Helps', why: 'Shows you drive the conversation.' },
          { text: 'Naming a famous database in the first minute', bucket: 'Hurts', why: 'Tools before requirements.' },
          { text: 'Writing the numbers on the board', bucket: 'Helps', why: 'You can point back to them.' },
          { text: 'Thinking silently for three minutes', bucket: 'Hurts', why: 'The interviewer cannot score what they cannot hear.' },
          { text: 'Asking "should I go deeper on the feed or storage?"', bucket: 'Helps', why: 'Lets the interviewer steer.' },
          { text: 'Skipping failures to finish the diagram', bucket: 'Hurts', why: 'Failure handling is scored.' }
        ],
        hint: 'Would the interviewer be able to see your thinking?'
      }
    ],
    quiz: [
      { q: 'The first five minutes of a design interview should be…', options: ['Clarifying requirements', 'Drawing the database schema', 'Choosing a cloud provider', 'Writing code'], answer: 0, explain: 'Questions change the design.' },
      { q: 'Interviewers mostly score…', options: ['How you reason and communicate', 'Whether you know a company\'s real design', 'Your typing speed', 'Exact numbers'], answer: 0, explain: 'Thinking, not trivia.' },
      { q: 'The deep dive should focus on…', options: ['The hardest or most important part', 'The login page', 'Whatever you know best regardless', 'The CSS'], answer: 0, explain: 'Where the design is really tested.' },
      { q: 'If the interviewer asks about a specific component, you should…', options: ['Treat it as a hint and go there', 'Ignore it and keep your plan', 'Restart', 'Change the requirements'], answer: 0, explain: 'They are telling you what they score.' },
      { q: 'A good wrap-up covers…', options: ['Bottlenecks, failures, monitoring and growth', 'Only a summary of boxes', 'Salary', 'Nothing'], answer: 0, explain: 'Show you think beyond the happy path.' }
    ],
    project: {
      id: 'ifw-project',
      kind: 'decision',
      title: 'Write your interview script',
      instructions: '<p>Write the exact sentences you will use at each transition of a 45-minute interview, so they become a habit.</p>',
      prompts: [
        { label: 'Opening (stating the plan)', rows: 2 },
        { label: 'Moving from requirements to estimates to design', rows: 3 },
        { label: 'Inviting the interviewer to steer the deep dive', rows: 2 },
        { label: 'Closing summary', rows: 2 }
      ],
      checklist: [
        'States the plan and asks for agreement.',
        'Summarises requirements before moving on.',
        'Offers a choice of deep dives.',
        'Closes with a two-sentence summary plus risks.'
      ],
      model: `<ul>
        <li><b>Opening:</b> "I'll start with a few questions, estimate the scale, sketch the API and the high-level design, then go deep on the hardest part. Does that work?"</li>
        <li><b>Transitions:</b> "So: post, follow, read feed; 200M daily users; feed under 200 ms; slightly stale is fine. Let me size that." … "With 100k reads/s the read path matters most. Here's the overall design."</li>
        <li><b>Deep dive:</b> "The interesting parts are fan-out and storage. Which would you like me to go into?"</li>
        <li><b>Close:</b> "A hybrid push/pull feed with cached timelines meets the latency goal. The main risks are celebrity spikes and cache failures; I'd monitor fan-out lag and cache hit ratio."</li>
      </ul>`,
      hint: 'Short, plain sentences you can say under stress.'
    }
  });
})();
