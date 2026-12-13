(function () {
  var simpleApp = {
    nodes: [
      { id: 'users', type: 'client', x: 30, y: 150 },
      { id: 'web', type: 'service', x: 300, y: 150, label: 'Web app' },
      { id: 'db', type: 'db', x: 570, y: 150 }
    ],
    edges: [{ from: 'users', to: 'web' }, { from: 'web', to: 'db' }]
  };
  var withEmail = {
    nodes: [
      { id: 'users', type: 'client', x: 30, y: 120 },
      { id: 'web', type: 'service', x: 260, y: 120, label: 'Web app' },
      { id: 'db', type: 'db', x: 500, y: 30 },
      { id: 'q', type: 'queue', x: 500, y: 220, label: 'Email jobs' },
      { id: 'work', type: 'worker', x: 720, y: 220, label: 'Email sender' },
      { id: 'mail', type: 'external', x: 720, y: 60, label: 'Email provider' }
    ],
    edges: [
      { from: 'users', to: 'web' }, { from: 'web', to: 'db' },
      { from: 'web', to: 'q', mode: 'async' }, { from: 'q', to: 'work', mode: 'async' }, { from: 'work', to: 'mail' }
    ]
  };

  window.LESSONS.push({
    id: 'diagrams',
    title: 'Reading and Drawing Architecture Diagrams',
    summary: 'The boxes-and-arrows notation used in both design courses, what solid and dashed arrows mean, the rules that make a diagram clear, and how to use the design canvas.',
    sections: [
      {
        heading: 'Why diagrams matter',
        html: `
          <p>Architecture is mostly invisible: you cannot point at "the boundary between orders and payments" in the code. Diagrams make it visible, so a team can discuss it, spot problems and agree.</p>
          <p>A good diagram answers a question for a particular audience. "How does a customer's order flow through our system?" is a different picture from "which servers run in which data centre?" Before drawing, decide <b>who</b> will read it and <b>what</b> they need to understand.</p>
          <p>A bad diagram is worse than none: boxes with no labels, arrows that mean three different things, and a mix of high-level systems and tiny classes in one picture leave everyone with a different idea of the system.</p>`
      },
      {
        heading: 'The notation used in these courses',
        html: `
          <p>Both design courses use the same small set of shapes. Each kind of component has its own colour and icon, and the same look in 2D and in the 3D scenes. Click through the legend in the widget below.</p>
          <ul>
            <li><b>People and users</b> (teal): who uses the system.</li>
            <li><b>Apps and services</b> (blue): programs that do work. A stacked box means several copies (<i>replicas</i>) of the same program.</li>
            <li><b>Data stores</b> (green, orange for caches): where data lives.</li>
            <li><b>Edge parts</b> (purple and cyan): load balancers, gateways, DNS and CDNs that sit in front of services.</li>
            <li><b>Async parts</b> (pink): queues and event streams that hold messages.</li>
            <li><b>External systems</b> (grey): systems someone else runs, like a payment provider.</li>
          </ul>`
      },
      {
        heading: 'Arrows: who calls whom, and do they wait?',
        html: `
          <p>Arrows are where most diagrams go wrong, because an arrow can mean "calls", "sends data to", "depends on" or "is deployed with". In these courses an arrow always means <b>"sends a request or a message to"</b>, pointing from the sender to the receiver.</p>
          <ul>
            <li>A <b>solid dark arrow</b> is a <b>synchronous</b> call: the sender waits for the answer before it continues. If the receiver is slow or down, the sender is slow or fails too.</li>
            <li>A <b>dashed pink arrow</b> is an <b>asynchronous</b> message: the sender hands it over (usually to a queue) and carries on without waiting. The receiver deals with it later.</li>
          </ul>
          <p>This difference matters enormously for speed and failures. In the picture below, the web app waits for the database, but it does not wait for the email to be sent: it drops an "email job" in a queue, and a worker sends it later. If the email provider is down for ten minutes, customers can still place orders.</p>`
      },
      {
        heading: 'Rules for clear diagrams',
        html: `
          <ol>
            <li><b>Give it a title</b> that says what question it answers.</li>
            <li><b>Label every box</b> with a name and, if useful, its technology ("Orders service", "PostgreSQL").</li>
            <li><b>Make arrows mean one thing</b> and show their direction. Label important ones ("sends order", "reads stock").</li>
            <li><b>Stay at one zoom level.</b> Do not mix whole systems with single classes.</li>
            <li><b>Add a legend</b> if you use colours or dashed lines.</li>
            <li><b>Keep it small.</b> If a diagram has more than about 20 boxes, split it into an overview and detailed views.</li>
          </ol>
          <p>You will meet a full method for this, the <b>C4 model</b>, in chapter 9. Its first two levels are already in your toolbox: a <i>context</i> view (your system as one box, with its users and neighbouring systems) and a <i>container</i> view (the apps, services and databases inside).</p>`
      },
      {
        heading: 'Using the design canvas',
        html: `
          <p>Many practice tasks in this course use the <b>design canvas</b>. It works with a mouse, a finger or the keyboard:</p>
          <ul>
            <li>Click a component in the <b>Add</b> bar to put it on the board.</li>
            <li><b>Drag</b> a box to move it (or select it and use the arrow keys).</li>
            <li>Select a box, press <b>Connect to…</b>, then click the box it sends requests to.</li>
            <li>Select an arrow to make it <b>asynchronous</b>, reverse it or delete it.</li>
            <li>Select a server box to change its number of <b>replicas</b>, rename it or delete it.</li>
            <li>Press <b>Check my design</b>. Your design is scored against a list of requirements, not against one exact drawing, so different good designs can pass. Then compare with the model answer.</li>
          </ul>
          <p>The <b>Design Studio</b> (in the menu) is a free canvas where you can also run traffic through your own designs in 3D.</p>`,
        tip: 'Lay diagrams out left to right in the direction requests travel: users on the left, data on the right. Readers will follow it like a sentence.'
      }
    ],
    mistakes: [
      'Arrows that mean different things in the same picture (calls, data flow, deployment).',
      'Unlabelled boxes such as "Service" or "DB" when there are several of each.',
      'Mixing zoom levels: whole systems next to single classes.',
      'Drawing every detail in one huge picture instead of an overview plus focused views.'
    ],
    recap: [
      'Draw for an audience and a question.',
      'One shape and colour per kind of component; stacked boxes are replicas.',
      'Solid arrow: synchronous call, the sender waits. Dashed pink arrow: asynchronous message, the sender carries on.',
      'Title, labels, one meaning per arrow, one zoom level, a legend, and not too many boxes.',
      'The design canvas scores your design against requirements, so several designs can pass.'
    ],
    exercises: [
      {
        id: 'dg-simple',
        kind: 'design',
        title: 'Draw a simple web app',
        instructions: '<p>Draw the simplest web application: <b>users</b> send requests to a <b>web app</b> (a service), and the web app reads and writes a <b>database</b>. Users must not talk to the database directly.</p>',
        palette: ['client', 'service', 'db', 'cache', 'queue', 'external'],
        rubric: [
          { text: 'There are users', has: 'client', why: 'Every design starts with who sends the requests. Add a "Users" box.' },
          { text: 'There is a service that does the work', has: 'service', why: 'Add a Service box for the web app.' },
          { text: 'There is a database', has: 'db', why: 'The data has to be kept somewhere safe.' },
          { text: 'Requests go users → web app → database', path: ['client', 'service', 'db'], why: 'Connect Users to the service, then the service to the database (select a box, then "Connect to…").' },
          { text: 'Users never talk to the database directly', noEdge: ['client', 'db'], why: 'A database should only be reachable by your own code, never by the outside world.' }
        ],
        reference: simpleApp,
        referenceNote: '<p>Three boxes, two solid arrows. Both arrows are synchronous: the user waits for the web app, and the web app waits for the database.</p>',
        hint: 'Add Users, a Service and a Database, then connect them left to right.'
      },
      {
        id: 'dg-async',
        kind: 'design',
        title: 'Send emails without waiting',
        instructions: '<p>The web app now sends a confirmation email after each order. Calling the email provider directly would make customers wait, and fail their order if the provider is down. Change the design so the web app drops an email job into a <b>queue</b> with an <b>asynchronous</b> arrow, and a <b>worker</b> takes jobs from the queue and calls the <b>external</b> email provider.</p>',
        palette: ['client', 'service', 'db', 'queue', 'worker', 'external'],
        starter: simpleApp,
        rubric: [
          { text: 'Orders still go users → web app → database', path: ['client', 'service', 'db'], why: 'Keep the original path.' },
          { text: 'There is a queue', has: 'queue', why: 'Add a Queue for the email jobs.' },
          { text: 'The web app hands jobs to the queue asynchronously', asyncEdge: ['service', 'queue'], why: 'Connect the web app to the queue, then select the arrow and make it asynchronous.' },
          { text: 'A worker takes jobs and calls the email provider', path: ['queue', 'worker', 'external'], why: 'Connect queue → worker → external system.' },
          { text: 'The web app does not call the email provider itself', noEdge: ['service', 'external'], why: 'A direct call would make customers wait for the email provider.' }
        ],
        reference: withEmail,
        referenceNote: '<p>The dashed arrows show the parts nobody waits for. If the email provider is slow, jobs pile up in the queue, but orders keep working.</p>',
        hint: 'Select the arrow from the web app to the queue, then press "Make it asynchronous".'
      },
      {
        id: 'dg-arrow',
        kind: 'scenario',
        type: 'choice',
        title: 'Read the arrows',
        instructions: '<p>Look at this design. The email provider goes down for 20 minutes. What happens to customers placing orders?</p>',
        diagram: withEmail,
        options: [
          { text: 'Every order fails until the email provider is back.', why: 'That would be true with a solid (synchronous) arrow from the web app to the provider. Here the web app never calls it.' },
          { text: 'Orders keep working; email jobs wait in the queue and are sent when the provider is back.', why: 'Yes. The dashed arrow means the web app does not wait, and the queue holds the jobs.' },
          { text: 'Orders work but the database stops.', why: 'The database does not depend on the email provider.' },
          { text: 'The queue deletes all the jobs.', why: 'Holding messages until someone can process them is exactly what a queue is for.' }
        ],
        answer: 1,
        hint: 'Follow the arrows from the users. Which ones are dashed?'
      }
    ],
    quiz: [
      { q: 'In these courses, what does a solid arrow from A to B mean?', options: ['A is deployed on B', 'A sends a request to B and waits for the answer', 'B calls A', 'A and B share a database'], answer: 1, explain: 'Solid arrows are synchronous calls; the direction is from the caller to the receiver.' },
      { q: 'What does a dashed pink arrow mean?', options: ['A broken connection', 'An asynchronous message: the sender does not wait', 'A slow network', 'A future feature'], answer: 1, explain: 'The sender hands the message over and carries on.' },
      { q: 'What does a stacked box mean on the canvas?', options: ['A deleted component', 'Several replicas (copies) of the same program', 'A database table', 'An external system'], answer: 1, explain: 'Replicas share the work and can stand in for each other.' },
      { q: 'Which is a rule for clear diagrams?', options: ['Use arrows for several meanings to save space', 'Mix systems and classes in one picture', 'Stay at one zoom level and label every box', 'Never add a legend'], answer: 2, explain: 'One zoom level, labels, one meaning per arrow and a legend keep diagrams clear.' },
      { q: 'Why should users never be connected directly to the database?', options: ['Databases are too slow for users', 'Only your own code should reach the data, so it can check permissions and rules', 'It looks messy', 'Users do not need data'], answer: 1, explain: 'Exposing a database to the outside world skips every check and is a major security risk.' },
      { q: 'What does the C4 "context" view show?', options: ['Every class', 'Your system as one box with its users and neighbouring systems', 'The servers in a data centre', 'The database tables'], answer: 1, explain: 'Context is the widest view of one system; containers come next.' }
    ],
    project: {
      id: 'dg-project',
      kind: 'design',
      title: 'Draw an online bookshop',
      instructions: `<p>Draw the containers of an online bookshop:</p>
        <ul>
          <li>A <b>customer</b> (Person or Users) uses a <b>web or mobile app</b> (the shop front).</li>
          <li>The app calls an <b>API service</b>, which stores books and orders in a <b>database</b>.</li>
          <li>The API takes card payments by calling an <b>external payment provider</b> synchronously: the customer must know if the payment worked.</li>
          <li>The API sends confirmation emails <b>asynchronously</b> through a <b>queue</b> and a <b>worker</b>, which calls an <b>external email provider</b>.</li>
          <li>Neither the customer nor the app may talk to the database directly.</li>
        </ul>
        <p>Rename boxes (select a box, then Rename) so a reader knows which external system is which.</p>`,
      palette: ['person', 'client', 'webapp', 'service', 'db', 'queue', 'worker', 'external', 'cache'],
      rubric: [
        { text: 'There is a customer', has: ['person', 'client'], why: 'Add a Person (or Users) box for the customer.' },
        { text: 'There is a shop front app', has: 'webapp', why: 'Add a Web / mobile app box.' },
        { text: 'Customer → app → API → database', path: [['person', 'client'], 'webapp', 'service', 'db'], why: 'Connect the boxes in the order a request travels.' },
        { text: 'The API calls a payment provider and waits', test: function (d, G) { return G.edges.some(function (e) { return e.mode !== 'async' && G.byId[e.from].type === 'service' && G.byId[e.to] && G.byId[e.to].type === 'external'; }); }, why: 'Add an External system for payments and connect the API to it with a solid (synchronous) arrow.' },
        { text: 'Emails go API ⇢ queue → worker → email provider', path: ['service', 'queue', 'worker', 'external'], why: 'Add a queue, a worker and a second external system for email.' },
        { text: 'The API hands email jobs over asynchronously', asyncEdge: ['service', 'queue'], why: 'Make the arrow from the API to the queue asynchronous.' },
        { text: 'Two different external systems (payments and email)', has: 'external', min: 2, why: 'Payments and email are separate providers: use two External boxes.' },
        { text: 'Nobody outside the API touches the database', test: function (d, G) { return !G.edges.some(function (e) { var f = G.byId[e.from], t = G.byId[e.to]; return f && t && t.type === 'db' && ['person', 'client', 'webapp'].indexOf(f.type) !== -1; }); }, why: 'Only the API may connect to the database.' }
      ],
      reference: {
        nodes: [
          { id: 'cust', type: 'person', x: 20, y: 150, label: 'Customer' },
          { id: 'app', type: 'webapp', x: 190, y: 150, label: 'Shop front' },
          { id: 'api', type: 'service', x: 370, y: 150, label: 'Shop API' },
          { id: 'db', type: 'db', x: 560, y: 40, label: 'Shop database' },
          { id: 'pay', type: 'external', x: 560, y: 150, label: 'Payment provider' },
          { id: 'q', type: 'queue', x: 370, y: 280, label: 'Email jobs' },
          { id: 'w', type: 'worker', x: 560, y: 280, label: 'Email sender' },
          { id: 'mail', type: 'external', x: 750, y: 280, label: 'Email provider' }
        ],
        edges: [
          { from: 'cust', to: 'app' }, { from: 'app', to: 'api' }, { from: 'api', to: 'db' }, { from: 'api', to: 'pay' },
          { from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'mail' }
        ]
      },
      referenceNote: '<p>This is a <b>container view</b>: each box is something that runs or stores data. The payment call is synchronous because the customer needs the answer now; the email is asynchronous because nobody should wait for it.</p>',
      hint: 'Build the main path first (customer → app → API → database), then payments, then the email branch.'
    }
  });
})();
