window.LESSONS.push({
  id: 'requirements',
  title: 'Requirements: Functional and Quality',
  summary: 'What a system must do, how well it must do it, and what you are not allowed to change, and how to turn vague wishes like "fast" into requirements you can test.',
  sections: [
    {
      heading: 'Four kinds of requirement',
      html: `
        <p>Before anyone designs anything, they need to know what the system is for. Requirements come in four kinds:</p>
        <table class="tbl">
          <tr><th>Kind</th><th>It answers</th><th>Example for a cinema booking site</th></tr>
          <tr><td><b>Functional</b></td><td>What must the system do?</td><td>A customer can pick seats and pay for tickets.</td></tr>
          <tr><td><b>Quality attribute</b></td><td>How well must it do it?</td><td>Seat maps load in under 1 second for 95% of visits. Two people can never buy the same seat.</td></tr>
          <tr><td><b>Constraint</b></td><td>What is fixed and not up for discussion?</td><td>Must run on the cinema chain's existing cloud account. Must launch before the summer blockbuster.</td></tr>
          <tr><td><b>Assumption</b></td><td>What are we taking for granted?</td><td>Most customers book on phones. No cinema has more than 400 seats.</td></tr>
        </table>
        <p>Functional requirements drive <i>features</i>. <b>Quality attributes and constraints drive the architecture.</b> You could build "pick seats and pay" as one tiny program for a village cinema, or as a large distributed system for a national chain. The functions are the same; the qualities and constraints are not.</p>`
    },
    {
      heading: 'Quality attributes are often unspoken',
      html: `
        <p>People happily list features. They rarely say "and it must still work when ten thousand people try to book at 9:00 sharp when tickets go on sale". But they expect it.</p>
        <ul>
          <li><b>Explicit</b> quality requirements are written down: "the site must handle 5,000 bookings per minute on release day".</li>
          <li><b>Implicit</b> ones are expected but never said: the site must be secure, must not lose a paid booking, must work on a phone.</li>
        </ul>
        <p>Finding the implicit ones is a core architecture skill. Listen for clues: "tickets go on sale at 9:00" hides a huge traffic spike; "we take card payments" hides strict security rules; "it is used in hospitals" hides very high availability needs.</p>`
    },
    {
      heading: 'Constraints and assumptions',
      html: `
        <p><b>Constraints</b> remove options. A fixed budget, a deadline, a law (for example: personal data of EU citizens must be handled under GDPR), a technology the company already owns, or the skills the team has. Constraints are not bad: they make decisions easier because some choices are simply off the table.</p>
        <p><b>Assumptions</b> are dangerous when nobody writes them down. "Nobody will book more than 10 tickets at once" sounds safe until a school books 120. Write assumptions next to your design and check them early. When an assumption turns out wrong, you will know exactly which decisions to revisit.</p>`
    },
    {
      heading: 'Making a requirement measurable',
      html: `
        <p>"The system must be fast" cannot be tested, so it cannot be designed for. Fast for whom? Doing what? Under what load? Architects turn vague wishes into <b>quality attribute scenarios</b> with six parts:</p>
        <ol>
          <li><b>Source</b>: who or what causes the event (a customer, an attacker, a failing disk).</li>
          <li><b>Stimulus</b>: what happens (opens the seat map, sends 1,000 login attempts).</li>
          <li><b>Environment</b>: when (normal day, release-day peak, during a deployment).</li>
          <li><b>Artifact</b>: what part is affected (the booking service, the whole site).</li>
          <li><b>Response</b>: what the system does (shows the map, blocks the attacker).</li>
          <li><b>Response measure</b>: the number that tells you it worked (95% within 1 second, blocked within 10 attempts).</li>
        </ol>
        <p>Put together: <i>"When a customer opens the seat map during the release-day peak, the booking site shows it within 1 second for 95% of requests."</i> Now a designer knows what to aim for, and a tester knows what to measure. Build your own in the widget below.</p>`
    },
    {
      heading: 'Where requirements come from',
      html: `
        <p>Requirements come from <b>stakeholders</b>: everyone who cares about the system. Customers, the business owner, the support team who answer complaints, the operations team who are woken at night when it breaks, security and legal people, and the developers who will maintain it. Each group cares about different qualities:</p>
        <ul>
          <li>Customers: speed, ease of use, that it works.</li>
          <li>The business: time to market, cost, growth.</li>
          <li>Operations: that it is easy to monitor, deploy and recover.</li>
          <li>Developers: that it is easy to change and test.</li>
          <li>Security and legal: privacy, audit trails, compliance.</li>
        </ul>
        <p>Talking to only one group gives you a lopsided architecture. A quick workshop with all of them, asking "what would make this system a failure for you?", uncovers many implicit requirements in an hour.</p>`,
      tip: 'Ask "what would make this a disaster?" rather than "what do you need?". People find it much easier to describe failure than quality.'
    }
  ],
  mistakes: [
    'Designing from the feature list alone. Features rarely decide the architecture; qualities and constraints do.',
    'Accepting "fast", "secure" or "scalable" without a number and a situation.',
    'Leaving assumptions unwritten, so nobody notices when they stop being true.',
    'Talking to one kind of stakeholder only.'
  ],
  recap: [
    'Functional requirements say what the system does; quality attributes say how well; constraints say what is fixed; assumptions say what we take for granted.',
    'Quality attributes and constraints shape the architecture most.',
    'Many quality requirements are implicit: find them by listening for clues.',
    'A quality attribute scenario has source, stimulus, environment, artifact, response and response measure.',
    'Collect requirements from all stakeholders, not just customers.'
  ],
  exercises: [
    {
      id: 'req-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Sort the requirements',
      instructions: '<p>These come from a food delivery startup. Sort each one.</p>',
      buckets: ['Functional', 'Quality attribute', 'Constraint'],
      items: [
        { text: 'Customers can track their courier on a map', bucket: 'Functional', why: 'Something the system does.' },
        { text: 'Restaurants can mark a dish as sold out', bucket: 'Functional', why: 'A feature.' },
        { text: 'Couriers get paid weekly', bucket: 'Functional', why: 'A behaviour of the system.' },
        { text: 'The courier position on the map is never more than 10 seconds old', bucket: 'Quality attribute', why: 'How well the tracking works: a freshness (performance) requirement.' },
        { text: 'Ordering still works if the recommendations service is down', bucket: 'Quality attribute', why: 'An availability / fault tolerance requirement.' },
        { text: 'A new developer can ship a small change on their first day', bucket: 'Quality attribute', why: 'Maintainability and deployability.' },
        { text: 'Must launch in 4 months with a team of 6', bucket: 'Constraint', why: 'Fixed time and team size.' },
        { text: 'Card payments must go through the bank\'s approved payment provider', bucket: 'Constraint', why: 'A choice that is fixed for you.' },
        { text: 'Must run on the company\'s existing cloud account', bucket: 'Constraint', why: 'A fixed technology decision.' }
      ],
      hint: 'Ask: is it about WHAT, HOW WELL, or is it fixed and not negotiable?'
    },
    {
      id: 'req-hidden',
      kind: 'scenario',
      type: 'choice',
      title: 'Spot the hidden requirement',
      instructions: '<p>A brief says: <i>"Our concert ticket site sells tickets for big tours. Tickets for each tour go on sale at a time we announce on social media. Fans pay by card."</i> Which important quality requirement is hidden in this brief?</p>',
      options: [
        { text: 'The site must support dark mode.', why: 'Nothing in the brief points to it, and it does not shape the architecture.' },
        { text: 'The site must survive a huge spike of traffic at the moment sales open, without selling the same seat twice.', why: 'Yes: "on sale at a time we announce" means everyone arrives at once, and tickets are limited, so correctness under load matters.' },
        { text: 'The site must be written in a modern language.', why: 'That is a technology choice, not a requirement from the brief.' },
        { text: 'The site must send a newsletter.', why: 'A possible feature, not hidden in the brief.' }
      ],
      answer: 1,
      hint: 'What happens at the exact moment sales open?'
    },
    {
      id: 'req-scenario-order',
      kind: 'scenario',
      type: 'order',
      title: 'Build a scenario in the right order',
      instructions: '<p>Put the six parts of a quality attribute scenario in their usual order.</p>',
      items: ['Source', 'Stimulus', 'Environment', 'Artifact', 'Response', 'Response measure'],
      hint: 'Who does what, when, to which part, what happens, and how you measure it.'
    }
  ],
  quiz: [
    { q: '"The app lets users reset their password." This is a…', options: ['Functional requirement', 'Quality attribute', 'Constraint', 'Assumption'], answer: 0, explain: 'It says what the system does.' },
    { q: 'Which kinds of requirement shape the architecture most?', options: ['Functional requirements', 'Quality attributes and constraints', 'Button colours', 'Marketing slogans'], answer: 1, explain: 'The same features can be built many ways; qualities and constraints decide which way.' },
    { q: 'Which is a measurable quality requirement?', options: ['The site must be fast', 'The site must be user-friendly', '95% of searches return within 500 ms at 2,000 searches per second', 'The site must scale'], answer: 2, explain: 'It has a situation and a number you can test.' },
    { q: 'What is an implicit requirement?', options: ['One written in bold', 'One everyone expects but nobody wrote down', 'One that is optional', 'A legal constraint'], answer: 1, explain: 'Security and not losing data are classic implicit requirements.' },
    { q: 'In a quality attribute scenario, what is the "response measure"?', options: ['Who caused the event', 'The number that shows the response was good enough', 'The part of the system affected', 'The time of day'], answer: 1, explain: 'For example "within 1 second for 95% of requests".' },
    { q: 'Why write down assumptions?', options: ['So you notice when one stops being true, and know which decisions to revisit', 'Because they are requirements', 'To make the document longer', 'They never change, so it does not matter'], answer: 0, explain: 'Unwritten assumptions fail silently.' }
  ],
  project: {
    id: 'req-project',
    kind: 'decision',
    title: 'Make three wishes measurable',
    instructions: '<p>The owner of an online exam platform for universities says:</p><ul><li>"It must be fast."</li><li>"It must never go down."</li><li>"It must be secure."</li></ul><p>Rewrite each wish as a quality attribute scenario with a source, stimulus, environment, artifact, response and response measure. Exams happen at fixed times, and thousands of students start at once.</p>',
    prompts: [
      { label: '"It must be fast" as a scenario', rows: 3 },
      { label: '"It must never go down" as a scenario', rows: 3 },
      { label: '"It must be secure" as a scenario', rows: 3 }
    ],
    checklist: [
      'Each scenario names who or what causes the event, and what happens.',
      'Each scenario says when (for example, at exam start).',
      'Each scenario ends with a number I could actually measure.',
      'At least one scenario covers the moment thousands of students start together.'
    ],
    model: `<ol>
        <li><b>Fast:</b> When 5,000 students open their exam within the same minute at exam start (environment: peak), the exam service shows the first question within 2 seconds for 99% of students.</li>
        <li><b>Never goes down:</b> When one server fails during a running exam, the platform keeps saving answers with no lost answers, and students see no more than 10 seconds of delay. Over a semester, availability during scheduled exams is at least 99.95%.</li>
        <li><b>Secure:</b> When someone tries to log in as a student with wrong passwords, the login service blocks that account for 15 minutes after 5 failed attempts and alerts staff within 1 minute. Students can never see another student\'s answers.</li>
      </ol>
      <p>Note that "never" became a number. 100% is impossible, so the business must choose how close is close enough.</p>`,
    hint: 'Start each one with "When … during … the … will … within …".'
  }
});
