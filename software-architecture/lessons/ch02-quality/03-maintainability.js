window.LESSONS.push({
  id: 'maintainability',
  title: 'Maintainability, Testability, Deployability',
  summary: 'The structural characteristics that decide how fast a team can keep changing a system: how easy it is to understand, change, test, release and run.',
  sections: [
    {
      heading: 'Most of a system\'s life is change',
      html: `
        <p>Writing the first version of a system is the short part. Then come years of new features, bug fixes, new laws, new partners, new devices. Studies of real systems keep finding that most of the total cost is spent <b>after</b> the first release.</p>
        <p><b>Maintainability</b> is how easily a system can be changed without breaking it. ISO 25010 splits it into:</p>
        <ul>
          <li><b>Modularity</b>: a change in one part rarely forces changes elsewhere.</li>
          <li><b>Reusability</b>: parts can be used in more than one place.</li>
          <li><b>Analysability</b>: you can find out what a part does, and what a change would affect, quickly.</li>
          <li><b>Modifiability</b>: changes can be made without adding bugs or slowing things down.</li>
          <li><b>Testability</b>: you can check that a part works, quickly and automatically.</li>
        </ul>`
    },
    {
      heading: 'How structure decides the cost of change',
      html: `
        <p>Imagine two teams building the same product. Team A skips structure to go fast: any code can call any other code, there are few automated tests, and the database tables are shared by everything. Team B spends some time on boundaries between modules and on automated tests.</p>
        <p>For the first months, Team A ships more. Then every change starts touching more code, bugs appear in unrelated places, and people get scared to change anything. Team B ships a bit less at first but keeps a steady pace for years. Play with the simulator below: change how much effort goes into structure and watch features per month over three years.</p>
        <p>The worst end state has a name: the <b>big ball of mud</b>, a system with no recognisable structure where everything depends on everything. It is the most common architecture in the world, because nobody chooses it: it is what you get when nobody chooses anything.</p>`
    },
    {
      heading: 'Testability',
      html: `
        <p>A part is testable when you can check it on its own, quickly, with predictable results. Architecture affects this a lot:</p>
        <ul>
          <li>If the pricing logic is mixed into web page code and database calls, you can only test it by starting a web server and a database. Tests are slow and fragile.</li>
          <li>If pricing lives in its own module with clear inputs and outputs, a test can call it directly thousands of times per second.</li>
        </ul>
        <p>Testable designs separate <b>decisions</b> (business rules) from <b>side effects</b> (databases, networks, emails), and let you swap real dependencies for fake ones in tests. Chapter 4's hexagonal architecture is built around exactly this idea.</p>`
    },
    {
      heading: 'Deployability',
      html: `
        <p><b>Deployability</b> is how easily, safely and often you can put a new version into production. Research by the DORA programme (DevOps Research and Assessment) found four measures that separate strong teams from weak ones:</p>
        <table class="tbl">
          <tr><th>Measure</th><th>Question</th><th>Strong teams</th></tr>
          <tr><td>Deployment frequency</td><td>How often do you release?</td><td>Many times a day, on demand</td></tr>
          <tr><td>Lead time for changes</td><td>From code committed to running in production?</td><td>Less than a day</td></tr>
          <tr><td>Change failure rate</td><td>What share of releases cause a problem?</td><td>Low</td></tr>
          <tr><td>Time to restore</td><td>How long to recover from a failed release?</td><td>Less than an hour</td></tr>
        </table>
        <p>Speed and stability go <b>together</b> in this research: teams that release small changes often have fewer failures, because each change is small and easy to undo. Architecture helps by letting parts be released <b>independently</b>, with automated tests and a fast, repeatable pipeline.</p>`
    },
    {
      heading: 'Operability',
      html: `
        <p>The last structural cousin is <b>operability</b>: how easy the system is to run. Can the on-call engineer see what is happening (logs, metrics, traces)? Can they restart one part without the others? Is there a runbook? Systems that are hard to operate get changed less, because every change is scary.</p>
        <p>Good habits that cost little when designed in early: every service reports its health in the same way, every request carries an ID that shows up in all logs, and configuration is separate from code.</p>`,
      tip: 'Watch for fear. If developers say "nobody touches that part", maintainability has already failed there.'
    }
  ],
  mistakes: [
    'Skipping all structure "to go fast". It is fast for months and slow for years.',
    'Mixing business rules with database and network calls, so nothing can be tested on its own.',
    'Releasing rarely in big batches, which makes each release riskier, not safer.',
    'Ignoring operability until the first night-time incident.'
  ],
  recap: [
    'Most of a system\'s cost comes after the first release, so the ease of change matters enormously.',
    'Maintainability includes modularity, reusability, analysability, modifiability and testability.',
    'Without deliberate structure, systems decay into a big ball of mud.',
    'Testable designs separate business decisions from side effects.',
    'The DORA measures (frequency, lead time, change failure rate, time to restore) describe deployability; speed and stability go together.'
  ],
  exercises: [
    {
      id: 'mt-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Name the characteristic',
      instructions: '<p>Each complaint comes from a different team. Which characteristic is hurting?</p>',
      buckets: ['Maintainability', 'Testability', 'Deployability', 'Operability'],
      items: [
        { text: 'Changing the tax rate meant editing 14 files in 6 folders', bucket: 'Maintainability', why: 'Poor modularity: one change ripples everywhere.' },
        { text: 'Nobody understands what the pricing module does any more', bucket: 'Maintainability', why: 'Poor analysability.' },
        { text: 'To check the discount rules we must start the whole app and a real database', bucket: 'Testability', why: 'The rules are tangled with side effects.' },
        { text: 'Our test suite takes 3 hours and fails randomly', bucket: 'Testability', why: 'Slow, unpredictable tests.' },
        { text: 'Releases happen once a month and need a weekend of manual steps', bucket: 'Deployability', why: 'Infrequent, manual, risky releases.' },
        { text: 'A one-line fix takes two weeks to reach customers', bucket: 'Deployability', why: 'Long lead time for changes.' },
        { text: 'When checkout is slow we cannot tell which part is the cause', bucket: 'Operability', why: 'Missing observability.' },
        { text: 'Restarting the search part means restarting everything', bucket: 'Operability', why: 'Parts cannot be operated independently.' }
      ],
      hint: 'Is the pain in changing, checking, releasing or running?'
    },
    {
      id: 'mt-dora',
      kind: 'scenario',
      type: 'choice',
      title: 'Faster and safer?',
      instructions: '<p>A team releases once a quarter because "releases are risky". Each release contains about 300 changes and something usually breaks. What does the DORA research suggest?</p>',
      options: [
        { text: 'Release even less often, with more testing in between.', why: 'Bigger batches make each release riskier and harder to undo.' },
        { text: 'Release smaller batches much more often, with automated tests and an easy rollback.', why: 'Yes: small, frequent changes are easier to test, easier to understand when they fail, and easier to roll back.' },
        { text: 'Stop releasing until the code is perfect.', why: 'Code is never perfect, and customers get nothing in the meantime.' },
        { text: 'Hire more testers to run manual checks.', why: 'Manual checks do not scale and slow lead time further.' }
      ],
      answer: 1,
      hint: 'In the research, speed and stability go together.'
    }
  ],
  quiz: [
    { q: 'When is most of a long-lived system\'s cost spent?', options: ['Before the first release', 'After the first release, on change and upkeep', 'Only on servers', 'On the first day'], answer: 1, explain: 'Years of change cost more than the first build.' },
    { q: 'What is a "big ball of mud"?', options: ['A planned architecture style', 'A system with no recognisable structure where everything depends on everything', 'A type of database', 'A testing tool'], answer: 1, explain: 'It is what you get when nobody makes structure decisions.' },
    { q: 'Which design makes business rules most testable?', options: ['Rules mixed into web page code', 'Rules in their own module with clear inputs and outputs, separate from databases and networks', 'Rules stored only in the database', 'Rules copied into every service'], answer: 1, explain: 'Separating decisions from side effects lets tests call the rules directly.' },
    { q: 'Which is one of the four DORA measures?', options: ['Lines of code per day', 'Lead time for changes', 'Number of meetings', 'Size of the database'], answer: 1, explain: 'Frequency, lead time, change failure rate and time to restore.' },
    { q: 'According to DORA, how do speed and stability relate?', options: ['Faster teams always break more', 'They go together: strong teams are both faster and more stable', 'They are unrelated', 'Stability requires releasing rarely'], answer: 1, explain: 'Small, frequent changes are safer.' },
    { q: 'Which habit improves operability early and cheaply?', options: ['Each service reports health the same way and requests carry an ID through all logs', 'Never writing logs', 'Restarting everything at once', 'Hiding configuration in code'], answer: 0, explain: 'Consistent health checks and request IDs make running the system much easier.' }
  ],
  project: {
    id: 'mt-project',
    kind: 'decision',
    title: 'Plan a deployability rescue',
    instructions: '<p>An insurance company releases its quoting system once a month. A release needs two days of manual testing and a 4-hour maintenance window at night. Last month\'s release broke quotes for a day, and rolling back took 9 hours. Propose three changes, and say which DORA measure each one improves.</p>',
    prompts: [
      { label: 'Change 1 and the measure it improves', rows: 2 },
      { label: 'Change 2 and the measure it improves', rows: 2 },
      { label: 'Change 3 and the measure it improves', rows: 2 }
    ],
    checklist: [
      'At least one change reduces manual work.',
      'At least one change makes rollback faster.',
      'At least one change makes releases smaller or more frequent.',
      'Each change names a DORA measure.'
    ],
    model: `<ol>
        <li><b>Automate the regression tests</b> for the most important quote paths and run them on every change. Improves <i>lead time</i> (no two-day manual phase) and <i>change failure rate</i>.</li>
        <li><b>Deploy with a blue-green or rolling release</b> so a new version runs next to the old one and traffic can switch back in minutes. Removes the maintenance window and improves <i>time to restore</i>.</li>
        <li><b>Release every week, then every day, in small batches</b>, hiding unfinished features behind feature flags. Improves <i>deployment frequency</i> and lowers the risk of each release.</li>
      </ol>
      <p>A longer-term architecture change: separate the quoting rules into a module with its own tests, so most changes can be tested without the whole system.</p>`,
    hint: 'Look at each pain point: manual testing, the night window, the slow rollback.'
  }
});
