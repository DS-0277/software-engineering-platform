window.LESSONS.push({
  id: 'finding-components',
  title: 'Finding Components',
  summary: 'How to split a system into its main building blocks: by technical layer or by business domain, using actors, actions and workflows, at a sensible size.',
  sections: [
    {
      heading: 'What a component is here',
      html: `
        <p>In this course a <b>component</b> is a top-level building block of a system: a group of modules with one clear responsibility, a public interface and private insides. "Checkout", "Catalogue" and "Payments" are components. A single class is not.</p>
        <p>Finding components is one of the first big decisions on a new system, and one of the most expensive to change later, because code, data and teams grow around them.</p>`
    },
    {
      heading: 'Two ways to cut: technical or domain',
      html: `
        <p>There are two basic ways to split a system at the top.</p>
        <p><b>Technical partitioning</b> groups code by what kind of technical work it does: all screens together, all business logic together, all database code together. This is the classic layered approach (Chapter 4).</p>
        <p><b>Domain partitioning</b> groups code by business capability: everything about the catalogue together, everything about checkout together, each with its own screens, rules and data access inside.</p>
        <table class="tbl">
          <tr><th></th><th>Technical</th><th>Domain</th></tr>
          <tr><td>Easy to learn</td><td>Yes: everyone knows "UI, logic, data"</td><td>Needs domain knowledge</td></tr>
          <tr><td>A typical feature change touches</td><td>Every layer</td><td>Mostly one component</td></tr>
          <tr><td>Fits teams that are</td><td>Organised by skill (UI team, DB team)</td><td>Organised by product area</td></tr>
          <tr><td>Splitting into services later</td><td>Hard</td><td>Much easier: components become services</td></tr>
        </table>
        <p>Most business features cut across layers, so domain partitioning usually keeps changes more local. Compare both cuts of the same shop in the widget below.</p>`
    },
    {
      heading: 'Finding domain components',
      html: `
        <p>Several practical approaches help you find the components, and you will often combine them:</p>
        <ul>
          <li><b>Actor/actions</b>: list who uses the system (customer, warehouse worker, admin) and what each one does. Related actions suggest components: "browse, search, view product" → Catalogue.</li>
          <li><b>Workflow</b>: follow the main journeys end to end (order → pay → pack → ship → return) and look for natural hand-over points.</li>
          <li><b>Event storming</b>: write the important business events on sticky notes ("Order placed", "Payment taken", "Parcel shipped"), put them on a timeline with the business experts, and see where they cluster. Chapter 6 covers this in detail.</li>
          <li><b>Data ownership</b>: ask which component is the single owner of each kind of data. Two components that both need to change the same data are a hint that the cut is wrong.</li>
        </ul>
        <p>Then check each candidate: can you describe its job in one sentence? Does it own its data? Could one team own it?</p>`
    },
    {
      heading: 'Granularity: how big is a component?',
      html: `
        <p>Too <b>coarse</b> and a component becomes a mini monolith that many people must change at once. Too <b>fine</b> and every feature needs many components to cooperate, with lots of chatter between them. Signs of each:</p>
        <ul>
          <li><b>Too big</b>: its description needs "and"; several teams change it; it owns unrelated data; its tests take forever.</li>
          <li><b>Too small</b>: it cannot do anything useful alone; it is always changed together with a neighbour; most of its code passes data along.</li>
        </ul>
        <p>Start a little coarse. Splitting a well-understood component later is easier than merging many small ones whose boundaries were guessed too early. Lesson 3.5 gives a sharper toolkit (integrators and disintegrators).</p>`,
      tip: 'A common smell is an "entity trap": components named after data (UserManager, OrderManager) that are only create/read/update/delete wrappers. Name components after what they do for the business.'
    }
  ],
  mistakes: [
    'Naming components after database tables (the entity trap) instead of business capabilities.',
    'Cutting the system into dozens of tiny components before the domain is understood.',
    'Choosing technical partitioning by default even when every change is a business feature.',
    'Letting two components own the same data.'
  ],
  recap: [
    'A component is a top-level building block with one responsibility, a public interface and private insides.',
    'Technical partitioning groups by layer; domain partitioning groups by business capability.',
    'Domain partitioning usually keeps feature changes inside one component and splits more easily into services later.',
    'Actor/actions, workflows, event storming and data ownership help find components.',
    'Start a bit coarse, and split when the signs appear.'
  ],
  exercises: [
    {
      id: 'fc-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Partition a clinic by domain',
      instructions: '<p>A clinic booking system will be split into four domain components. Put each feature where it belongs.</p>',
      buckets: ['Patients', 'Appointments', 'Billing', 'Clinical records'],
      items: [
        { text: 'Register a new patient with contact details', bucket: 'Patients', why: 'Who the patient is and how to reach them.' },
        { text: 'Update a patient\'s insurance number', bucket: 'Patients', why: 'Patient details, owned in one place.' },
        { text: 'Find a free slot with a doctor', bucket: 'Appointments', why: 'Scheduling.' },
        { text: 'Cancel and rebook an appointment', bucket: 'Appointments', why: 'Scheduling rules.' },
        { text: 'Send an invoice after a visit', bucket: 'Billing', why: 'Money.' },
        { text: 'Charge a fee for a late cancellation', bucket: 'Billing', why: 'The fee is a billing rule, even though a cancellation triggers it.' },
        { text: 'Write the doctor\'s notes for a visit', bucket: 'Clinical records', why: 'Medical information, with its own privacy rules.' },
        { text: 'Record a prescription', bucket: 'Clinical records', why: 'Clinical data.' }
      ],
      hint: 'Ask which part of the business would own the rule if it changed.'
    },
    {
      id: 'fc-change',
      kind: 'scenario',
      type: 'choice',
      title: 'Count the touched components',
      instructions: '<p>A shop is partitioned technically into <b>Screens</b>, <b>Business logic</b> and <b>Data access</b>. Product asks: "add gift wrapping at checkout, with a price and a note on the packing slip". How many top-level components will change?</p>',
      options: [
        { text: 'One: Business logic.', why: 'The checkout screen needs a new option and the order data needs new fields too.' },
        { text: 'All three: a new option on the screen, a price rule in the logic, new fields in the data access.', why: 'Yes. In a technical partitioning almost every feature cuts across every layer, so three components (and maybe three teams) must change and release together.' },
        { text: 'None, it is just configuration.', why: 'It needs new behaviour and data.' },
        { text: 'Two: Screens and Data access.', why: 'The price rule lives in the business logic.' }
      ],
      answer: 1,
      hint: 'Follow the feature from the screen to the database.'
    },
    {
      id: 'fc-size',
      kind: 'scenario',
      type: 'sort',
      title: 'Too big or too small?',
      instructions: '<p>Each sign points to a component that is the wrong size. Which way?</p>',
      buckets: ['Too big', 'Too small'],
      items: [
        { text: 'Its description is "handles customers and orders and reporting"', bucket: 'Too big', why: 'Several jobs in one.' },
        { text: 'Three teams have to coordinate every release of it', bucket: 'Too big', why: 'Too much in one place.' },
        { text: 'It is changed in every pull request together with one neighbour', bucket: 'Too small', why: 'The two belong together.' },
        { text: 'Most of its code just passes data to another component', bucket: 'Too small', why: 'It does not do enough on its own.' },
        { text: 'It owns ten unrelated kinds of data', bucket: 'Too big', why: 'Low cohesion.' },
        { text: 'It cannot answer any request without calling four others', bucket: 'Too small', why: 'Lots of chatter for little work.' }
      ],
      hint: 'Too big: many jobs and many people. Too small: never useful alone.'
    }
  ],
  quiz: [
    { q: 'What is domain partitioning?', options: ['Grouping code by technical layer', 'Grouping code by business capability, each with its own UI, rules and data access inside', 'Putting each class in its own service', 'Splitting by programming language'], answer: 1, explain: 'Components follow what the business does.' },
    { q: 'Why does domain partitioning often keep changes local?', options: ['Because most feature requests are about one business area', 'Because it has fewer files', 'Because it avoids databases', 'Because it is newer'], answer: 0, explain: 'A business feature usually lives in one business area.' },
    { q: 'What is the "entity trap"?', options: ['Components named after data tables that only wrap create/read/update/delete', 'A database bug', 'A security hole', 'Using too many events'], answer: 0, explain: 'Name components after business capabilities instead.' },
    { q: 'Which approach finds components by following journeys end to end?', options: ['Actor/actions', 'Workflow', 'Instability', 'Load testing'], answer: 1, explain: 'Look for natural hand-over points along the journey.' },
    { q: 'Two components both need to update the same customer data. What does that suggest?', options: ['The cut may be wrong: data should have one owner', 'Add a third component', 'It is always fine', 'Use a bigger database'], answer: 0, explain: 'Single ownership of data is a strong guide to good boundaries.' },
    { q: 'When unsure about granularity, where should you start?', options: ['Very fine, one component per class', 'A little coarse, then split as the signs appear', 'One component for everything forever', 'Ask the database'], answer: 1, explain: 'Splitting a known component is easier than merging guessed ones.' }
  ],
  project: {
    id: 'fc-project',
    kind: 'decision',
    title: 'Find the components of a food-delivery app',
    instructions: `<p>A food-delivery start-up connects <b>customers</b>, <b>restaurants</b> and <b>couriers</b>. Customers browse menus, order, pay and track their food. Restaurants manage menus and accept orders. Couriers accept jobs and report pick-up and drop-off. The company pays restaurants and couriers weekly.</p>
      <p>Use the actor/actions approach to propose 5 to 7 domain components. For each, give its one-sentence job and the data it owns.</p>`,
    prompts: [
      { label: 'Actors and their main actions', rows: 3 },
      { label: 'Your components (name, one-sentence job, data owned)', rows: 6 },
      { label: 'One boundary you were unsure about, and how you decided', rows: 2 }
    ],
    checklist: [
      'Lists the three actors and their key actions.',
      'Components are named after business capabilities, not tables.',
      'Each component owns its own data; no data has two owners.',
      'Payments to customers and payouts to partners are considered (one component or two, with a reason).',
      'Real-time tracking or courier dispatch is its own capability.'
    ],
    model: `<p><b>Actors:</b> customer (browse, order, pay, track, rate), restaurant (edit menu, accept, mark ready), courier (go online, accept job, pick up, deliver).</p>
      <ul>
        <li><b>Menus</b>: restaurants publish what they sell and at what price. Owns restaurants, dishes, prices, opening hours.</li>
        <li><b>Ordering</b>: takes and tracks an order from cart to delivered. Owns orders and their status history.</li>
        <li><b>Payments</b>: charges customers and handles refunds. Owns payment records.</li>
        <li><b>Dispatch</b>: matches ready orders to nearby couriers. Owns courier availability and job assignments.</li>
        <li><b>Tracking</b>: live courier location for customers. Owns recent location points.</li>
        <li><b>Payouts</b>: weekly settlements to restaurants and couriers. Owns statements and bank transfers.</li>
        <li><b>Accounts</b>: sign-in and profiles for all three actors. Owns identities and contact details.</li>
      </ul>
      <p><b>Unsure:</b> Payments vs Payouts. They both move money, but on different schedules, with different rules and partners, so they are separate. Tracking could start inside Dispatch and be split out once its load (many location updates per second) differs.</p>`,
    hint: 'Write the actions first, then group the ones that share data and rules.'
  }
});
