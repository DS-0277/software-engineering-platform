(function () {
  window.LESSONS.push({
    id: 'views',
    title: 'Views and Viewpoints',
    summary: 'No single diagram can show a whole architecture. Views show one system from different angles, each for the people and questions it serves: the 4+1 model, runtime and sequence views, and deployment views.',
    sections: [
      {
        heading: 'One building, many drawings',
        html: `
          <p>An architect of a house hands over a floor plan, an electrical plan, a plumbing plan and a front elevation. Each shows the same house for a different trade. Software is the same. A <b>view</b> is one representation of the system that answers a set of questions. A <b>viewpoint</b> is the recipe for a kind of view: who it is for, what it shows and which notation it uses.</p>
          <p>The international standard ISO/IEC/IEEE 42010 puts it simply: stakeholders have <b>concerns</b>, and each concern is answered by some view.</p>`
      },
      {
        heading: 'The 4+1 view model',
        html: `
          <p>Philippe Kruchten\'s classic set has four views plus one that ties them together:</p>
          <ul>
            <li><b>Logical:</b> the main parts and what they are responsible for. Who cares: everyone who needs to understand the functions.</li>
            <li><b>Development (implementation):</b> how the code is organised into modules, packages and repositories, and which team owns what.</li>
            <li><b>Process (runtime):</b> what runs at the same time and how parts talk while working: threads, processes, calls and messages, timing.</li>
            <li><b>Physical (deployment):</b> which software runs on which machines, networks and regions.</li>
            <li><b>+1 Scenarios:</b> a few important use cases walked through all the views. They prove the views fit together.</li>
          </ul>
          <p>C4\'s context and container diagrams are close to the logical view; its deployment and dynamic diagrams cover the physical and process views.</p>`
      },
      {
        heading: 'One system, five views',
        html: '<p>Switch between the views of the Lunchbox ordering system. Each tab says who reads it and which question it answers.</p>'
      },
      {
        heading: 'Sequence diagrams for runtime',
        html: `
          <p>A <b>sequence diagram</b> shows one scenario over time: participants across the top, time running down, one arrow per message. It is the best tool for questions like "what happens if the payment provider times out?" or "how many round trips does checkout make?". Keep each one to a single scenario and fewer than about ten participants.</p>`,
        tip: 'Draw the unhappy path too. The sequence for "payment fails after the order is saved" is the one that finds the bugs.'
      },
      {
        heading: 'Choosing views',
        html: `
          <p>Do not draw every view for every system. Start from the questions your readers really ask:</p>
          <ul>
            <li>A new developer: "Where does this code live and what talks to what?" → containers and development view.</li>
            <li>Operations: "What runs where, and what happens when a zone fails?" → deployment view.</li>
            <li>Security reviewers: "Where does personal data flow and where does trust change?" → a data-flow view with trust boundaries (chapter 8).</li>
            <li>A product manager: "What does the system do and for whom?" → context view.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Trying to show everything in one giant diagram.',
      'Drawing views nobody asked for, and missing the one operations needed.',
      'Runtime behaviour explained only in prose, where a sequence diagram would be clearer.',
      'Views that disagree: a service in the logical view that never appears in deployment.'
    ],
    recap: [
      'A view shows one angle for specific readers; a viewpoint is the recipe for a kind of view.',
      '4+1: logical, development, process, physical, plus scenarios that tie them together.',
      'Sequence diagrams show one scenario over time; draw the unhappy path too.',
      'Pick views from the questions readers actually ask.'
    ],
    exercises: [
      {
        id: 'vw-which',
        kind: 'scenario',
        type: 'sort',
        title: 'Which view answers this?',
        instructions: '<p>Sort each question to the view that answers it best.</p>',
        buckets: ['Logical', 'Development', 'Process / runtime', 'Physical / deployment'],
        items: [
          { text: 'Which team owns the code for discounts?', bucket: 'Development', why: 'Code organisation and ownership.' },
          { text: 'What happens, step by step, when a payment times out?', bucket: 'Process / runtime', why: 'Behaviour over time.' },
          { text: 'If the Frankfurt data centre fails, which parts keep running?', bucket: 'Physical / deployment', why: 'Machines and regions.' },
          { text: 'What are the main parts of the system and what is each responsible for?', bucket: 'Logical', why: 'Responsibilities.' },
          { text: 'How many copies of the API run, and behind which load balancer?', bucket: 'Physical / deployment', why: 'Instances and infrastructure.' },
          { text: 'Which calls run in parallel when the menu page loads?', bucket: 'Process / runtime', why: 'Concurrency at runtime.' },
          { text: 'Which repository and package hold the menu code?', bucket: 'Development', why: 'Code structure.' }
        ],
        hint: 'Responsibilities, code, time, or machines?'
      },
      {
        id: 'vw-plus1',
        kind: 'scenario',
        type: 'choice',
        title: 'What is the "+1"?',
        instructions: '<p>Your logical, development, process and physical views are drawn. What does the "+1" add?</p>',
        options: [
          { text: 'A fifth diagram showing the database tables.', why: 'Data models are useful, but that is not the +1.' },
          { text: 'A few key scenarios walked through every view, proving they fit together and the design meets real needs.', why: 'Yes. Scenarios drive and validate the other views.' },
          { text: 'A summary slide for managers.', why: 'Not what Kruchten meant.' },
          { text: 'The code view.', why: 'Code is part of the development view.' }
        ],
        answer: 1,
        hint: 'It ties the four together.'
      }
    ],
    quiz: [
      { q: 'A viewpoint is…', options: ['A single diagram', 'The recipe for a kind of view: readers, concerns and notation', 'A meeting', 'A camera angle in 3D'], answer: 1, explain: 'A view is an instance of a viewpoint.' },
      { q: 'Which 4+1 view shows threads, processes and messages at runtime?', options: ['Logical', 'Development', 'Process', 'Physical'], answer: 2, explain: 'Runtime behaviour.' },
      { q: 'Which view helps an operations engineer most during a regional outage?', options: ['Logical', 'Physical / deployment', 'Development', 'Use-case list'], answer: 1, explain: 'What runs where.' },
      { q: 'A sequence diagram shows…', options: ['All scenarios at once', 'One scenario over time, one arrow per message', 'Database tables', 'Team structure'], answer: 1, explain: 'Keep it to one scenario.' },
      { q: 'How should you choose which views to draw?', options: ['Always all of them', 'From the questions your readers actually ask', 'Only the logical view', 'Whatever the tool supports'], answer: 1, explain: 'Concerns drive views.' }
    ],
    project: {
      id: 'vw-project',
      kind: 'decision',
      title: 'Plan the views for a new team member',
      instructions: '<p>A new engineer joins the Lunchbox team next week and will be on call within a month. Which views do you give them, in what order, and what does each answer?</p>',
      prompts: [
        { label: 'Day 1 views and why', rows: 3 },
        { label: 'Before their first on-call shift', rows: 3 },
        { label: 'One sequence diagram you would draw for them', rows: 3 }
      ],
      checklist: [
        'Starts wide: context, then containers.',
        'Development view: where the code lives and who owns it.',
        'Deployment view before on-call: regions, instances, what fails over.',
        'A sequence diagram for a critical or failure-prone flow, such as checkout with a payment timeout.'
      ],
      model: `<p><b>Day 1:</b> the context diagram (what Lunchbox does and for whom), the container diagram (what runs), and the development view (repositories, modules and owning teams) so they can find code.</p>
        <p><b>Before on-call:</b> the production deployment view: two regions, instance counts, the managed database with its replica, what fails over automatically and what needs a person. Plus links to dashboards.</p>
        <p><b>Sequence:</b> checkout when the card provider times out: API saves the order as "payment pending", retries with an idempotency key, and a reconciliation job settles unknown results. That is where most incidents happen.</p>`,
      hint: 'What will they need to answer, and when?'
    }
  });
})();
