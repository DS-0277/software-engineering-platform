(function () {
  var context = {
    nodes: [
      { id: 'cust', type: 'person', x: 30, y: 40, label: 'Hungry customer' },
      { id: 'staff', type: 'person', x: 30, y: 250, label: 'Restaurant staff' },
      { id: 'sys', type: 'system', x: 330, y: 145, label: 'Lunchbox ordering' },
      { id: 'pay', type: 'external', x: 640, y: 40, label: 'Card payments' },
      { id: 'mail', type: 'external', x: 640, y: 250, label: 'Email + SMS' }
    ],
    edges: [{ from: 'cust', to: 'sys' }, { from: 'staff', to: 'sys' }, { from: 'sys', to: 'pay' }, { from: 'sys', to: 'mail', mode: 'async' }]
  };
  var containers = {
    nodes: [
      { id: 'cust', type: 'person', x: 20, y: 140, label: 'Hungry customer' },
      { id: 'web', type: 'webapp', x: 210, y: 140, label: 'Ordering web app' },
      { id: 'api', type: 'service', x: 420, y: 140, label: 'Ordering API' },
      { id: 'db', type: 'db', x: 640, y: 40, label: 'Orders database' },
      { id: 'q', type: 'queue', x: 640, y: 250, label: 'Notifications' },
      { id: 'pay', type: 'external', x: 420, y: 320, label: 'Card payments' }
    ],
    edges: [{ from: 'cust', to: 'web' }, { from: 'web', to: 'api' }, { from: 'api', to: 'db' }, { from: 'api', to: 'q', mode: 'async' }, { from: 'api', to: 'pay' }]
  };

  window.LESSONS.push({
    id: 'c4-model',
    title: 'The C4 Model',
    summary: 'A simple, widely used way to draw software architecture as a set of maps at different zoom levels: system context, containers, components and code, plus the supporting diagrams around them.',
    sections: [
      {
        heading: 'Maps at different zoom levels',
        html: `
          <p>A road atlas has a country map, city maps and street maps. Nobody draws every street on the country map. The <b>C4 model</b>, created by Simon Brown, does the same for software. It gives you four zoom levels, each answering different questions for different readers:</p>
          <ol>
            <li><b>System context:</b> your system as one box, the people who use it and the other systems it talks to. Readable by anyone, including non-technical people.</li>
            <li><b>Containers:</b> the separately running or deployed things inside the system: web apps, mobile apps, APIs, databases, queues. Not Docker containers specifically: anything that runs or stores data on its own.</li>
            <li><b>Components:</b> the main building blocks inside one container, with their responsibilities.</li>
            <li><b>Code:</b> classes and functions. Usually left to the IDE; rarely worth drawing by hand.</li>
          </ol>
          <p>You met the first two levels in chapter 1. This lesson makes them a proper method.</p>`
      },
      {
        heading: 'Zoom into Lunchbox',
        html: '<p>Step through one food-ordering system from the context view down to the components of its API. Notice how each level keeps a few boxes and gives each box a short job description.</p>'
      },
      {
        heading: 'What goes on each box and arrow',
        html: `
          <ul>
            <li><b>Every box:</b> a name, its type (person, software system, container, component), its technology where relevant (for example "Python, FastAPI") and one sentence about its job.</li>
            <li><b>Every arrow:</b> one direction and a label saying what it does and how ("Places orders using JSON over HTTPS"). An unlabelled arrow makes the reader guess.</li>
            <li><b>Every diagram:</b> a title, a key (legend) for shapes, colours and line styles, and the scope it shows ("Containers of Lunchbox ordering").</li>
          </ul>
          <p>C4 deliberately does not fix a notation. Boxes and arrows with good labels beat fancy shapes nobody can read.</p>`,
        tip: 'Test a diagram by handing it to someone new without explaining it. Every question they ask is a missing label.'
      },
      {
        heading: 'Supporting diagrams',
        html: `
          <p>The four core levels show static structure. C4 adds a few supporting diagrams:</p>
          <ul>
            <li><b>System landscape:</b> all the systems in an organisation and how they connect, one level above context.</li>
            <li><b>Dynamic:</b> how elements work together at runtime for one scenario, as numbered steps or a sequence diagram.</li>
            <li><b>Deployment:</b> which containers run on which infrastructure (regions, clusters, servers), in one environment such as production.</li>
          </ul>`
      },
      {
        heading: 'Keeping diagrams alive',
        html: `
          <p>Hand-drawn pictures go stale the day after they are drawn. Two habits keep them useful:</p>
          <ul>
            <li><b>Diagrams as code:</b> describe the model in text (for example with Structurizr DSL, PlantUML or Mermaid), keep it in the repository and review changes in pull requests. One model can produce all the views, so a renamed container changes everywhere.</li>
            <li><b>Draw only what pays:</b> most teams keep a context and a container diagram up to date, draw component diagrams only for complex containers, and skip code diagrams.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Mixing zoom levels: classes, servers and whole systems on one diagram.',
      'Unlabelled arrows, or arrows with two meanings.',
      'No key, so colours and dashed lines mean whatever the reader guesses.',
      'Drawing code-level diagrams by hand that are out of date within a week.',
      'Calling every box a "service" without saying what it does or what it runs on.'
    ],
    recap: [
      'C4 = context, containers, components, code: four zoom levels.',
      'Context is for everyone; containers for technical people; components for developers of one container.',
      'Every box gets a name, type, technology and one-line job; every arrow a direction and a label.',
      'Landscape, dynamic and deployment diagrams support the core four.',
      'Keep the model as code in the repository and draw only the levels that pay.'
    ],
    exercises: [
      {
        id: 'c4-level',
        kind: 'scenario',
        type: 'sort',
        title: 'Which C4 level?',
        instructions: '<p>Each statement belongs on one diagram. Which level?</p>',
        buckets: ['System context', 'Containers', 'Components'],
        items: [
          { text: 'Customers use Lunchbox; Lunchbox charges cards through a payment provider', bucket: 'System context', why: 'People and neighbouring systems around one box.' },
          { text: 'The mobile app calls the Ordering API over HTTPS', bucket: 'Containers', why: 'Two separately running things inside the system.' },
          { text: 'The Ordering API stores orders in a PostgreSQL database', bucket: 'Containers', why: 'A database is a container.' },
          { text: 'Inside the API, the Pricing module asks the Menu module for today\'s prices', bucket: 'Components', why: 'Building blocks inside one container.' },
          { text: 'Restaurant staff see new orders in Lunchbox', bucket: 'System context', why: 'A user role and the whole system.' },
          { text: 'The Checkout controller uses the Payment gateway adapter', bucket: 'Components', why: 'Inside one container.' }
        ],
        hint: 'Is it about the whole system, separate running things, or parts inside one of them?'
      },
      {
        id: 'c4-context',
        kind: 'design',
        title: 'Draw a system context diagram',
        instructions: '<p>Draw the context of <b>Lunchbox ordering</b>: a <b>person</b> (hungry customer) uses the <b>software system</b>; the system calls an <b>external</b> card-payment provider. Restaurant staff (another person) also use it. Stay at one zoom level: no databases or services.</p>',
        palette: ['person', 'system', 'external', 'service', 'db'],
        rubric: [
          { text: 'Your system is one box', has: 'system', min: 1, max: 1, why: 'At context level the whole system is a single "Software system" box.' },
          { text: 'At least two kinds of people use it', has: 'person', min: 2, why: 'Add the customer and the restaurant staff as Person boxes.' },
          { text: 'People use the system', path: ['person', 'system'], why: 'Connect each person to the system.' },
          { text: 'The system calls the payment provider', path: ['system', 'external'], why: 'Add an External system and connect the system to it.' },
          { text: 'No containers on a context diagram', has: ['service', 'db'], min: 0, max: 0, why: 'Databases and services belong on the container diagram, one zoom level down.' }
        ],
        reference: context,
        referenceNote: '<p>Five boxes, four labelled arrows. The email arrow is dashed: Lunchbox does not wait for messages to be delivered. Anyone in the company can read this picture.</p>',
        hint: 'Use Person, Software system and External system only.'
      },
      {
        id: 'c4-containers',
        kind: 'design',
        title: 'Zoom in: the container diagram',
        instructions: '<p>Now open the Lunchbox box. The customer uses a <b>web app</b>, which calls the <b>Ordering API</b> (a service). The API stores orders in a <b>database</b>, calls the <b>external</b> card provider, and hands notifications to a <b>queue</b> without waiting.</p>',
        palette: ['person', 'webapp', 'service', 'db', 'queue', 'external'],
        rubric: [
          { text: 'Customer → web app → API → database', path: ['person', 'webapp', 'service', 'db'], why: 'Connect them in that order.' },
          { text: 'The API calls the card provider', edge: ['service', 'external'], why: 'Connect the API directly to the External system.' },
          { text: 'Notifications go to a queue asynchronously', asyncEdge: ['service', 'queue'], why: 'Add a Queue, connect the API to it and make the arrow asynchronous.' },
          { text: 'The web app does not touch the database', noEdge: ['webapp', 'db'], why: 'Only the API owns the data.' }
        ],
        reference: containers,
        referenceNote: '<p>Each box is something that runs or stores data on its own. On a real diagram each would also say its technology, such as "React" or "PostgreSQL".</p>',
        hint: 'Start from the person and work right.'
      }
    ],
    quiz: [
      { q: 'What does the C4 context diagram show?', options: ['Every class', 'The system as one box with its users and neighbouring systems', 'Servers and regions', 'Database tables'], answer: 1, explain: 'The widest view of one system.' },
      { q: 'In C4, a "container" is…', options: ['Always a Docker container', 'Something that runs or stores data on its own, such as an app, API or database', 'A class', 'A team'], answer: 1, explain: 'Not specifically Docker.' },
      { q: 'Which level is usually left to tools instead of drawn by hand?', options: ['Context', 'Containers', 'Components', 'Code'], answer: 3, explain: 'IDEs can generate it, and it changes daily.' },
      { q: 'What should every arrow have?', options: ['A colour', 'A direction and a label saying what it does and how', 'A number', 'Nothing'], answer: 1, explain: 'Unlabelled arrows make readers guess.' },
      { q: 'Which supporting diagram shows which containers run on which infrastructure?', options: ['Landscape', 'Dynamic', 'Deployment', 'Context'], answer: 2, explain: 'Per environment, such as production.' },
      { q: 'Why keep diagrams as code?', options: ['It looks technical', 'Changes are reviewed in pull requests and one model produces all views', 'Pictures are not allowed', 'It is faster to draw'], answer: 1, explain: 'One model, many consistent views.' }
    ],
    project: {
      id: 'c4-project',
      kind: 'decision',
      title: 'C4 a system you know',
      instructions: '<p>Pick a system you use or work on (a school portal, a bank app, a game). Describe its first two C4 levels in words.</p>',
      prompts: [
        { label: 'Context: the system in one sentence, its users and the external systems', rows: 3 },
        { label: 'Containers: each one with technology and job', rows: 5 },
        { label: 'Which container would need a component diagram, and why?', rows: 2 }
      ],
      checklist: [
        'The context names people (roles) and neighbouring systems, not internals.',
        'Each container has a name, a technology and a one-sentence job.',
        'Arrows are described with direction and what they carry.',
        'Only a complex container is chosen for a component diagram.'
      ],
      model: `<p><b>Context:</b> "Schoolhub lets students and teachers share homework." Users: students, teachers, parents. External: the school\'s sign-in system (single sign-on), an email service, a file-scanning service.</p>
        <p><b>Containers:</b> web app (React) for everyone; mobile app (Flutter) for students; Schoolhub API (Java) with all business rules; PostgreSQL for users, classes and marks; object storage for uploaded files; a queue and worker (Java) that scans files and sends emails.</p>
        <p><b>Component diagram:</b> the API, because it holds marking rules, permissions and integrations. The worker is small enough to explain in a sentence.</p>`,
      hint: 'Two levels, done well, beat four done badly.'
    }
  });
})();
