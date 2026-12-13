(function () {
  window.LESSONS.push({
    id: 'growing-architect',
    title: 'Growing into the Architect Role',
    summary: 'How senior engineers grow into architects: widening scope from one team to many, trading some code for influence, building a decision log and a portfolio, and the different kinds of architect roles.',
    sections: [
      {
        heading: 'Architect is a scope, not a title',
        html: `
          <p>Many companies have no job called "architect", yet someone does the work: making the decisions that are hard to change, across more than one team. You grow into it by <b>widening your scope</b>: from your code, to your team\'s system, to how several systems fit together, to the organisation\'s technical direction.</p>`
      },
      {
        heading: 'Watch the scope widen',
        html: '<p>Step through one engineer\'s path over several years. Watch the scope of their decisions grow, and what they spend their week on change.</p>'
      },
      {
        heading: 'Kinds of architect roles',
        html: `
          <ul>
            <li><b>Staff or principal engineer:</b> deep technical leader who still codes a lot; architecture for a domain or platform.</li>
            <li><b>Solution architect:</b> designs a solution for one product or customer project, often across vendors.</li>
            <li><b>Software / application architect:</b> owns the structure of one or a few systems and their quality attributes.</li>
            <li><b>Enterprise architect:</b> technology landscape and standards across the whole organisation, closely tied to business strategy.</li>
          </ul>
          <p>The names vary between companies. Ask what decisions the role owns and how much code it writes.</p>`
      },
      {
        heading: 'Habits that build the path',
        html: `
          <ul>
            <li><b>Keep a decision log:</b> your own ADRs, even for small decisions. It sharpens thinking and becomes interview material.</li>
            <li><b>Volunteer for cross-team problems:</b> the shared library, the migration nobody owns, the incident review.</li>
            <li><b>Write:</b> design docs, internal posts, clear pull request descriptions. Architects lead through writing.</li>
            <li><b>Learn the business:</b> sit with product, sales or support for a day. Drivers come from there.</li>
            <li><b>Stay hands-on:</b> enough code to keep your judgement honest; pair, review, prototype.</li>
            <li><b>Find a sponsor:</b> someone senior who knows your work and puts you in the rooms where decisions happen.</li>
          </ul>`,
        tip: 'A portfolio for an architect is not a code repository: it is three design docs, five ADRs and a story of a migration you led.'
      },
      {
        heading: 'Keep learning',
        html: `
          <p>Architecture changes with technology, but the core (drivers, trade-offs, decisions, communication) lasts. Keep a balance: deepen one area at a time, read case studies and post-incident reviews from other companies, and teach others. The System Design course, next on this shelf, adds the scale side: estimates, data, caching, partitioning and reliability at large scale.</p>`
      }
    ],
    mistakes: [
      'Waiting for the title before doing the work.',
      'Stopping coding completely and losing judgement.',
      'Only technical breadth, no business understanding.',
      'Decisions made in meetings and never written down.',
      'Trying to control every decision instead of setting guard rails.'
    ],
    recap: [
      'Architecture is about scope: decisions that are hard to change, across teams.',
      'Grow by widening scope, writing, and owning cross-team problems.',
      'Roles vary: staff/principal, solution, software and enterprise architects.',
      'Keep a decision log and a portfolio of design docs and ADRs.',
      'Stay hands-on enough to keep your judgement honest.'
    ],
    exercises: [
      {
        id: 'ga-role',
        kind: 'scenario',
        type: 'sort',
        title: 'Which role fits?',
        instructions: '<p>Match each job description to the role it most resembles.</p>',
        buckets: ['Staff / principal engineer', 'Solution architect', 'Enterprise architect'],
        items: [
          { text: 'Codes half the week and leads the design of the company\'s event platform', bucket: 'Staff / principal engineer', why: 'Deep, hands-on, one domain.' },
          { text: 'Designs how a customer\'s ERP, our product and a payroll vendor fit together for a 9-month project', bucket: 'Solution architect', why: 'One solution across vendors.' },
          { text: 'Sets the company\'s standards for cloud, data and identity across 40 systems', bucket: 'Enterprise architect', why: 'Organisation-wide landscape.' },
          { text: 'Prototypes a new storage engine for the search team', bucket: 'Staff / principal engineer', why: 'Technical depth.' }
        ],
        hint: 'How wide, and how hands-on?'
      },
      {
        id: 'ga-next',
        kind: 'scenario',
        type: 'choice',
        title: 'Your next step',
        instructions: '<p>You are a senior engineer who wants to move towards architecture. Which step helps most this quarter?</p>',
        options: [
          { text: 'Ask your manager for the title "architect".', why: 'Titles follow work, not the other way round.' },
          { text: 'Volunteer to lead the design of a cross-team change, write the design doc and ADRs, and run the review.', why: 'Yes. It widens your scope and leaves written evidence.' },
          { text: 'Stop writing code to look more senior.', why: 'You would lose judgement.' },
          { text: 'Learn three new frameworks.', why: 'Breadth helps, but this is not the main gap.' }
        ],
        answer: 1,
        hint: 'Do the work, and write it down.'
      }
    ],
    quiz: [
      { q: 'What mainly separates architecture work from other senior engineering work?', options: ['Using diagrams', 'Owning hard-to-change decisions across teams or systems', 'Not coding', 'Having a title'], answer: 1, explain: 'Scope.' },
      { q: 'Which habit best builds evidence for an architect role?', options: ['Keeping a decision log and writing design docs', 'Collecting certificates only', 'Avoiding meetings', 'Working alone'], answer: 0, explain: 'Written decisions.' },
      { q: 'An enterprise architect typically…', options: ['Writes one service', 'Shapes the technology landscape and standards across the organisation', 'Designs one screen', 'Only manages people'], answer: 1, explain: 'Widest scope.' },
      { q: 'Why stay hands-on?', options: ['To avoid meetings', 'To keep your technical judgement honest and earn trust', 'It is required by law', 'To be faster than developers'], answer: 1, explain: 'Ivory towers fail.' },
      { q: 'An architect portfolio is best made of…', options: ['Code only', 'Design docs, ADRs and stories of changes you led', 'Certificates', 'Slides about frameworks'], answer: 1, explain: 'Show decisions.' }
    ],
    project: {
      id: 'ga-project',
      kind: 'decision',
      title: 'Your 12-month plan',
      instructions: '<p>Write a realistic 12-month plan for growing your architecture scope, starting from where you are now.</p>',
      prompts: [
        { label: 'Where you are now (scope of your decisions)', rows: 2 },
        { label: 'Three concrete opportunities to widen scope', rows: 3 },
        { label: 'Habits: decision log, writing, learning the business', rows: 3 },
        { label: 'How you will know it is working', rows: 2 }
      ],
      checklist: [
        'An honest current scope.',
        'Opportunities are real and cross-team (a migration, a platform, an incident follow-up).',
        'Weekly or monthly habits, not vague intentions.',
        'Visible signals: design docs written, reviews led, people asking for your input.'
      ],
      model: `<p><b>Now:</b> I make design decisions inside my team\'s two services.</p>
        <p><b>Opportunities:</b> lead the design for moving our notifications onto the shared queue (three teams); run the next incident review end to end; join the architecture forum and present one design each quarter.</p>
        <p><b>Habits:</b> one ADR a fortnight in my own log; one internal write-up a month; a day with customer support each quarter.</p>
        <p><b>Signals:</b> two design docs approved, other teams asking me to review their designs, and my manager putting me on the next cross-team project.</p>`,
      hint: 'Small, real, cross-team.'
    }
  });
})();
