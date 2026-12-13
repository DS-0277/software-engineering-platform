window.LESSONS.push({
  id: 'what-is-architecture',
  title: 'What Is Software Architecture?',
  summary: 'The big decisions that shape a system and are hard to change later: structure, quality goals, decisions and principles, and the two laws every architect lives by.',
  sections: [
    {
      heading: 'The decisions that are hard to change',
      html: `
        <p>Every program has a shape. Some parts talk to other parts, some data lives here and some lives there, some work happens right away and some happens later. <b>Software architecture</b> is that shape, and the important decisions behind it.</p>
        <p>A popular way to say it: <i>architecture is the set of decisions that are expensive to change later.</i> Renaming a variable is cheap. Choosing whether your app is one program or twenty programs that talk over a network is not: once thousands of lines of code and a team of people depend on that choice, changing it can take months.</p>
        <p>Think of a house. Moving a sofa is design. Moving a load-bearing wall, adding a second floor or changing where the plumbing runs is architecture. You can still do it, but it is slow, costly and risky, so you want to get it roughly right early.</p>
        <p>Architecture is not a document or a drawing. Every system has an architecture, even if nobody chose it on purpose. The question is whether it is the architecture you <b>want</b>.</p>`
    },
    {
      heading: 'Four parts of an architecture',
      html: `
        <p>A useful way to describe any architecture is to look at four things together:</p>
        <ul>
          <li><b>Structure</b>: the big pieces and how they connect. One program (a <i>monolith</i>) or many (<i>services</i>)? Layers? Plug-ins? Events? You will meet these <i>architecture styles</i> in chapters 4 and 5.</li>
          <li><b>Quality attributes</b> (also called <i>architecture characteristics</i> or "-ilities"): how well the system must work, not what it does. Fast, always available, secure, easy to change, cheap to run. Chapter 2 is all about them.</li>
          <li><b>Decisions</b>: the rules the team follows. "Only the orders service may write to the orders database." "The web layer never talks to the database directly."</li>
          <li><b>Principles</b>: guidance that helps people decide well, without being a hard rule. "Prefer asynchronous messages between services where you can."</li>
        </ul>
        <p>Structure alone does not tell you enough. Two systems can both be "microservices" and still be very different, because they aim for different qualities and follow different rules.</p>`
    },
    {
      heading: 'Architecture or design?',
      html: `
        <p>There is no hard line between architecture and design. It is a scale. Ask three questions about a decision:</p>
        <table class="tbl">
          <tr><th>Question</th><th>More architectural</th><th>More design</th></tr>
          <tr><td>How hard is it to change later?</td><td>Weeks or months of work</td><td>An afternoon</td></tr>
          <tr><td>How much does it affect?</td><td>Many teams, the whole system</td><td>One module, one screen</td></tr>
          <tr><td>Does it trade one quality for another?</td><td>Yes: speed vs cost, safety vs simplicity</td><td>Mostly no</td></tr>
        </table>
        <p>"Should the shop's payment code run as its own service?" scores high on all three: it is architecture. "Should this button be blue?" scores low on all three: it is design. Many decisions sit in the middle, and architects and developers decide those together.</p>`
    },
    {
      heading: 'The two laws of software architecture',
      html: `
        <p>Two short sayings (from the book <i>Fundamentals of Software Architecture</i>) sum up how architects think.</p>
        <p><b>First law: everything is a trade-off.</b> Every choice gives you something and costs you something. Splitting a system into services lets teams deploy on their own, but adds network calls, failures and running costs. A cache makes pages fast, but the data in it can be out of date. If you think you found a choice with no downside, you have not found the downside yet.</p>
        <p><b>Second law: <i>why</i> is more important than <i>how</i>.</b> Anyone can look at a system later and see <i>how</i> it is built. What gets lost is <i>why</i>: which options were considered, what the team was optimising for, what they knew at the time. That is why architects write down decisions (you will write Architecture Decision Records in chapter 9).</p>
        <p>This is also why the honest answer to most architecture questions starts with <b>"it depends"</b>. The skill is to say exactly <i>what</i> it depends on.</p>`
    },
    {
      heading: 'Zooming in and out',
      html: `
        <p>Architects look at a system at several heights, like a map you can zoom:</p>
        <ol>
          <li><b>The landscape</b>: all the systems in a company and how they talk (a city seen from a plane).</li>
          <li><b>One system</b> and the people and outside systems around it (one building).</li>
          <li><b>Containers</b>: the apps, services and databases inside that system (the floors and rooms).</li>
          <li><b>Components</b>: the modules inside one app (the furniture in a room).</li>
          <li><b>Code</b>: classes and functions (the screws in the furniture).</li>
        </ol>
        <p>Architecture lives mostly in the top three levels, and reaches into components when a boundary matters. This zoomable view is the idea behind the <b>C4 model</b> for diagrams, which you will use in chapter 9. Try the 3D zoom below.</p>`
    },
    {
      heading: 'Why it matters',
      html: `
        <p>Good architecture keeps change cheap. Early in a project, any structure feels fine. A year later, the structure decides whether adding a feature takes a day or a month, whether one bug takes the whole site down or just one page, and whether the system survives a busy holiday sale.</p>
        <p>Two common stories:</p>
        <ul>
          <li>A five-person startup splits its new app into twenty services because "that is what big companies do". It spends most of its time on deployment pipelines, network failures and keeping data in sync, and ships features slowly. The structure fit a company of five hundred, not five.</li>
          <li>A successful shop keeps everything in one program with no internal boundaries. After five years, every change touches everything, tests take an hour, and nobody dares to change the checkout. The structure fit year one, not year five.</li>
        </ul>
        <p>Neither team chose "wrong" technology. They chose structures that did not match their <b>needs</b> and their <b>stage</b>. Matching the two is the architect's job.</p>`,
      tip: 'When someone says "we should use X", ask "what problem does X solve for us, and what will it cost?" That one question is the start of architectural thinking.'
    }
  ],
  mistakes: [
    'Thinking architecture is only the diagram. The diagram describes it; the decisions and their reasons are the architecture.',
    'Copying the architecture of a much bigger company. Their trade-offs fit their size, traffic and number of teams, not yours.',
    'Treating every decision as architecture. Most choices are cheap to change; spend architectural care where change is expensive.',
    'Answering "it depends" and stopping there. Always say what it depends on.'
  ],
  recap: [
    'Architecture is the set of important decisions that are expensive to change later.',
    'Describe an architecture by its structure, quality attributes, decisions and principles.',
    'Architecture and design sit on one scale: cost of change, how much is affected, and whether qualities are traded.',
    'First law: everything is a trade-off. Second law: why matters more than how.',
    'Systems can be viewed at several zoom levels; architecture lives mostly at the top ones.'
  ],
  exercises: [
    {
      id: 'wia-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Architecture or design?',
      instructions: '<p>Sort each decision. Ask: is it expensive to change later, does it affect a lot of the system, and does it trade one quality for another?</p>',
      buckets: ['Architecture decision', 'Design decision'],
      items: [
        { text: 'Split the shop into separate services for orders, payments and search', bucket: 'Architecture decision', why: 'Hard to undo, affects every team, and trades simplicity for independent deployment.' },
        { text: 'Store every event in an append-only log that other systems read', bucket: 'Architecture decision', why: 'Changes how the whole system shares data and is very hard to reverse.' },
        { text: 'Only the payments service may read card data', bucket: 'Architecture decision', why: 'A system-wide rule that shapes security and boundaries.' },
        { text: 'Run the app in two data centres so one can fail', bucket: 'Architecture decision', why: 'Trades cost and complexity for availability, and shapes how data is stored.' },
        { text: 'Name a function calculateTotal instead of calc', bucket: 'Design decision', why: 'Cheap to change and affects one place.' },
        { text: 'Use a dropdown instead of radio buttons on a form', bucket: 'Design decision', why: 'A screen-level choice that is easy to change.' },
        { text: 'Sort the search results by price on this page', bucket: 'Design decision', why: 'Local and cheap to change.' },
        { text: 'Split a long function into three smaller ones', bucket: 'Design decision', why: 'A code-level improvement inside one module.' }
      ],
      hint: 'Imagine undoing the decision a year from now. Is that an afternoon or a project?'
    },
    {
      id: 'wia-depends',
      kind: 'scenario',
      type: 'choice',
      title: 'The best answer to "which is best?"',
      instructions: '<p>A manager asks: <i>"Should we build our new booking system as microservices? Everyone says they are the best."</i> Which answer shows architectural thinking?</p>',
      options: [
        { text: 'Yes. Microservices are the modern way, so they are always the best choice.', why: 'This ignores the first law: microservices have real costs (network calls, operations, data consistency).' },
        { text: 'No. Microservices are too complicated, a single program is always better.', why: 'Also a blanket rule. For some teams and needs, services are the right call.' },
        { text: 'It depends on what we need most: how many teams will work on it, how often parts must change and scale on their own, and how much operational work we can afford. Let us list those first.', why: 'Yes: it names the trade-off and what the decision depends on.' },
        { text: 'Let us pick whatever the developers enjoy most.', why: 'Team happiness matters, but this skips the needs of the system entirely.' }
      ],
      answer: 2,
      hint: 'Remember the first law: everything is a trade-off.'
    },
    {
      id: 'wia-zoom',
      kind: 'scenario',
      type: 'order',
      title: 'From the plane to the screws',
      instructions: '<p>Put the zoom levels in order, from the widest view to the most detailed.</p>',
      items: ['The landscape of all company systems', 'One software system with its users and neighbours', 'Containers: apps, services and databases', 'Components: modules inside one app', 'Code: classes and functions'],
      hint: 'City, building, floors, furniture, screws.'
    }
  ],
  quiz: [
    { q: 'Which description of software architecture fits this lesson best?', options: ['The folder layout of the code', 'The important decisions that are expensive to change later', 'The diagrams in the documentation', 'The choice of programming language only'], answer: 1, explain: 'Architecture is about the big, costly-to-change decisions. Diagrams describe it; folders and languages are only part of it.' },
    { q: 'What does the first law of software architecture say?', options: ['Always use microservices', 'Everything is a trade-off', 'Why is less important than how', 'Never change the architecture'], answer: 1, explain: 'Every choice gives you something and costs you something.' },
    { q: 'Why do architects write down WHY they made a decision?', options: ['Because the how is lost first', 'Because the code shows how, but the reasons and the options considered are easily lost', 'Because laws require it', 'To make documents longer'], answer: 1, explain: 'The second law: why is more important than how. The code keeps the how; only notes keep the why.' },
    { q: 'Which of these is NOT one of the four parts used to describe an architecture?', options: ['Structure', 'Quality attributes', 'Font choices', 'Decisions and principles'], answer: 2, explain: 'Structure, quality attributes, decisions and principles. Fonts are UI design.' },
    { q: 'A decision is cheap to change, affects one screen and trades no qualities. It is most likely…', options: ['An architecture decision', 'A design decision', 'A principle', 'A quality attribute'], answer: 1, explain: 'Low cost of change, small reach, no quality trade-off: that is design.' },
    { q: 'Why did the five-person startup with twenty services struggle?', options: ['Services never work', 'The structure fit a much bigger organisation, so its costs outweighed its benefits for them', 'They used the wrong programming language', 'They had too few servers'], answer: 1, explain: 'The trade-offs of many services pay off for many teams; for five people the costs dominate.' }
  ],
  project: {
    id: 'wia-project',
    kind: 'decision',
    title: 'Read the architecture of an app you use',
    instructions: '<p>Pick an app you know well: a food delivery app, a music app, an online shop. You cannot see its code, but you can reason about its architecture from how it behaves.</p><p>Write three architecture decisions it probably made, and for each one, the trade-off: what it gains and what it costs.</p>',
    prompts: [
      { label: 'The app you picked, and what it does in one sentence', placeholder: 'A food delivery app: customers order from restaurants and couriers deliver.', rows: 2 },
      { label: 'Decision 1 and its trade-off', placeholder: 'Decision… It gains… It costs…' },
      { label: 'Decision 2 and its trade-off', placeholder: 'Decision… It gains… It costs…' },
      { label: 'Decision 3 and its trade-off', placeholder: 'Decision… It gains… It costs…' }
    ],
    checklist: [
      'Each decision would be expensive to change later (not a button colour).',
      'Each decision names something it gains AND something it costs.',
      'At least one decision is about a quality such as speed, availability or security.'
    ],
    model: `<p><b>App:</b> a food delivery app that connects customers, restaurants and couriers.</p>
      <ol>
        <li><b>Courier locations are sent as a stream of small updates, not saved one by one in the main database.</b> Gains: the map moves smoothly and the main database is not flooded. Costs: an extra system to run, and the location you see may be a few seconds old.</li>
        <li><b>Payments run in a separate, tightly locked-down part of the system.</b> Gains: card data is protected and only a small part needs strict security checks. Costs: an order now crosses a boundary, so the two parts must agree when something fails halfway.</li>
        <li><b>Menus are copied to servers close to users (a CDN) and refreshed every few minutes.</b> Gains: menus load fast everywhere and survive spikes at lunchtime. Costs: a price change can take minutes to show up.</li>
      </ol>`,
    hint: 'Think about what must be fast, what must never be lost, and what must be secret.'
  }
});
