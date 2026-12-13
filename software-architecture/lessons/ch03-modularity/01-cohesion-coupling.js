window.LESSONS.push({
  id: 'cohesion-coupling',
  title: 'Cohesion and Coupling',
  summary: 'The two forces that decide whether a system splits into parts you can change on their own: how well each part holds together, and how tightly parts lean on each other.',
  sections: [
    {
      heading: 'Modules: the parts of a system',
      html: `
        <p>A <b>module</b> is a part of a system with a clear job and a boundary: a folder, a package, a library or a whole service. Architecture at this level is about two questions:</p>
        <ul>
          <li>What goes <b>inside</b> each module?</li>
          <li>How do modules <b>depend</b> on each other?</li>
        </ul>
        <p>Good answers let a team change one module without touching the rest. Bad answers produce the "big ball of mud" from Chapter 2, where every change ripples everywhere.</p>
        <p>Two words describe the quality of the answers: <b>cohesion</b> (inside) and <b>coupling</b> (between). The rule of thumb is short: <b>high cohesion, low coupling</b>.</p>`
    },
    {
      heading: 'Cohesion: things that change together live together',
      html: `
        <p><b>Cohesion</b> is how strongly the things inside one module belong together. A cohesive module has one purpose, and when that purpose changes, all the changes land in the same place.</p>
        <p>Common kinds, from weakest to strongest:</p>
        <table class="tbl">
          <tr><th>Kind</th><th>Why the parts are together</th><th>Example</th></tr>
          <tr><td>Coincidental</td><td>No reason at all</td><td>A <code>utils</code> folder with date helpers, email templates and tax rules</td></tr>
          <tr><td>Logical</td><td>They are the same <i>kind</i> of thing</td><td>All "validators" for every feature in one module</td></tr>
          <tr><td>Temporal</td><td>They run at the same time</td><td>Everything that happens at start-up</td></tr>
          <tr><td>Sequential</td><td>One's output is the next one's input</td><td>Read file → parse → validate</td></tr>
          <tr><td>Functional</td><td>Together they do <b>one job</b></td><td>Everything about calculating shipping costs</td></tr>
        </table>
        <p>A quick test: try to describe the module in one sentence without the word "and". "Calculates shipping costs" is cohesive. "Handles users and sends reports and formats dates" is not.</p>`
    },
    {
      heading: 'Coupling: how much parts lean on each other',
      html: `
        <p><b>Coupling</b> is how much one module depends on another. Some coupling is necessary: an order module needs prices from somewhere. The question is how <i>much</i>, and of what kind. From loosest to tightest:</p>
        <ul>
          <li><b>Data coupling</b>: A passes B only the simple values it needs (<code>priceFor(productId)</code>).</li>
          <li><b>Stamp coupling</b>: A passes a whole record when B uses one field of it. B now breaks if the record's shape changes.</li>
          <li><b>Control coupling</b>: A passes a flag that tells B <i>how</i> to work (<code>save(order, true, false)</code>). A must know B's insides.</li>
          <li><b>Common (global) coupling</b>: both read and write the same shared data, such as a shared database table or a global variable.</li>
          <li><b>Content coupling</b>: A reaches inside B and uses its private parts directly. Any change to B can break A.</li>
        </ul>
        <p>The shared database table deserves a warning of its own: it is the most common way large systems become tightly coupled without anyone noticing. Two modules that write the same table cannot change its shape independently.</p>`
    },
    {
      heading: 'Connascence: a sharper vocabulary',
      html: `
        <p><b>Connascence</b> ("born together") is a more precise way to talk about coupling, popularised by Meilir Page-Jones. Two parts are connascent if changing one forces you to change the other. Its kinds fall into two groups.</p>
        <p><b>Static connascence</b> can be seen in the code:</p>
        <ul>
          <li><b>Name</b>: both use the same name (a function name). The weakest and most common kind.</li>
          <li><b>Type</b>: both must agree on a type.</li>
          <li><b>Meaning</b> (convention): both must agree that <code>status = 3</code> means "shipped".</li>
          <li><b>Position</b>: both must agree on the order of arguments or fields.</li>
          <li><b>Algorithm</b>: both must use the same algorithm, for example the same hashing on client and server.</li>
        </ul>
        <p><b>Dynamic connascence</b> only shows when the system runs:</p>
        <ul>
          <li><b>Execution order</b>: A must run before B.</li>
          <li><b>Timing</b>: A and B must happen within some time of each other.</li>
          <li><b>Values</b>: values in several places must change together (three copies of a price list).</li>
          <li><b>Identity</b>: both must refer to the <i>same</i> object or record.</li>
        </ul>
        <p>Three guidelines come with it: prefer <b>weaker</b> kinds (turn "meaning" into "name" by using a named constant instead of the magic number 3); keep strong connascence <b>close</b> (inside one module, not across modules); and keep the number of parts involved (its <b>degree</b>) small.</p>`,
      tip: 'Strong coupling inside a module is fine. Strong coupling across module boundaries, and even more across teams or services, is what hurts.'
    },
    {
      heading: 'Seeing the ripple',
      html: `
        <p>The real cost of coupling is the <b>ripple</b>: how many other modules must change, be retested and be released when one module changes. In the 3D model below, each island is a module and each bridge is a dependency. Change a module and watch which bridges strain, and how far the ripple spreads.</p>
        <p>Then try the "loosen" option: the same system after the shared table is replaced by a small, explicit interface. The ripple stops at the first island.</p>`
    }
  ],
  mistakes: [
    'Creating "utils", "common" or "helpers" modules that slowly collect unrelated code.',
    'Grouping code by kind (all validators together) instead of by job.',
    'Letting several modules write the same database table.',
    'Passing boolean flags that steer another module\'s behaviour.',
    'Trying to remove all coupling. Some is necessary; the goal is the weakest kind that works.'
  ],
  recap: [
    'Aim for high cohesion inside modules and low coupling between them.',
    'Functional cohesion (one job) is the strongest; coincidental (no reason) is the weakest.',
    'Coupling runs from data (loosest) through stamp, control and common to content (tightest).',
    'Connascence names exactly what must change together: static kinds are visible in code, dynamic kinds only at run time.',
    'Prefer weaker connascence, keep strong connascence close together, and keep its degree small.'
  ],
  exercises: [
    {
      id: 'cc-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Name the coupling',
      instructions: '<p>Each sentence describes how a <b>Shipping</b> module depends on an <b>Orders</b> module. Sort them.</p>',
      buckets: ['Data', 'Stamp', 'Control', 'Common', 'Content'],
      items: [
        { text: 'Shipping calls orders.weightOf(orderId) and gets a number back', bucket: 'Data', why: 'Only the one simple value it needs crosses the boundary.' },
        { text: 'Shipping receives the whole Order object but only reads its weight', bucket: 'Stamp', why: 'A whole record is passed when one field is used.' },
        { text: 'Shipping calls orders.load(id, true, false) where the flags pick a loading mode', bucket: 'Control', why: 'The flags steer how Orders works inside.' },
        { text: 'Both modules read and write the same "orders" database table', bucket: 'Common', why: 'Shared data that both can change.' },
        { text: 'Shipping reads a private cache variable inside the Orders module', bucket: 'Content', why: 'It reaches into private internals.' }
      ],
      hint: 'Ask what crosses the boundary: a value, a record, a flag, shared data or private insides?'
    },
    {
      id: 'cc-ripple',
      kind: 'scenario',
      type: 'choice',
      title: 'Which change ripples furthest?',
      instructions: '<p>In a clinic system, six modules use the <code>appointments</code> table directly, and two more call an <code>Appointments.book()</code> function. Which change forces the most other modules to change?</p>',
      options: [
        { text: 'Renaming a column in the appointments table.', why: 'Yes. Every module that touches the table directly (six of them) must change and be retested. That is common coupling at work.' },
        { text: 'Changing how book() checks for double bookings inside.', why: 'The callers only depend on book()\'s name and inputs, so a change inside does not reach them.' },
        { text: 'Adding a new optional input to book().', why: 'Existing callers keep working; it is a compatible change.' },
        { text: 'Rewriting the code inside one of the six modules.', why: 'A change inside one module does not force the others to change.' }
      ],
      answer: 0,
      hint: 'Count who depends on the thing that changes.'
    },
    {
      id: 'cc-conn',
      kind: 'scenario',
      type: 'sort',
      title: 'Static or dynamic connascence?',
      instructions: '<p>Sort each case into the kind of connascence it shows.</p>',
      buckets: ['Static', 'Dynamic'],
      items: [
        { text: 'The client and the server must agree that status 3 means "shipped"', bucket: 'Static', why: 'Connascence of meaning: visible in the code.' },
        { text: 'Two functions must be called with arguments in the same order', bucket: 'Static', why: 'Connascence of position.' },
        { text: 'The payment must be captured before the order is marked as paid', bucket: 'Dynamic', why: 'Connascence of execution order: only visible when it runs.' },
        { text: 'The same discount table is copied into three services and must stay identical', bucket: 'Dynamic', why: 'Connascence of values: the copies must change together at run time.' },
        { text: 'A sign-in token must be used within 5 minutes of being issued', bucket: 'Dynamic', why: 'Connascence of timing.' },
        { text: 'The front end and the back end hash passwords with the same algorithm', bucket: 'Static', why: 'Connascence of algorithm.' }
      ],
      hint: 'Can you see it by reading the code, or only by watching it run?'
    }
  ],
  quiz: [
    { q: 'What does "high cohesion, low coupling" ask for?', options: ['Many dependencies between small modules', 'Modules whose insides belong together, with few and weak dependencies between them', 'One big module', 'Shared tables for speed'], answer: 1, explain: 'Cohesion is about the inside of a module, coupling about the links between modules.' },
    { q: 'Which is the strongest (best) kind of cohesion?', options: ['Coincidental', 'Logical', 'Temporal', 'Functional'], answer: 3, explain: 'Functional cohesion: everything in the module serves one job.' },
    { q: 'Which kind of coupling is the loosest?', options: ['Content', 'Common', 'Data', 'Control'], answer: 2, explain: 'Only the simple values that are needed cross the boundary.' },
    { q: 'Why is a shared database table a coupling problem?', options: ['Tables are slow', 'Every module that writes it must change when its shape changes, so they cannot evolve independently', 'Databases cannot have shared tables', 'It uses more memory'], answer: 1, explain: 'It is common coupling, often invisible in the code.' },
    { q: 'What does connascence of meaning look like?', options: ['Two places must agree that a magic value like 3 means "shipped"', 'Two functions have the same name', 'A must run before B', 'Two modules are in one folder'], answer: 0, explain: 'Replacing the magic value with a named constant weakens it to connascence of name.' },
    { q: 'Where is strong connascence acceptable?', options: ['Across teams', 'Across services', 'Inside one module, close together', 'Nowhere'], answer: 2, explain: 'Keep strong connascence local, where one person can see and change both sides.' }
  ],
  project: {
    id: 'cc-project',
    kind: 'decision',
    title: 'Untangle a "utils" module',
    instructions: `<p>An online shop has a module called <code>common</code> that every other module imports. It contains:</p>
      <ul>
        <li><code>formatPrice()</code> and <code>formatDate()</code></li>
        <li><code>calculateTax()</code>, used by Checkout and Invoicing</li>
        <li><code>sendEmail()</code>, used by five modules</li>
        <li>a global <code>currentUser</code> variable that Checkout writes and four modules read</li>
        <li><code>ORDER_STATUS = 3</code> checks copied into several places as the bare number 3</li>
      </ul>
      <p>Explain what is wrong in terms of cohesion, coupling and connascence, and propose where each part should go.</p>`,
    prompts: [
      { label: 'What is wrong with the common module (cohesion)?', rows: 2 },
      { label: 'Which items create the worst coupling, and of what kind?', rows: 3 },
      { label: 'Where should each item move, and what changes?', rows: 4 }
    ],
    checklist: [
      'Names the cohesion problem (coincidental: no single job).',
      'Calls out the global currentUser as common (global) coupling.',
      'Turns the bare number 3 into a named constant or an enum (connascence of meaning → name).',
      'Moves tax rules into a module about tax or pricing, and email into a notifications module.',
      'Keeps small formatting helpers close to where they are used, or in a clearly named formatting module.'
    ],
    model: `<p><b>Cohesion.</b> <code>common</code> has coincidental cohesion: formatting, tax law, email and user sessions change for completely different reasons, yet live together. Every module imports it, so every change to it forces everyone to retest.</p>
      <p><b>Worst coupling.</b> The global <code>currentUser</code> is common coupling: any module can change it and break the others, and bugs depend on execution order (dynamic connascence). The bare <code>3</code> is connascence of meaning spread across modules. <code>sendEmail()</code> used directly by five modules ties them all to one email approach.</p>
      <p><b>New home.</b> Tax rules move to a <i>Pricing &amp; Tax</i> module with a small interface used by Checkout and Invoicing. Email moves to a <i>Notifications</i> module, ideally called through events so callers do not wait. The current user is passed explicitly as data to the functions that need it. Order status becomes a named constant or enum owned by Orders. Formatting helpers can stay in a small, clearly named <i>Formatting</i> module, since they are stable and change rarely.</p>`,
    hint: 'For each item, ask: why would it change, and who would be affected?'
  }
});
