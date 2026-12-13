window.LESSONS.push({
  id: 'architect-role',
  title: "The Architect's Role and Thinking",
  summary: 'What architects actually do all week, how their knowledge differs from a specialist developer, how they analyse trade-offs, and how much they should control the team.',
  sections: [
    {
      heading: 'What an architect is expected to do',
      html: `
        <p>"Software architect" means different things in different companies, but the job usually includes these eight expectations:</p>
        <ol>
          <li><b>Make architecture decisions</b>, and guide the team to good ones rather than dictating every detail.</li>
          <li><b>Keep analysing the architecture</b>: is it still fit for the business as things change? Architectures decay quietly.</li>
          <li><b>Keep up with trends</b> in technology and practice, so decisions do not age badly.</li>
          <li><b>Make sure decisions are followed</b>, ideally with automated checks (you will write some in chapter 2, lesson 5).</li>
          <li><b>Have broad experience</b> across many technologies, not only one.</li>
          <li><b>Understand the business</b>. A design that ignores what the business needs is a hobby, not architecture.</li>
          <li><b>Work well with people</b>: explain, listen, negotiate, mentor.</li>
          <li><b>Understand the politics</b>. Almost every architecture decision will be challenged by someone with different goals.</li>
        </ol>
        <p>Notice how few of these are "write code". Architects stay technical, but most of the work is thinking, deciding and communicating.</p>`
    },
    {
      heading: 'A week in the life',
      html: `
        <p>Here is what a real week can look like. Click each item in the widget below to see the decision hidden inside it. You will see that architecture happens in meetings, reviews and small conversations as much as in diagrams.</p>`
    },
    {
      heading: 'Breadth over depth',
      html: `
        <p>Picture all technical knowledge as three layers:</p>
        <ul>
          <li><b>Things you know</b>: the languages and tools you use every day.</li>
          <li><b>Things you know you don't know</b>: you have heard of them and roughly what they are for, but could not build with them today.</li>
          <li><b>Things you don't know you don't know</b>: the huge rest. A tool that would solve your problem perfectly, but you have never heard of it.</li>
        </ul>
        <p>Developers grow by making the top layer <b>deep</b>: expert in one stack. Architects need the middle layer to be <b>wide</b>: knowing that five ways to solve a problem exist, and the trade-offs of each, matters more than being the expert in one. A common trap for new architects is trying to stay the deepest expert in everything. Nobody can, and it takes time away from the breadth that the role needs.</p>`
    },
    {
      heading: 'Analysing trade-offs',
      html: `
        <p>Architectural thinking means seeing the cost in every option, not just the benefit. A classic example: an online auction sends each new bid to three other systems (bid tracking, analytics, notifications). Two ways to do it:</p>
        <table class="tbl">
          <tr><th></th><th>One shared topic (publish once, everyone listening gets it)</th><th>A separate queue for each receiver</th></tr>
          <tr><td>Adding a fourth receiver</td><td>Easy: it just starts listening</td><td>The sender must change to send a fourth copy</td></tr>
          <tr><td>Security</td><td>Anyone allowed to listen sees every bid</td><td>Each receiver only gets its own queue</td></tr>
          <tr><td>Different message formats per receiver</td><td>Hard: one message shape for everyone</td><td>Easy: each queue can have its own shape</td></tr>
          <tr><td>Scaling each receiver separately</td><td>Harder to watch each receiver's backlog</td><td>Each queue's length shows who is falling behind</td></tr>
        </table>
        <p>Neither is "best". If the business expects many new receivers, the topic wins. If bids are sensitive and receivers need different data, queues win. Architects lay out options this way, then let the system's priorities decide.</p>`
    },
    {
      heading: 'Business drivers and staying hands-on',
      html: `
        <p>Every architecture decision should trace back to a <b>business driver</b>: "we must launch in three months" (time to market), "we expect ten times more users after the TV advert" (scalability), "a data leak would end the company" (security). When you cannot name the driver behind a decision, question the decision.</p>
        <p>Architects should still write some code, but carefully. If the architect owns a critical feature, they become a bottleneck because meetings keep pulling them away. Better options:</p>
        <ul>
          <li>Build <b>proofs of concept</b> to test a risky idea before the team commits to it.</li>
          <li>Fix small bugs and technical debt, which keeps them in the real code without blocking anyone.</li>
          <li>Write <b>automation</b>: scripts and checks that enforce architecture rules.</li>
          <li>Do code reviews, focusing on structure and boundaries.</li>
        </ul>`
    },
    {
      heading: 'How much should the architect control?',
      html: `
        <p>Two failure modes sit at the ends of a scale:</p>
        <ul>
          <li><b>The control freak</b> decides everything, down to class names and libraries. The team stops thinking, waits for permission, and gets frustrated.</li>
          <li><b>The armchair architect</b> draws boxes, hands them over and disappears. The team fills the gaps with guesses, and the real system drifts away from the drawing.</li>
        </ul>
        <p>An <b>effective architect</b> sets clear boundaries (the decisions that matter for the whole system) and leaves room inside them. How tight those boundaries should be depends on the team: a new, inexperienced team on a complex system needs more guidance; a strong, experienced team on a familiar problem needs less. Use the slider below to feel the difference.</p>`,
      tip: 'A good test: can the team explain WHY each architecture rule exists? If not, either the rule is not needed or the architect has not explained it.'
    }
  ],
  mistakes: [
    'Trying to be the deepest expert in every technology instead of knowing many options and their trade-offs.',
    'Taking ownership of critical features, then becoming the bottleneck the whole team waits on.',
    'Making decisions without naming the business driver behind them.',
    'Controlling every detail, or the opposite: handing over diagrams and disappearing.'
  ],
  recap: [
    'Architects decide, keep analysing, keep current, check that decisions are followed, and work with people and the business.',
    'Breadth of knowledge (knowing the options) matters more for architects than depth in one tool.',
    'Trade-off analysis lays out what each option gains and costs; the system priorities pick the winner.',
    'Tie every decision to a business driver.',
    'Stay hands-on through proofs of concept, small fixes, automation and reviews, not critical-path features.',
    'Match how tightly you control the team to its experience and the problem complexity.'
  ],
  exercises: [
    {
      id: 'ar-who',
      kind: 'scenario',
      type: 'sort',
      title: 'Whose decision is it?',
      instructions: '<p>For a team building an online shop, sort each decision: does the architect set it for the whole system, or should the developing team decide it inside the architect\'s boundaries?</p>',
      buckets: ['Architect sets it', 'Team decides it'],
      items: [
        { text: 'Orders and payments are separate services that talk through messages', bucket: 'Architect sets it', why: 'A system-wide structure decision that is expensive to change.' },
        { text: 'Customer data must stay in the EU', bucket: 'Architect sets it', why: 'A legal constraint that affects storage and hosting everywhere.' },
        { text: 'Every service exposes health checks and metrics in the same way', bucket: 'Architect sets it', why: 'A cross-cutting rule that keeps the system operable.' },
        { text: 'Which testing library the payments team uses', bucket: 'Team decides it', why: 'Local to the team; easy to change; no system-wide trade-off.' },
        { text: 'How the checkout page code is split into functions', bucket: 'Team decides it', why: 'Code-level design inside one component.' },
        { text: 'The order of the fields on the address form', bucket: 'Team decides it', why: 'A UI design choice.' }
      ],
      hint: 'Would the choice matter to other teams, or be very expensive to undo?'
    },
    {
      id: 'ar-topic',
      kind: 'scenario',
      type: 'choice',
      title: 'Topic or queues?',
      instructions: '<p>A bank sends each new transaction to three receivers: fraud checking, monthly statements and a marketing team. The marketing team must <b>not</b> see account numbers, and each receiver needs different fields. Which option fits best?</p>',
      options: [
        { text: 'One shared topic that sends the full transaction to everyone.', why: 'Marketing would receive account numbers, and everyone gets the same message shape.' },
        { text: 'A separate queue per receiver, each with only the fields that receiver needs.', why: 'Yes: security and different formats are the priorities here, and that is exactly what separate queues give you.' },
        { text: 'Have each receiver read directly from the bank\'s main database.', why: 'That ties every receiver to the database structure and exposes all data to all of them.' },
        { text: 'Email the transactions to each team.', why: 'Not a system design.' }
      ],
      answer: 1,
      hint: 'Which two rows of the trade-off table matter most here?'
    }
  ],
  quiz: [
    { q: 'Which knowledge should an architect grow most?', options: ['Depth in one framework', 'Breadth: knowing many options and their trade-offs', 'Memorising syntax', 'Only business knowledge'], answer: 1, explain: 'Architects choose between options, so they need to know that options exist and what each costs.' },
    { q: 'Why should an architect avoid owning critical-path features?', options: ['Architects cannot code', 'Meetings pull them away, so the feature (and the team) waits on them', 'It is against the rules', 'Features are not important'], answer: 1, explain: 'They become a bottleneck. Proofs of concept, small fixes and automation are better ways to stay hands-on.' },
    { q: 'What is a business driver?', options: ['The person who drives the CEO', 'The business need behind a decision, such as time to market or security', 'A device driver', 'A sales target only'], answer: 1, explain: 'Every architecture decision should trace back to a need of the business.' },
    { q: 'An architect draws boxes, hands them over, and is never seen again. This is…', options: ['The effective architect', 'The control freak', 'The armchair architect', 'A product owner'], answer: 2, explain: 'The armchair architect leaves the team to fill gaps, and the real system drifts from the drawing.' },
    { q: 'A new team works on a complex, unfamiliar system. How much guidance should the architect give?', options: ['None at all', 'More guidance and tighter boundaries', 'Exactly the same as for any team', 'Write all the code for them'], answer: 1, explain: 'Inexperienced teams on complex problems need tighter boundaries; experienced teams on familiar problems need fewer.' },
    { q: 'In the auction example, what is a strength of one shared topic over separate queues?', options: ['Better security', 'Adding a new receiver does not require changing the sender', 'Each receiver gets its own message format', 'Easier to see each receiver\'s backlog'], answer: 1, explain: 'New listeners can just subscribe. The other three are strengths of separate queues.' }
  ],
  project: {
    id: 'ar-project',
    kind: 'decision',
    title: 'Write a trade-off analysis',
    instructions: '<p>A school wants to send a message every time a student submits homework. Three systems need it today: the teacher\'s dashboard, the parents\' app and the grading system. More systems may be added next year. Student names and grades are sensitive.</p><p>Compare <b>one shared topic</b> with <b>a queue per receiver</b> and recommend one.</p>',
    prompts: [
      { label: 'What the shared topic gains and costs here', rows: 3 },
      { label: 'What separate queues gain and cost here', rows: 3 },
      { label: 'Your recommendation and the business driver behind it', rows: 3 }
    ],
    checklist: [
      'I named at least one gain and one cost for each option.',
      'I considered that more receivers may be added.',
      'I considered that the data is sensitive.',
      'My recommendation names which priority won, and why.'
    ],
    model: `<p><b>Shared topic.</b> Gains: next year\'s new systems can just start listening, and the sender stays simple. Costs: every listener sees every field, including grades, and all receivers must accept the same message shape.</p>
      <p><b>Queue per receiver.</b> Gains: each receiver gets only what it needs (the parents\' app could get a "submitted" flag without the grade), and each queue shows who is falling behind. Costs: the sender changes every time a receiver is added, and there are more things to run.</p>
      <p><b>Recommendation:</b> a shared topic carrying a <i>minimal</i> event ("student 123 submitted homework 45"), and receivers that need details fetch them from the homework service, which checks permissions. This keeps it easy to add receivers (the growth driver) while sensitive data never travels to everyone (the privacy driver). If the school expected no new receivers, separate queues would be simpler.</p>`,
    hint: 'You can combine ideas: a topic does not have to carry every field.'
  }
});
