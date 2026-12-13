window.LESSONS.push({
  id: 'hexagonal',
  title: 'Hexagonal and Clean Architecture',
  summary: 'Put the business rules at the centre and everything else (web, database, vendors) at the edge, behind ports and adapters, so that details can be swapped without touching the core.',
  sections: [
    {
      heading: 'Turning the layers inside out',
      html: `
        <p>In a layered app the business layer sits <i>above</i> the persistence layer and depends on it. That means the most valuable code, the business rules, depends on a detail: the database library.</p>
        <p>Alistair Cockburn's <b>hexagonal architecture</b> (2005), also called <b>ports and adapters</b>, turns this inside out. The application core, with the business rules, sits in the middle and depends on nothing technical. Everything technical sits around the edge:</p>
        <ul>
          <li>A <b>port</b> is an interface owned by the core that says what it needs or offers: <code>OrderRepository</code>, <code>PaymentGateway</code>, <code>PlaceOrder</code>.</li>
          <li>An <b>adapter</b> connects a port to a real technology: a PostgreSQL repository, a Stripe payment adapter, a REST controller, a command-line tool.</li>
        </ul>
        <p>It is Lesson 3.2's dependency inversion applied to a whole application. The hexagon shape has no special meaning; it just leaves room to draw several ports on each side.</p>`
    },
    {
      heading: 'Driving and driven sides',
      html: `
        <p>Ports come in two kinds:</p>
        <ul>
          <li><b>Driving (primary) ports</b>, on the left: how the outside world uses the application. Adapters here are web controllers, message listeners, command-line tools, and tests.</li>
          <li><b>Driven (secondary) ports</b>, on the right: what the application needs from the outside world. Adapters here are database repositories, email senders, payment providers.</li>
        </ul>
        <p>Because the core only knows its ports, you can swap adapters freely. Try it in the animation below: replace PostgreSQL with an in-memory store for tests, or the web UI with a command-line tool. The core does not change by a single line.</p>`
    },
    {
      heading: 'Clean architecture and the dependency rule',
      html: `
        <p>Robert C. Martin's <b>clean architecture</b> (2012) draws the same idea as concentric rings:</p>
        <ol>
          <li><b>Entities</b> (centre): the core business objects and rules, true for the whole business (an Order, a Money amount).</li>
          <li><b>Use cases</b>: application-specific actions (Place order, Cancel booking) that orchestrate entities.</li>
          <li><b>Interface adapters</b>: controllers, presenters and gateways that convert data between the use cases and the outside.</li>
          <li><b>Frameworks and drivers</b> (outer ring): the web framework, the database, the UI, external services.</li>
        </ol>
        <p>Its one rule is the <b>dependency rule</b>: source code dependencies may only point <b>inward</b>. Nothing in an inner ring may name anything in an outer ring: no SQL in entities, no HTTP objects in use cases.</p>
        <p>Onion architecture (Jeffrey Palermo, 2008) is a close relative. All three share the same core idea; the names and the number of rings differ.</p>`
    },
    {
      heading: 'Benefits and costs',
      html: `
        <table class="tbl">
          <tr><th>Benefits</th><th>Costs</th></tr>
          <tr><td>Business rules can be tested fast, with fake adapters, without a database or server</td><td>More interfaces and mapping code: data is converted at each boundary</td></tr>
          <tr><td>Technology can be swapped or upgraded with little risk</td><td>Overkill for simple create-read-update-delete apps with few rules</td></tr>
          <tr><td>The core is readable: it talks only about the business</td><td>Teams new to it can over-engineer, with ports for things that will never change</td></tr>
        </table>
        <p>Hexagonal and clean architecture are not alternatives to a modular monolith; they combine well. A common shape is a modular monolith whose modules are each built hexagonally inside.</p>`,
      tip: 'A good test: could you run all your business-rule tests on a plane, with no database and no network? If yes, your core is clean.'
    }
  ],
  mistakes: [
    'Letting framework classes (HTTP requests, ORM entities) leak into the core.',
    'Defining ports in the adapter layer, so the core depends on the adapters after all.',
    'Creating a port for every tiny thing in a simple app, adding cost without benefit.',
    'Putting business rules in controllers or repositories because "it was quicker".'
  ],
  recap: [
    'Hexagonal architecture puts the business core in the middle, with ports owned by the core and adapters at the edge.',
    'Driving ports are how the world uses the app; driven ports are what the app needs from the world.',
    'Clean architecture draws rings: entities, use cases, interface adapters, frameworks and drivers.',
    'The dependency rule: source code dependencies point only inward.',
    'Benefits: testability and swappable technology. Costs: more interfaces and mapping.'
  ],
  exercises: [
    {
      id: 'hx-rings',
      kind: 'scenario',
      type: 'sort',
      title: 'Put each part in the right ring',
      instructions: '<p>A library-loans system is built with clean architecture. Which ring does each part belong in?</p>',
      buckets: ['Entities', 'Use cases', 'Interface adapters', 'Frameworks & drivers'],
      items: [
        { text: 'Loan, with the rule "a member may hold at most 5 books"', bucket: 'Entities', why: 'A core business object and rule.' },
        { text: 'Money and Date-range value objects', bucket: 'Entities', why: 'Core concepts with no technology.' },
        { text: 'BorrowBook: check the member, check the limit, create the loan', bucket: 'Use cases', why: 'An application action that orchestrates entities.' },
        { text: 'ReturnBook with late-fee calculation steps', bucket: 'Use cases', why: 'Application-specific workflow.' },
        { text: 'A REST controller that turns JSON into a BorrowBook request', bucket: 'Interface adapters', why: 'Converts between the web format and the use case.' },
        { text: 'A LoanRepository implementation that maps rows to Loan objects', bucket: 'Interface adapters', why: 'A gateway that converts between the database and entities.' },
        { text: 'The Express web server', bucket: 'Frameworks & drivers', why: 'A framework at the outer edge.' },
        { text: 'The PostgreSQL database', bucket: 'Frameworks & drivers', why: 'A driver at the outer edge.' }
      ],
      hint: 'The further a thing is from pure business meaning, the further out it goes.'
    },
    {
      id: 'hx-rule',
      kind: 'scenario',
      type: 'choice',
      title: 'Spot the broken dependency rule',
      instructions: '<p>Which line of code breaks the clean architecture dependency rule?</p>',
      options: [
        { text: 'In the BorrowBook use case: <code>const loan = Loan.create(member, book)</code>', why: 'A use case may depend on entities (inward). Fine.' },
        { text: 'In the Loan entity: <code>import { Request } from "express"</code>', why: 'Yes. An entity (the innermost ring) names a web framework type (the outermost ring).' },
        { text: 'In the REST controller: <code>borrowBook.execute(input)</code>', why: 'An adapter calling a use case points inward. Fine.' },
        { text: 'In the Postgres adapter: <code>class PgLoanRepository implements LoanRepository</code>', why: 'The adapter depends on the core\'s port, inward. Fine.' }
      ],
      answer: 1,
      hint: 'Which line has an inner ring pointing outward?'
    },
    {
      id: 'hx-ports',
      kind: 'scenario',
      type: 'sort',
      title: 'Driving or driven?',
      instructions: '<p>Sort the adapters of a food-ordering app by side.</p>',
      buckets: ['Driving (uses the app)', 'Driven (used by the app)'],
      items: [
        { text: 'Mobile API controller', bucket: 'Driving (uses the app)', why: 'Outside requests come in through it.' },
        { text: 'Automated test calling PlaceOrder', bucket: 'Driving (uses the app)', why: 'Tests drive the application like any other client.' },
        { text: 'Listener for "restaurant closed" messages', bucket: 'Driving (uses the app)', why: 'An incoming event triggers the app.' },
        { text: 'PostgreSQL order repository', bucket: 'Driven (used by the app)', why: 'The app uses it to store data.' },
        { text: 'SMS sender', bucket: 'Driven (used by the app)', why: 'The app uses it to send messages.' },
        { text: 'Card payment provider adapter', bucket: 'Driven (used by the app)', why: 'The app calls out to take payments.' }
      ],
      hint: 'Does it call into the core, or does the core call out to it?'
    }
  ],
  quiz: [
    { q: 'In hexagonal architecture, who owns a port?', options: ['The adapter', 'The application core', 'The database', 'The framework'], answer: 1, explain: 'The core says what it needs; adapters implement it.' },
    { q: 'What is an adapter?', options: ['A business rule', 'Code that connects a port to a real technology', 'A kind of database', 'A test'], answer: 1, explain: 'PostgreSQL repository, REST controller, email sender...' },
    { q: 'What does the clean architecture dependency rule say?', options: ['Dependencies point outward', 'Source code dependencies point only inward', 'Every ring depends on every other', 'Only the database may depend on entities'], answer: 1, explain: 'Inner rings never name outer rings.' },
    { q: 'Which ring holds application actions such as "Cancel booking"?', options: ['Entities', 'Use cases', 'Interface adapters', 'Frameworks & drivers'], answer: 1, explain: 'Use cases orchestrate entities for one application.' },
    { q: 'What is a key benefit of this style?', options: ['Fewer interfaces', 'Fast business-rule tests without a database or server', 'No need for a database', 'Automatic scaling'], answer: 1, explain: 'Fake adapters let the core be tested in isolation.' },
    { q: 'When is hexagonal architecture likely overkill?', options: ['A complex insurance pricing engine', 'A simple form-to-table app with almost no business rules', 'A banking core', 'A long-lived product'], answer: 1, explain: 'Without rules to protect, the extra interfaces cost more than they give.' }
  ],
  project: {
    id: 'hx-project',
    kind: 'decision',
    title: 'Design the ports for a parking app',
    instructions: `<p>A parking app lets drivers start and stop a parking session by phone, charges them by the minute with zone-based prices, sends a reminder 10 minutes before a maximum stay ends, and lets wardens check a number plate. It uses a mobile API, a PostgreSQL database, a card payment provider and an SMS provider. A warden handheld device also calls it.</p>
      <p>Design its hexagon: the core, the driving ports, the driven ports, and the adapters for each.</p>`,
    prompts: [
      { label: 'What lives in the core (entities and use cases)?', rows: 3 },
      { label: 'Driving ports and their adapters', rows: 3 },
      { label: 'Driven ports and their adapters', rows: 3 },
      { label: 'How you would test the pricing rules', rows: 2 }
    ],
    checklist: [
      'The core contains parking sessions, zones and pricing rules, with no technology in it.',
      'Use cases such as StartSession, StopSession and CheckPlate are named.',
      'Driving adapters include the mobile API and the warden device (and tests).',
      'Driven ports cover storage, payments, SMS and the clock (time).',
      'Pricing tests run against the core with fake adapters, including a fake clock.'
    ],
    model: `<p><b>Core.</b> Entities: ParkingSession, Zone, Tariff, Money, PlateNumber. Use cases: StartSession, StopSession, CheckPlate, SendDueReminders. Pricing rules (per-minute, zone tariffs, maximum stay) live in Tariff and are pure functions of times and zone.</p>
      <p><b>Driving.</b> Ports: StartSession, StopSession, CheckPlate, SendDueReminders. Adapters: Mobile REST API, Warden device API, a scheduler that triggers SendDueReminders every minute, and the test suite.</p>
      <p><b>Driven.</b> Ports: SessionRepository, PaymentGateway, Notifier, Clock. Adapters: PostgreSQL repository, card provider adapter, SMS adapter, system clock.</p>
      <p><b>Testing.</b> Tariff and StopSession are tested with an in-memory repository, a fake payment gateway that records charges, and a fake Clock set to exact times (for example "start 09:58, stop 12:03 in zone B"). No server, database or network is needed, so hundreds of pricing cases run in seconds.</p>`,
    hint: 'Do not forget time: a clock is a driven port too, or your tests will depend on the real time.'
  }
});
