window.LESSONS.push({
  id: 'quality-map',
  title: 'The Quality Attribute Map',
  summary: 'The nine product qualities of ISO/IEC 25010:2023, operational, structural and cross-cutting characteristics, explicit and implicit ones, and why you pick only a few.',
  sections: [
    {
      heading: 'What a quality attribute is',
      html: `
        <p>A <b>quality attribute</b> (architects also say <i>architecture characteristic</i> or <i>"-ility"</i>) describes <b>how well</b> a system does its job rather than <b>what</b> it does. "Customers can pay by card" is a function. "Payments succeed 99.99% of the time and card numbers are never stored in plain text" are qualities.</p>
        <p>Three tests tell you a quality really is an <b>architecture</b> characteristic:</p>
        <ol>
          <li>It is about something other than the features (it is not a function).</li>
          <li>It <b>shapes the structure</b>: you would design differently because of it.</li>
          <li>It is <b>critical to success</b>: getting it wrong would hurt the business.</li>
        </ol>
        <p>"The logo is blue" fails all three. "The site handles 50,000 users during the yearly sale" passes all three.</p>`
    },
    {
      heading: 'The ISO/IEC 25010 map',
      html: `
        <p>There are dozens of "-ilities". To keep them organised, the international standard <b>ISO/IEC 25010</b> (updated in 2023) groups product quality into nine characteristics, each with sub-characteristics:</p>
        <table class="tbl">
          <tr><th>Characteristic</th><th>Some sub-characteristics</th></tr>
          <tr><td>Functional suitability</td><td>completeness, correctness, appropriateness</td></tr>
          <tr><td>Performance efficiency</td><td>time behaviour, resource use, capacity</td></tr>
          <tr><td>Compatibility</td><td>co-existence, interoperability</td></tr>
          <tr><td>Interaction capability</td><td>learnability, operability, user error protection, inclusivity</td></tr>
          <tr><td>Reliability</td><td>faultlessness, availability, fault tolerance, recoverability</td></tr>
          <tr><td>Security</td><td>confidentiality, integrity, non-repudiation, accountability, authenticity, resistance</td></tr>
          <tr><td>Maintainability</td><td>modularity, reusability, analysability, modifiability, testability</td></tr>
          <tr><td>Flexibility</td><td>adaptability, installability, replaceability, scalability</td></tr>
          <tr><td>Safety</td><td>operational constraint, risk identification, fail-safe, hazard warning</td></tr>
        </table>
        <p>You do not need to memorise it. Use it as a <b>checklist</b> so you do not forget a whole area. Explore it in the clickable map below: each slice shows its sub-characteristics and a question to ask your stakeholders.</p>`
    },
    {
      heading: 'Operational, structural and cross-cutting',
      html: `
        <p>Architects also group characteristics by <b>where they show up</b>:</p>
        <ul>
          <li><b>Operational</b>: how the system behaves while it runs. Performance, scalability, elasticity, availability, reliability, recoverability.</li>
          <li><b>Structural</b>: how the code and parts are organised. Maintainability, testability, deployability, extensibility, portability.</li>
          <li><b>Cross-cutting</b>: everywhere at once. Security, privacy, accessibility, legal compliance, usability.</li>
        </ul>
        <p>Operational ones are measured on the running system (seconds, percentages). Structural ones are measured on the code and the team (how long a change takes, how often you can deploy). Cross-cutting ones need checks at every level.</p>`
    },
    {
      heading: 'Explicit and implicit',
      html: `
        <p>Some characteristics appear in the requirements ("must handle the Black Friday peak"). Others are <b>implicit</b>: nobody says them, but everyone assumes them. Security, a basic level of availability, and not losing data are almost always implicit.</p>
        <p>Be careful in both directions. Missing an implicit characteristic can sink a project. But turning every possible "-ility" into a requirement is just as harmful, because each one has a cost.</p>`
    },
    {
      heading: 'Pick a few: the least-worst architecture',
      html: `
        <p>Every characteristic you support makes the design more complex. Supporting <i>maximum</i> performance, availability, security, scalability, flexibility and simplicity at once is impossible: many of them pull against each other (you will see this in lesson 6).</p>
        <p>So architects pick the <b>top three</b> or so that matter most for this system, support the others "well enough", and accept the trade-offs. The goal is not the best possible architecture, which does not exist. It is the <b>least-worst architecture</b>: the one whose weaknesses hurt this business least.</p>
        <p>A useful exercise with stakeholders: give them a list of characteristics and ask them to choose only three. The conversation that follows ("but surely security matters more than speed?") reveals what really matters.</p>`,
      tip: 'If everything is a priority, nothing is. Push stakeholders to rank, even when they resist.'
    }
  ],
  mistakes: [
    'Listing twenty "-ilities" as requirements. Each one costs complexity; pick the few that matter most.',
    'Forgetting implicit characteristics like security and data safety because nobody mentioned them.',
    'Confusing a feature with a quality ("supports PDF export" is a function, not an -ility).',
    'Treating the ISO list as something to satisfy completely instead of a checklist to jog your memory.'
  ],
  recap: [
    'A quality attribute (architecture characteristic) is about how well, shapes the structure, and is critical to success.',
    'ISO/IEC 25010:2023 lists nine product qualities; use it as a checklist.',
    'Operational characteristics show up at run time, structural ones in code and teams, cross-cutting ones everywhere.',
    'Many characteristics are implicit; find them.',
    'Pick the top few and aim for the least-worst architecture.'
  ],
  exercises: [
    {
      id: 'qm-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Which characteristic?',
      instructions: '<p>Sort each requirement into the ISO characteristic it belongs to.</p>',
      buckets: ['Performance efficiency', 'Reliability', 'Security', 'Maintainability', 'Flexibility'],
      items: [
        { text: 'Search results appear within 300 ms', bucket: 'Performance efficiency', why: 'Time behaviour.' },
        { text: 'One server uses at most 2 GB of memory', bucket: 'Performance efficiency', why: 'Resource use.' },
        { text: 'If a disk fails, no confirmed order is lost', bucket: 'Reliability', why: 'Fault tolerance and recoverability.' },
        { text: 'The site is up 99.9% of the month', bucket: 'Reliability', why: 'Availability is part of reliability in ISO 25010.' },
        { text: 'Only managers can see salaries', bucket: 'Security', why: 'Confidentiality.' },
        { text: 'Every refund is recorded with who approved it', bucket: 'Security', why: 'Accountability and non-repudiation.' },
        { text: 'A new tax rule can be added by changing one module', bucket: 'Maintainability', why: 'Modularity and modifiability.' },
        { text: 'Each module can be tested on its own', bucket: 'Maintainability', why: 'Testability.' },
        { text: 'The system can grow from 1,000 to 100,000 users by adding servers', bucket: 'Flexibility', why: 'Scalability sits under flexibility in the 2023 edition.' },
        { text: 'We can swap the email provider without touching other code', bucket: 'Flexibility', why: 'Replaceability.' }
      ],
      hint: 'Use the clickable map in the lesson: each slice lists its sub-characteristics.'
    },
    {
      id: 'qm-three-tests',
      kind: 'scenario',
      type: 'choice',
      title: 'Is it an architecture characteristic?',
      instructions: '<p>Which of these is an <b>architecture</b> characteristic by the three tests (not a feature, shapes the structure, critical to success)?</p>',
      options: [
        { text: 'Users can export a report as PDF.', why: 'That is a feature (a function).' },
        { text: 'The welcome page uses a friendly tone.', why: 'Important for users, but it does not shape the structure.' },
        { text: 'Exam answers must be saved even if a server crashes mid-exam.', why: 'Yes: it is about how well, it forces design choices (where and how answers are stored), and failing it would be a disaster.' },
        { text: 'The admin screen has a search box.', why: 'A feature.' }
      ],
      answer: 2,
      hint: 'Which one would change how you build the system, not just what it shows?'
    }
  ],
  quiz: [
    { q: 'Which is a quality attribute rather than a feature?', options: ['Users can upload a photo', 'Photos appear within 2 seconds after upload for 95% of users', 'Users can delete a comment', 'There is a settings page'], answer: 1, explain: 'It says how well, with a measure.' },
    { q: 'In ISO/IEC 25010:2023, where does scalability sit?', options: ['Security', 'Flexibility', 'Safety', 'Compatibility'], answer: 1, explain: 'The 2023 edition put scalability under flexibility.' },
    { q: 'Deployability and testability are mostly…', options: ['Operational characteristics', 'Structural characteristics', 'Features', 'Constraints'], answer: 1, explain: 'They are about how the code and the parts are organised.' },
    { q: 'Why not support every quality attribute to the maximum?', options: ['It is illegal', 'Each adds complexity and many conflict, so the system would be impossible to build well', 'Quality attributes do not matter', 'Only managers choose them'], answer: 1, explain: 'Pick a few; support the rest well enough.' },
    { q: 'What is the "least-worst architecture"?', options: ['A poor architecture', 'The architecture whose weaknesses hurt this business least, since a perfect one does not exist', 'The cheapest architecture', 'An architecture with no trade-offs'], answer: 1, explain: 'Every architecture has weaknesses; choose the ones you can live with.' },
    { q: 'Which is usually an implicit characteristic?', options: ['A button label', 'Security', 'A new report', 'The colour scheme'], answer: 1, explain: 'Users rarely say it, but everyone expects it.' }
  ],
  project: {
    id: 'qm-project',
    kind: 'decision',
    title: 'Choose the top three',
    instructions: '<p>A city is building an app for booking public sports courts. Residents book up to 7 days ahead; new slots open every night at midnight and the popular ones go in seconds. The app takes small payments. The city has a small IT team and a tight budget.</p><p>Pick the <b>top three</b> characteristics, say why, and name one characteristic you deliberately do <b>not</b> prioritise.</p>',
    prompts: [
      { label: 'Characteristic 1 and why', rows: 2 },
      { label: 'Characteristic 2 and why', rows: 2 },
      { label: 'Characteristic 3 and why', rows: 2 },
      { label: 'One characteristic you do NOT prioritise, and why that is acceptable', rows: 2 }
    ],
    checklist: [
      'Each choice points to a clue in the brief.',
      'At least one choice covers the midnight rush.',
      'I considered the small team and budget.',
      'I named a characteristic I am not prioritising and explained the risk.'
    ],
    model: `<ol>
        <li><b>Elasticity / scalability</b>: at midnight, demand jumps for a few minutes. The system must cope with the spike without paying for big servers all day.</li>
        <li><b>Correctness under concurrency (reliability, faultlessness)</b>: two residents must never get the same court. A double booking is the most visible failure possible.</li>
        <li><b>Maintainability / simplicity</b>: the city has a small team. A design they can understand, run and change matters more than clever technology.</li>
      </ol>
      <p><b>Not prioritised: extreme availability.</b> If the app is down for an hour at 3 a.m. once a year, residents can book later. Aiming for 99.99% would need a far more complex and costly setup. Security still matters (payments), but handing card handling to a payment provider keeps that simpler.</p>`,
    hint: 'Look for clues: "go in seconds", "small team", "tight budget", "payments".'
  }
});
